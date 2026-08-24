/**
 * @file sw.js
 * @description Service Worker oficial do sistema "Censo Fácil" (IBGE 2026).
 * Implementa arquitetura Offline-First com suporte a caching avançado e
 * sincronização automática em segundo plano via API de Background Sync.
 *
 * @version 2.0.0
 * @author IBGE - Equipe de Transformação Digital
 * @license MIT
 */

const CACHE_VERSION = 'v2';
const CACHE_PREFIX = 'censo-facil';

const CACHES = {
  static: `${CACHE_PREFIX}-static-${CACHE_VERSION}`,
  dynamic: `${CACHE_PREFIX}-dynamic-${CACHE_VERSION}`,
  api: `${CACHE_PREFIX}-api-${CACHE_VERSION}`
};

const OFFLINE_FALLBACK_URL = '/offline.xhtml';
const OFFLINE_IMAGE_URL = '/img/offline-placeholder.svg';

// Lista de ativos estáticos para pré-cacheamento
const STATIC_PRECACHE_ASSETS = [
  '/',
  '/index.xhtml',
  '/dashboard.xhtml',
  '/formulario.xhtml',
  OFFLINE_FALLBACK_URL,
  '/css/dsgov.css',
  '/css/tema-ibge.css',
  '/js/br-gnss-tracker-v2.js',
  '/js/geodetic-validator.js',
  '/js/sync-manager.js',
  '/js/app.js',
  '/fonts/UniversLTStd-55Roman.woff2',
  '/fonts/UniversLTStd-65Bold.woff2',
  '/fonts/UniversLTStd-55Oblique.woff2',
  '/img/logo-ibge.svg',
  '/img/logo-censo-agro.svg',
  '/img/brasao-republica.png',
  '/favicon.ico'
];

// Configurações do IndexedDB de sincronização
const DB_NAME = "censo-facil-db";
const DB_VERSION = 2;
const STORE_NAME = "sync-queue";
const MAX_ATTEMPTS = 5;
const SYNC_TIMEOUT_MS = 30000; // 30 segundos

/**
 * Evento 'install': Pré-cacheamento de ativos.
 */
self.addEventListener('install', (event) => {
  console.log(`[Service Worker] Instalando versão: ${CACHE_VERSION}`);

  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHES.static);
        await Promise.allSettled(
          STATIC_PRECACHE_ASSETS.map(async (url) => {
            try {
              const response = await fetch(url);
              if (response.ok) {
                await cache.put(url, response);
                console.log(`[Service Worker] Cacheado: ${url}`);
              }
            } catch (err) {
              console.warn(`[Service Worker] Falha ao cachear ${url}:`, err);
            }
          })
        );
        await self.skipWaiting();
      } catch (error) {
        console.error('[Service Worker] Erro no pré-cacheamento:', error);
      }
    })()
  );
});

/**
 * Evento 'activate': Limpeza de caches antigos.
 */
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Ativando e assumindo controle das abas');
  const activeCacheNames = Object.values(CACHES);

  event.waitUntil(
    (async () => {
      const cacheKeys = await caches.keys();
      const staleCaches = cacheKeys.filter(
        (key) => key.startsWith(CACHE_PREFIX) && !activeCacheNames.includes(key)
      );
      await Promise.all(staleCaches.map((key) => caches.delete(key)));
      console.log('[Service Worker] Limpeza de caches concluída');
      await self.clients.claim();
    })()
  );
});

/**
 * Evento 'fetch': Intercepta requisições de rede.
 */
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (!request.url.startsWith('http')) {
    return;
  }

  // Network-First para APIs transacionais
  if (url.pathname.includes('/api/coleta') || url.pathname.includes('/api/sincronizar') || url.pathname.includes('/oauth/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Stale-While-Revalidate para dados de apoio
  if (url.pathname.includes('/api/apoio') || url.pathname.includes('/api/glossario') || url.pathname.includes('/api/setor/')) {
    event.respondWith(handleDynamicRequest(request));
    return;
  }

  // Cache-First para recursos estáticos
  event.respondWith(handleStaticRequest(request));
});

/**
 * Manipula requisições de API com Network-First e fallback.
 */
async function handleApiRequest(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const clone = response.clone();
      const cache = await caches.open(CACHES.api);
      await cache.put(request, clone);
      return response;
    }
    throw new Error(`Status: ${response.status}`);
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({
      offline: true,
      status: 'offline',
      timestamp: Date.now(),
      message: 'Dados salvos localmente. Sincronização em segundo plano automática.'
    }), { headers: { 'Content-Type': 'application/json' } });
  }
}

/**
 * Manipula requisições de dados semi-estáticos.
 */
async function handleDynamicRequest(request) {
  const cached = await caches.match(request);
  const fetchPromise = (async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const clone = response.clone();
        const cache = await caches.open(CACHES.dynamic);
        await cache.put(request, clone);
        return response;
      }
      return response;
    } catch (error) {
      return null;
    }
  })();

  if (cached) {
    fetchPromise.catch(() => {});
    return cached;
  }
  return fetchPromise;
}

/**
 * Manipula requisições estáticas com Cache-First.
 */
async function handleStaticRequest(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const clone = response.clone();
      const cache = await caches.open(CACHES.static);
      await cache.put(request, clone);
      return response;
    }
    return response;
  } catch (error) {
    if (request.headers.get('accept')?.includes('text/html')) {
      const fallback = await caches.match(OFFLINE_FALLBACK_URL);
      if (fallback) return fallback;
    }
    return new Response('Recurso indisponível offline', { status: 503 });
  }
}

// ==========================================
// API DE BACKGROUND SYNC
// ==========================================

/**
 * Evento 'sync': Acionado automaticamente pelo navegador quando a conectividade é restabelecida.
 */
self.addEventListener('sync', (event) => {
  if (event.tag === 'censo-sync') {
    console.log('[Service Worker] Background Sync disparado. lastChance:', event.lastChance);
    event.waitUntil(syncDataQueue(event.lastChance));
  }
});

/**
 * Evento 'message': Recebe comandos da página para sincronização manual.
 */
self.addEventListener('message', (event) => {
  if (event.data?.action === 'TRIGGER_SYNC') {
    console.log(`[Service Worker] Sincronização manual solicitada.`);
    event.waitUntil(syncDataQueue(false));
  }
  if (event.data?.action === 'GET_SYNC_STATUS') {
    (async () => {
      const count = await getPendingCount();
      event.ports[0].postMessage({ pendingCount: count });
    })();
  }
});

/**
 * Abre e inicializa a conexão com o IndexedDB.
 */
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        store.createIndex('status_idx', 'status', { unique: false });
        store.createIndex('timestamp_idx', 'timestamp', { unique: false });
        store.createIndex('type_idx', 'type', { unique: false });
      }
    };
  });
}

/**
 * Processa a fila de sincronização em lote (FIFO).
 * @param {boolean} lastChance - Indica se é a última tentativa.
 */
async function syncDataQueue(lastChance = false) {
  let db;
  try {
    db = await openIndexedDB();
  } catch (err) {
    console.error('[Service Worker] Erro ao abrir IndexedDB:', err);
    return;
  }

  try {
    const items = await getPendingItems(db);
    if (items.length === 0) {
      console.log('[Service Worker] Fila de sincronização vazia.');
      await notifyClients('sync-started', { pendingCount: 0 });
      return;
    }

    console.log(`[Service Worker] ${items.length} itens pendentes.`);
    await notifyClients('sync-started', { pendingCount: items.length });

    let successCount = 0;
    let failCount = 0;

    for (const item of items) {
      // Verifica se deve abortar na última chance
      if (lastChance && item.attempts >= MAX_ATTEMPTS - 1) {
        console.warn(`[Service Worker] Última chance para item #${item.id}, ignorando.`);
        continue;
      }

      await updateItemStatus(db, item.id, 'syncing');

      try {
        const endpoint = getEndpoint(item.type);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-DMC-Sync': 'BackgroundSync'
          },
          body: JSON.stringify(item.data),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          await removeItem(db, item.id);
          successCount++;
          console.log(`[Service Worker] Item #${item.id} transmitido com sucesso.`);
        } else {
          throw new Error(`Servidor: ${response.status}`);
        }
      } catch (error) {
        failCount++;
        console.error(`[Service Worker] Falha no item #${item.id}:`, error.message);
        await markItemAsFailed(db, item);
      }
    }

    const remaining = await getPendingCount(db);
    console.log(`[Service Worker] Lote concluído. Sucesso: ${successCount}, Falhas: ${failCount}. Restantes: ${remaining}.`);
    await notifyClients('sync-completed', { successCount, failCount, pendingCount: remaining });

  } catch (error) {
    console.error('[Service Worker] Erro durante sincronização:', error);
  } finally {
    if (db) db.close();
  }
}

/**
 * Determina o endpoint correto com base no tipo.
 */
function getEndpoint(type) {
  const endpoints = {
    'questionnaire': '/api/coleta',
    'gnss': '/api/coleta/gnss',
    'justification': '/api/coleta/justificar',
    'peuv': '/api/coleta/peuv'
  };
  return endpoints[type] || '/api/coleta';
}

/**
 * Busca todos os registros pendentes ordenados por timestamp.
 */
function getPendingItems(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('timestamp_idx');
    const request = index.openCursor();
    const results = [];

    request.onsuccess = (e) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.status === 'pending') {
          results.push(cursor.value);
        }
        cursor.continue();
      } else {
        resolve(results);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Retorna a contagem de itens 'pending' na fila.
 */
function getPendingCount(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.openCursor();
    let count = 0;

    request.onsuccess = (e) => {
      const cursor = e.target.result;
      if (cursor) {
        if (cursor.value.status === 'pending') count++;
        cursor.continue();
      } else {
        resolve(count);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Atualiza o status de um item.
 */
function updateItemStatus(db, id, status) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.get(id).onsuccess = (e) => {
      const item = e.target.result;
      if (!item) { resolve(); return; }
      item.status = status;
      store.put(item).onsuccess = () => resolve();
    };
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Marca um item como falho, incrementando tentativas.
 */
function markItemAsFailed(db, item) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    item.attempts += 1;
    item.lastError = 'Falha na transmissão';
    item.lastAttemptTimestamp = Date.now();
    item.status = item.attempts >= MAX_ATTEMPTS ? 'failed' : 'pending';

    store.put(item).onsuccess = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Remove permanentemente um item do IndexedDB (Descarte Seguro LGPD).
 */
function removeItem(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id).onsuccess = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Envia mensagem para todas as abas ativas.
 */
async function notifyClients(type, payload) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  clients.forEach((client) => {
    client.postMessage({
      source: 'censo-service-worker',
      type,
      ...payload
    });
  });
}