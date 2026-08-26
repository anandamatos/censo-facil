/**
 * @file sync-manager.js
 * @description Módulo ES6 para gerenciamento de dados offline e controle da fila de sincronização
 * no IndexedDB do sistema "Censo Fácil" (IBGE 2026), integrado à API de Background Sync.
 * @module sync-manager
 * @version 2.0.0
 * @author IBGE - Equipe de Transformação Digital
 * @license MIT
 */

// --- CONFIGURAÇÕES ---
export const SYNC_CONFIG = {
  dbName: "censo-facil-db",
  dbVersion: 2,
  storeName: "sync-queue",
  syncTag: "censo-sync",
  maxAttempts: 5,
  baseBackoffMs: 1000,
  maxBackoffMs: 300000
};

export const SYNC_TYPES = {
  QUESTIONNAIRE: 'questionnaire',
  GNSS: 'gnss',
  JUSTIFICATION: 'justification',
  PEUV: 'peuv'
};

export const SYNC_STATUS = {
  PENDING: 'pending',
  SYNCING: 'syncing',
  FAILED: 'failed'
};

/**
 * Gerencia a persistência temporária local e registros de sincronização no IndexedDB.
 */
export class SyncManager {
  constructor() {
    this._db = null;
    this._isSyncing = false;
    this._listeners = [];
    this._initPromise = null;
  }

  /**
   * Inicializa o banco de dados IndexedDB.
   * @returns {Promise<IDBDatabase>}
   */
  async initDB() {
    if (this._db) return this._db;
    if (this._initPromise) return this._initPromise;

    this._initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(SYNC_CONFIG.dbName, SYNC_CONFIG.dbVersion);

      request.onerror = () => reject(new Error('Falha ao abrir IndexedDB'));
      request.onsuccess = (event) => {
        this._db = event.target.result;
        resolve(this._db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(SYNC_CONFIG.storeName)) {
          const store = db.createObjectStore(SYNC_CONFIG.storeName, {
            keyPath: 'id',
            autoIncrement: true
          });
          store.createIndex('status_idx', 'status', { unique: false });
          store.createIndex('timestamp_idx', 'timestamp', { unique: false });
          store.createIndex('type_idx', 'type', { unique: false });
        }
      };
    });

    return this._initPromise;
  }

  /**
   * Adiciona um payload à fila de sincronização offline.
   * @param {string} type - Tipo do registro.
   * @param {Object} data - Payload de dados (deve ser criptografado).
   * @returns {Promise<number>} ID do item inserido.
   */
  async addToQueue(type, data) {
    if (!Object.values(SYNC_TYPES).includes(type)) {
      throw new Error(`Tipo inválido: ${type}`);
    }
    if (!data || typeof data !== 'object') {
      throw new Error('Dados inválidos para sincronização');
    }

    const db = await this.initDB();

    const queueItem = {
      type,
      data,
      status: SYNC_STATUS.PENDING,
      attempts: 0,
      timestamp: Date.now(),
      lastError: null
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readwrite');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const request = store.add(queueItem);

      request.onsuccess = (event) => {
        const id = event.target.result;
        console.log(`[Sync Manager] Item #${id} do tipo '${type}' adicionado.`);
        this._dispatchQueueUpdateEvent();
        this.registerBackgroundSync().catch(() => {});
        resolve(id);
      };

      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Registra a tag de sincronização no Service Worker.
   * @returns {Promise<void>}
   */
  async registerBackgroundSync() {
    if (!('serviceWorker' in navigator) || !('SyncManager' in window)) {
      throw new Error('Background Sync API não suportada.');
    }

    const registration = await navigator.serviceWorker.ready;
    try {
      await registration.sync.register(SYNC_CONFIG.syncTag);
      console.log(`[Sync Manager] Sync '${SYNC_CONFIG.syncTag}' registrado.`);
    } catch (err) {
      console.error('[Sync Manager] Falha ao registrar Background Sync:', err);
      throw err;
    }
  }

  /**
   * Força uma sincronização manual.
   * @returns {Promise<boolean>}
   */
  async forceManualSync() {
    if (this._isSyncing) {
      console.warn('[Sync Manager] Sincronização em andamento.');
      return false;
    }

    if (!navigator.onLine) {
      this._dispatchStatusChangeEvent('failed', 'Sem conexão de rede.');
      return false;
    }

    console.log('[Sync Manager] Disparando sincronização manual.');
    this._isSyncing = true;
    this._dispatchStatusChangeEvent('syncing', 'Iniciando sincronização manual...');

    try {
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          action: 'TRIGGER_SYNC',
          tag: SYNC_CONFIG.syncTag
        });
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        await this._syncLocalQueueDirectly();
      }

      const pendingCount = await this.getPendingCount();
      this._isSyncing = false;

      if (pendingCount === 0) {
        this._dispatchStatusChangeEvent('success', 'Sincronização concluída com sucesso!');
        return true;
      } else {
        this._dispatchStatusChangeEvent('failed', `Restam ${pendingCount} itens na fila.`);
        return false;
      }
    } catch (error) {
      console.error('[Sync Manager] Falha na sincronização manual:', error);
      this._isSyncing = false;
      this._dispatchStatusChangeEvent('failed', `Erro: ${error.message}`);
      return false;
    }
  }

  /**
   * Executa sincronização direta (fallback).
   * @private
   */
  async _syncLocalQueueDirectly() {
    const db = await this.initDB();
    const items = await this.getPendingItems();

    for (const item of items) {
      await this.markAsSyncing(item.id);
      try {
        const endpoint = this._getEndpoint(item.type);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.data),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          await this.removeItem(item.id);
        } else {
          throw new Error(`Servidor: ${response.status}`);
        }
      } catch (err) {
        await this.markAsFailed(item.id, err.message);
      }
    }
    this._dispatchQueueUpdateEvent();
  }

  /**
   * Determina o endpoint correto com base no tipo.
   * @private
   */
  _getEndpoint(type) {
    const endpoints = {
      [SYNC_TYPES.QUESTIONNAIRE]: '/api/coleta',
      [SYNC_TYPES.GNSS]: '/api/coleta/gnss',
      [SYNC_TYPES.JUSTIFICATION]: '/api/coleta/justificar',
      [SYNC_TYPES.PEUV]: '/api/coleta/peuv'
    };
    return endpoints[type] || '/api/coleta';
  }

  /**
   * Recupera todos os itens pendentes ordenados por timestamp.
   * @returns {Promise<Array>}
   */
  async getPendingItems() {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readonly');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const index = store.index('timestamp_idx');
      const request = index.openCursor();
      const results = [];

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          if (cursor.value.status === SYNC_STATUS.PENDING) {
            results.push(cursor.value);
          }
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Retorna a quantidade de itens na fila com status 'pending'.
   * @returns {Promise<number>}
   */
  async getPendingCount() {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readonly');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const request = store.openCursor();
      let count = 0;

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          if (cursor.value.status === SYNC_STATUS.PENDING) {
            count++;
          }
          cursor.continue();
        } else {
          resolve(count);
        }
      };

      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Altera o status do item para 'syncing'.
   * @param {number} id
   * @returns {Promise<void>}
   */
  async markAsSyncing(id) {
    return this._updateItemStatus(id, SYNC_STATUS.SYNCING);
  }

  /**
   * Registra uma falha de envio.
   * @param {number} id
   * @param {string} errorMessage
   * @returns {Promise<void>}
   */
  async markAsFailed(id, errorMessage) {
    const item = await this._getItem(id);
    if (!item) return;

    item.attempts += 1;
    item.lastError = errorMessage;
    item.lastAttemptTimestamp = Date.now();
    item.status = item.attempts >= SYNC_CONFIG.maxAttempts
      ? SYNC_STATUS.FAILED
      : SYNC_STATUS.PENDING;

    await this._updateItem(item);
    this._dispatchQueueUpdateEvent();
  }

  /**
   * Remove permanentemente o item do IndexedDB (Descarte Seguro).
   * @param {number} id
   * @returns {Promise<void>}
   */
  async removeItem(id) {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readwrite');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log(`[Sync Manager] Descarte Seguro: Item #${id} eliminado.`);
        this._dispatchQueueUpdateEvent();
        resolve();
      };

      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Atualiza o status de um item.
   * @private
   */
  async _updateItemStatus(id, status) {
    const item = await this._getItem(id);
    if (!item) return;
    item.status = status;
    await this._updateItem(item);
    this._dispatchQueueUpdateEvent();
  }

  /**
   * Busca um item específico por ID.
   * @private
   */
  async _getItem(id) {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readonly');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const request = store.get(id);

      request.onsuccess = (event) => resolve(event.target.result);
      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Atualiza um item no IndexedDB.
   * @private
   */
  async _updateItem(item) {
    const db = await this.initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SYNC_CONFIG.storeName], 'readwrite');
      const store = transaction.objectStore(SYNC_CONFIG.storeName);
      const request = store.put(item);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Dispara CustomEvent de atualização da fila.
   * @private
   */
  async _dispatchQueueUpdateEvent() {
    try {
      const pendingCount = await this.getPendingCount();
      const event = new CustomEvent('cf-sync-queue-updated', {
        bubbles: true,
        detail: { pendingCount, timestamp: Date.now() }
      });
      window.dispatchEvent(event);
    } catch (error) {
      console.warn('[Sync Manager] Erro ao emitir evento de fila:', error);
    }
  }

  /**
   * Emite alertas sobre o status da sincronização.
   * @private
   */
  _dispatchStatusChangeEvent(status, message) {
    const event = new CustomEvent('cf-sync-status-changed', {
      bubbles: true,
      detail: { status, message }
    });
    window.dispatchEvent(event);
  }
}