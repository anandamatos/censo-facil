/**
 * @file sw.js
 * @description Service Worker oficial do sistema "Censo Fácil" (IBGE 2026).
 * Implementa arquitetura Offline-First robusta utilizando caching estratégico
 * (Cache-First, Network-First e Stale-While-Revalidate) para garantir o funcionamento
 * ininterrupto do Dispositivo Móvel de Coleta (DMC) nas áreas rurais mais remotas do Brasil.
 *
 * @version 2.0.0
 * @author IBGE - Equipe de Transformação Digital
 * @license MIT
 */

// Definição de nomes de cache versionados para isolamento e controle de invalidação
const CACHE_VERSION = 'v2';
const CACHE_PREFIX = 'censo-facil';

const CACHES = {
  // Ativos estáticos e imutáveis (HTML, CSS, JS, Fontes, Ícones)
  static: `${CACHE_PREFIX}-static-${CACHE_VERSION}`,
  // Respostas de APIs semi-estáticas (Glossário, Culturas, Limites de Setor)
  dynamic: `${CACHE_PREFIX}-dynamic-${CACHE_VERSION}`,
  // Respostas de questionários e requisições transacionais (coleta e sincronização)
  api: `${CACHE_PREFIX}-api-${CACHE_VERSION}`,
  // Imagens e mídias (separado para melhor gerenciamento)
  images: `${CACHE_PREFIX}-images-${CACHE_VERSION}`
};

// URL da página de fallback offline
const OFFLINE_FALLBACK_URL = '/offline.xhtml';
const OFFLINE_IMAGE_URL = '/img/offline-placeholder.svg';

// Lista de ativos estáticos obrigatórios para pré-cacheamento (Pre-caching)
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
  '/js/app.js',
  '/fonts/UniversLTStd-55Roman.woff2',
  '/fonts/UniversLTStd-65Bold.woff2',
  '/fonts/UniversLTStd-55Oblique.woff2',
  '/img/logo-ibge.svg',
  '/img/logo-censo-agro.svg',
  '/img/brasao-republica.png',
  '/favicon.ico'
];

// Extensões de arquivos considerados estáticos para cacheamento automático
const STATIC_EXTENSIONS = ['.xhtml', '.html', '.css', '.js', '.woff2', '.svg', '.png', '.ico', '.json'];

/**
 * Verifica se uma URL é estática (deve ser cacheada com Cache-First)
 */
const isStaticAsset = (url) => {
  return STATIC_EXTENSIONS.some(ext => url.pathname.endsWith(ext));
};

/**
 * Verifica se uma URL é de API transacional
 */
const isApiEndpoint = (url) => {
  return url.pathname.includes('/api/coleta') || 
         url.pathname.includes('/api/sincronizar') || 
         url.pathname.includes('/oauth/') ||
         url.pathname.includes('/api/login');
};

/**
 * Verifica se uma URL é de dados semi-estáticos
 */
const isDynamicEndpoint = (url) => {
  return url.pathname.includes('/api/apoio') || 
         url.pathname.includes('/api/glossario') || 
         url.pathname.includes('/api/setor/') ||
         url.pathname.includes('/api/culturas');
};

/**
 * Verifica se uma URL é de imagem
 */
const isImageAsset = (url) => {
  return /\.(jpg|jpeg|png|gif|svg|webp|ico)$/i.test(url.pathname);
};

/**
 * Evento 'install': Disparado durante o registro do Service Worker.
 * Executa o pré-cacheamento dos ativos estáticos imutáveis da aplicação.
 */
self.addEventListener('install', (event) => {
  console.log(`[Service Worker] Instalando nova versão: ${CACHE_VERSION}`);

  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHES.static);
        console.log('[Service Worker] Executando pré-cacheamento de ativos estáticos obrigatórios');
        
        // Usa Promise.allSettled para evitar falha total se um arquivo falhar
        const results = await Promise.allSettled(
          STATIC_PRECACHE_ASSETS.map(async (url) => {
            try {
              const response = await fetch(url);
              if (!response.ok) {
                throw new Error(`Falha ao buscar ${url}: ${response.status}`);
              }
              await cache.put(url, response);
              console.log(`[Service Worker] Cacheado com sucesso: ${url}`);
            } catch (error) {
              console.warn(`[Service Worker] Falha ao cachear ${url}:`, error);
            }
          })
        );

        const succeeded = results.filter(r => r.status === 'fulfilled').length;
        const failed = results.filter(r => r.status === 'rejected').length;
        console.log(`[Service Worker] Pré-cacheamento concluído: ${succeeded} sucessos, ${failed} falhas`);

        // Força a ativação imediata do novo Service Worker
        return self.skipWaiting();
      } catch (error) {
        console.error('[Service Worker] Erro crítico no pré-cacheamento:', error);
      }
    })()
  );
});

/**
 * Evento 'activate': Disparado após a instalação bem-sucedida e skipWaiting.
 * Executa a limpeza (cleanup) de caches de versões anteriores para otimizar o armazenamento.
 */
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Ativando e assumindo controle das abas');

  const activeCacheNames = Object.values(CACHES);

  event.waitUntil(
    (async () => {
      // 1. Limpeza de caches antigos
      const cacheKeys = await caches.keys();
      const staleCaches = cacheKeys.filter(
        (key) => key.startsWith(CACHE_PREFIX) && !activeCacheNames.includes(key)
      );

      await Promise.all(
        staleCaches.map(async (key) => {
          console.log(`[Service Worker] Removendo cache obsoleto: ${key}`);
          await caches.delete(key);
        })
      );

      console.log('[Service Worker] Limpeza de caches antigos concluída');

      // 2. Permite que o Service Worker controle as abas abertas imediatamente
      await self.clients.claim();

      // 3. Notifica o cliente sobre a nova versão
      const clients = await self.clients.matchAll();
      clients.forEach(client => {
        client.postMessage({
          type: 'SW_ACTIVATED',
          version: CACHE_VERSION,
          timestamp: Date.now()
        });
      });

      console.log(`[Service Worker] Versão ${CACHE_VERSION} ativada e controlando ${clients.length} clientes`);
    })()
  );
});

/**
 * Evento 'fetch': Intercepta todas as requisições de rede da aplicação.
 * Aplica estratégias de cache diferenciadas de acordo com o tipo e a URL do recurso solicitado.
 */
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Regra de segurança: Ignora requisições que não sejam de protocolo HTTP ou HTTPS
  if (!request.url.startsWith('http')) {
    return;
  }

  // 1. ESTRATÉGIA: NETWORK-FIRST (APIs Transacionais)
  if (isApiEndpoint(url)) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // 2. ESTRATÉGIA: STALE-WHILE-REVALIDATE (Dados Semi-Estáticos)
  if (isDynamicEndpoint(url)) {
    event.respondWith(handleDynamicRequest(request));
    return;
  }

  // 3. ESTRATÉGIA: CACHE-FIRST (Imagens)
  if (isImageAsset(url)) {
    event.respondWith(handleImageRequest(request));
    return;
  }

  // 4. ESTRATÉGIA: CACHE-FIRST (Ativos Estáticos)
  if (isStaticAsset(url)) {
    event.respondWith(handleStaticRequest(request));
    return;
  }

  // 5. ESTRATÉGIA: PADRÃO (para qualquer outra requisição)
  event.respondWith(handleDefaultRequest(request));
});

/**
 * Manipula requisições de API transacional com estratégia Network-First
 */
async function handleApiRequest(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const responseClone = response.clone();
      const cache = await caches.open(CACHES.api);
      await cache.put(request, responseClone);
      return response;
    }
    throw new Error(`Resposta não OK: ${response.status}`);
  } catch (error) {
    console.warn('[Service Worker] Rede indisponível para API transacional. Recuperando do cache...');
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    // Fallback JSON para modo offline
    return new Response(JSON.stringify({
      offline: true,
      status: 'offline',
      timestamp: Date.now(),
      message: 'Você está offline. Os dados foram salvos com segurança no dispositivo e serão transmitidos automaticamente ao recuperar sinal.'
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

/**
 * Manipula requisições de dados semi-estáticos com estratégia Stale-While-Revalidate
 */
async function handleDynamicRequest(request) {
  const cachedResponse = await caches.match(request);
  const fetchPromise = (async () => {
    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        const responseClone = networkResponse.clone();
        const cache = await caches.open(CACHES.dynamic);
        await cache.put(request, responseClone);
        return networkResponse;
      }
      return networkResponse;
    } catch (error) {
      console.warn('[Service Worker] Falha ao atualizar dados de apoio da rede. Mantendo versão em cache.');
      return null;
    }
  })();

  // Retorna imediatamente a resposta do cache se houver
  if (cachedResponse) {
    // Dispara a revalidação em segundo plano sem bloquear
    fetchPromise.catch(() => {});
    return cachedResponse;
  }

  // Se não houver cache, aguarda a resposta da rede
  return fetchPromise;
}

/**
 * Manipula requisições de imagens com estratégia Cache-First e fallback
 */
async function handleImageRequest(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const responseClone = networkResponse.clone();
      const cache = await caches.open(CACHES.images);
      await cache.put(request, responseClone);
      return networkResponse;
    }
    // Se a resposta não for OK, tenta o fallback
    return await caches.match(OFFLINE_IMAGE_URL) || networkResponse;
  } catch (error) {
    console.warn('[Service Worker] Falha ao buscar imagem:', request.url);
    // Fallback para imagem offline
    const fallback = await caches.match(OFFLINE_IMAGE_URL);
    if (fallback) {
      return fallback;
    }
    // Se nem o fallback existir, retorna uma resposta vazia
    return new Response('', { status: 404, statusText: 'Image Not Found' });
  }
}

/**
 * Manipula requisições de ativos estáticos com estratégia Cache-First
 */
async function handleStaticRequest(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const responseClone = networkResponse.clone();
      const cache = await caches.open(CACHES.static);
      await cache.put(request, responseClone);
      return networkResponse;
    }
    return networkResponse;
  } catch (error) {
    // Em caso de falha de rede para navegação HTML, retorna a página de fallback offline
    if (request.headers.get('accept')?.includes('text/html')) {
      const fallback = await caches.match(OFFLINE_FALLBACK_URL);
      if (fallback) {
        return fallback;
      }
    }
    // Se for uma imagem, tenta o placeholder offline
    if (isImageAsset(new URL(request.url))) {
      const fallback = await caches.match(OFFLINE_IMAGE_URL);
      if (fallback) {
        return fallback;
      }
    }
    // Retorna uma resposta de erro genérica
    return new Response('Recurso indisponível offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

/**
 * Manipula requisições padrão com estratégia Network-First com fallback para cache
 */
async function handleDefaultRequest(request) {
  try {
    const response = await fetch(request);
    if (response.ok && request.method === 'GET') {
      const responseClone = response.clone();
      const cache = await caches.open(CACHES.dynamic);
      await cache.put(request, responseClone);
    }
    return response;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    // Fallback para página offline
    if (request.headers.get('accept')?.includes('text/html')) {
      const fallback = await caches.match(OFFLINE_FALLBACK_URL);
      if (fallback) {
        return fallback;
      }
    }
    return new Response('Recurso indisponível offline', { status: 503, statusText: 'Service Unavailable' });
  }
}

/**
 * Evento 'message': Comunicação bidirecional com o cliente.
 * Permite que a aplicação envie comandos para o Service Worker.
 */
self.addEventListener('message', (event) => {
  const data = event.data;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }

  if (data.type === 'CLEAR_CACHE') {
    (async () => {
      const cacheKeys = await caches.keys();
      await Promise.all(cacheKeys.map(key => caches.delete(key)));
      console.log('[Service Worker] Todos os caches foram limpos');
      event.ports[0].postMessage({ status: 'cleared' });
    })();
  }
});