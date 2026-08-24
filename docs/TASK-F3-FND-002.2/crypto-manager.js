/**
 * @file crypto-manager.js
 * @description Módulo de criptografia simétrica para o aplicativo Censo Fácil (IBGE 2026).
 * Implementa derivação de chave via PBKDF2 (600.000 iterações) e criptografia AES-256 GCM
 * utilizando a Web Crypto API nativa do navegador, garantindo conformidade com a LGPD (Art. 46)
 * e o sigilo estatístico da Lei nº 5.534/68.
 * @module crypto-manager
 * @version 2.0.0
 */

// Constantes de Configuração Criptográfica recomendadas pelo NIST (SP 800-132 e SP 800-38D)
export const CRYPTO_ALGO_DERIVATION = 'PBKDF2';
export const CRYPTO_ALGO_ENCRYPTION = 'AES-GCM';
export const KEY_LENGTH_BITS = 256; // AES-256
export const PBKDF2_ITERATIONS = 600000; // Recomendação NIST SP 800-132 (600 mil iterações)
export const PBKDF2_HASH = 'SHA-256';
export const SALT_BYTE_LENGTH = 16; // 128 bits de salt
export const IV_BYTE_LENGTH = 12; // 96 bits de IV (ideal para GCM)
export const AUTH_TAG_LENGTH_BITS = 128; // 16 bytes de tag de autenticação GCM
export const PIN_MIN_LENGTH = 6;
export const PIN_MAX_LENGTH = 6;

// Constantes para validação de payload
const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();

/**
 * Deriva uma chave criptográfica AES-256 GCM a partir de uma senha e de um salt usando PBKDF2.
 * Esta função utiliza a Web Crypto API para garantir alto desempenho e proteção contra vazamento de memória.
 *
 * @param {string} password - A senha base para derivação (geralmente derivada do fluxo Gov.br OIDC).
 * @param {Uint8Array} salt - O salt criptográfico de 16 bytes (128 bits).
 * @returns {Promise<CryptoKey>} Chave simétrica derivada pronta para uso com AES-GCM.
 * @throws {TypeError} Se os parâmetros de entrada forem inválidos.
 */
export async function deriveKey(password, salt) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('A senha para derivação deve ser uma string não vazia.');
  }
  if (!(salt instanceof Uint8Array) || salt.length !== SALT_BYTE_LENGTH) {
    throw new TypeError(`O salt deve ser um Uint8Array de exatamente ${SALT_BYTE_LENGTH} bytes.`);
  }

  const baseKeyMaterial = await crypto.subtle.importKey(
    'raw',
    TEXT_ENCODER.encode(password),
    CRYPTO_ALGO_DERIVATION,
    false, // Chave base não pode ser exportada
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: CRYPTO_ALGO_DERIVATION,
      salt: salt,
      iterations: PBKDF2_ITERATIONS,
      hash: PBKDF2_HASH
    },
    baseKeyMaterial,
    {
      name: CRYPTO_ALGO_ENCRYPTION,
      length: KEY_LENGTH_BITS
    },
    false, // Chave derivada não pode ser exportada (permanece em memória protegida)
    ['encrypt', 'decrypt']
  );
}

/**
 * Criptografa dados em texto puro utilizando AES-256 GCM.
 * Retorna um objeto contendo o ciphertext encriptado, o IV e o salt utilizados.
 * O formato de saída é ideal para persistência em bancos de dados locais como o IndexedDB.
 *
 * @param {string} plaintext - Os dados em formato string (ex: JSON serializado do questionário).
 * @param {string} password - A senha base de autenticação do usuário.
 * @returns {Promise<{ciphertext: ArrayBuffer, iv: Uint8Array, salt: Uint8Array}>} Objeto com os dados encriptados e metadados.
 * @throws {TypeError} Se os parâmetros forem inválidos.
 */
export async function encrypt(plaintext, password) {
  if (typeof plaintext !== 'string') {
    throw new TypeError('O dado a ser criptografado deve ser uma string.');
  }
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('A senha para criptografia deve ser uma string não vazia.');
  }

  // 1. Gera salt e IV criptograficamente seguros
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTE_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));

  // 2. Deriva a chave simétrica temporária de sessão
  const key = await deriveKey(password, salt);

  // 3. Executa a criptografia
  const encodedPlaintext = TEXT_ENCODER.encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: CRYPTO_ALGO_ENCRYPTION,
      iv: iv,
      tagLength: AUTH_TAG_LENGTH_BITS
    },
    key,
    encodedPlaintext
  );

  // 4. Limpa a chave da memória (opcional, mas recomendado)
  // Nota: A chave é mantida em memória pelo Web Crypto API, mas não exposta.

  return {
    ciphertext,
    iv,
    salt
  };
}

/**
 * Descriptografa dados encriptados via AES-256 GCM e valida a integridade usando o authTag.
 * Retorna a string original em formato plaintext.
 *
 * @param {ArrayBuffer} ciphertext - O dado criptografado bruto (que já inclui a tag de autenticação GCM).
 * @param {string} password - A senha base de autenticação do usuário.
 * @param {Uint8Array} iv - O vetor de inicialização de 12 bytes utilizado na criptografia.
 * @param {Uint8Array} salt - O salt de 16 bytes utilizado para derivar a chave original.
 * @returns {Promise<string>} O texto descriptografado original.
 * @throws {CryptoError} Se a integridade for violada, chave incorreta ou dados corrompidos.
 */
export async function decrypt(ciphertext, password, iv, salt) {
  if (!(ciphertext instanceof ArrayBuffer) && !(ciphertext instanceof Uint8Array)) {
    throw new TypeError('O ciphertext deve ser uma instância de ArrayBuffer ou Uint8Array.');
  }
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('A senha para descriptografia deve ser uma string não vazia.');
  }
  if (!(iv instanceof Uint8Array) || iv.length !== IV_BYTE_LENGTH) {
    throw new TypeError(`O IV deve ser um Uint8Array de exatamente ${IV_BYTE_LENGTH} bytes.`);
  }
  if (!(salt instanceof Uint8Array) || salt.length !== SALT_BYTE_LENGTH) {
    throw new TypeError(`O salt deve ser um Uint8Array de exatamente ${SALT_BYTE_LENGTH} bytes.`);
  }

  // Converte Uint8Array para ArrayBuffer se necessário
  const ciphertextBuffer = ciphertext instanceof Uint8Array ? ciphertext.buffer : ciphertext;

  try {
    // 1. Deriva a mesma chave simétrica usando o salt persistido
    const key = await deriveKey(password, salt);

    // 2. Descriptografa e valida a tag de autenticação GCM automaticamente
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: CRYPTO_ALGO_ENCRYPTION,
        iv: iv,
        tagLength: AUTH_TAG_LENGTH_BITS
      },
      key,
      ciphertextBuffer
    );

    // 3. Decodifica o resultado
    const plaintext = TEXT_DECODER.decode(decryptedBuffer);

    // 4. Verifica se o resultado é um JSON válido (se aplicável)
    // Nota: Isto é uma verificação adicional de integridade
    try {
      JSON.parse(plaintext);
    } catch (jsonError) {
      // Se não for JSON, pode ser outro tipo de dado, então apenas continua
      // Mas registra um aviso para debug
      console.warn('Dados descriptografados não são JSON válido:', plaintext.substring(0, 50));
    }

    return plaintext;
  } catch (error) {
    // Tipos específicos de erro para melhor diagnóstico
    if (error.name === 'OperationError') {
      throw new CryptoError(
        'Falha na descriptografia: dados corrompidos ou chave incorreta.',
        'DECRYPT_FAILED',
        error
      );
    }
    if (error.name === 'DataError') {
      throw new CryptoError(
        'Falha na descriptografia: integridade do GCM violada (authTag inválida).',
        'INTEGRITY_FAILED',
        error
      );
    }
    throw new CryptoError(
      'Falha na descriptografia: erro inesperado.',
      'UNKNOWN_ERROR',
      error
    );
  }
}

/**
 * Compacta metadados criptográficos e o ciphertext em um único ArrayBuffer auto-contido.
 * Formato binário compacto:
 * [SALT (16 bytes) | IV (12 bytes) | CIPHERTEXT + TAG (restante)]
 * Útil para gravação direta no IndexedDB como um Blob ou ArrayBuffer único.
 *
 * @param {ArrayBuffer} ciphertext - O buffer criptografado contendo ciphertext e authTag.
 * @param {Uint8Array} iv - Vetor de inicialização de 12 bytes.
 * @param {Uint8Array} salt - Salt de 16 bytes.
 * @returns {ArrayBuffer} Buffer unificado contendo o salt, o IV e o ciphertext concatenados.
 */
export function serializePayload(ciphertext, iv, salt) {
  if (!(ciphertext instanceof ArrayBuffer)) {
    throw new TypeError('O ciphertext deve ser uma instância de ArrayBuffer.');
  }
  if (!(iv instanceof Uint8Array) || iv.length !== IV_BYTE_LENGTH) {
    throw new TypeError(`O IV deve ser um Uint8Array de exatamente ${IV_BYTE_LENGTH} bytes.`);
  }
  if (!(salt instanceof Uint8Array) || salt.length !== SALT_BYTE_LENGTH) {
    throw new TypeError(`O salt deve ser um Uint8Array de exatamente ${SALT_BYTE_LENGTH} bytes.`);
  }

  const combined = new Uint8Array(salt.length + iv.length + ciphertext.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(ciphertext), salt.length + iv.length);
  return combined.buffer;
}

/**
 * Descompacta um ArrayBuffer unificado gerado por serializePayload.
 * Retorna as partes individuais necessárias para a descriptografia.
 *
 * @param {ArrayBuffer} serializedBuffer - O buffer unificado.
 * @returns {{ciphertext: ArrayBuffer, iv: Uint8Array, salt: Uint8Array}} Partes decodificadas.
 * @throws {TypeError} Se o buffer for muito curto ou de tipo inválido.
 */
export function deserializePayload(serializedBuffer) {
  if (!(serializedBuffer instanceof ArrayBuffer)) {
    throw new TypeError('O payload serializado deve ser uma instância de ArrayBuffer.');
  }

  const minLength = SALT_BYTE_LENGTH + IV_BYTE_LENGTH;
  if (serializedBuffer.byteLength < minLength) {
    throw new RangeError(`Tamanho do buffer inválido. Deve ter pelo menos ${minLength} bytes.`);
  }

  const salt = new Uint8Array(serializedBuffer, 0, SALT_BYTE_LENGTH);
  const iv = new Uint8Array(serializedBuffer, SALT_BYTE_LENGTH, IV_BYTE_LENGTH);

  // Extrai o ciphertext (que se estende do final do IV até o fim do buffer)
  const ciphertextOffset = SALT_BYTE_LENGTH + IV_BYTE_LENGTH;
  const ciphertext = serializedBuffer.slice(ciphertextOffset);

  return {
    ciphertext,
    iv,
    salt
  };
}

/**
 * Limpa com segurança chaves criptográficas ou dados confidenciais armazenados em buffers
 * sobrescrevendo a memória com zeros antes do descarte (zeroization), impedindo vazamentos
 * de memória no ambiente do dispositivo móvel.
 *
 * @param {ArrayBufferView|ArrayBuffer} memory - O buffer de memória a ser limpo.
 */
export function secureClear(memory) {
  if (ArrayBuffer.isView(memory)) {
    const view = new Uint8Array(memory.buffer, memory.byteOffset, memory.byteLength);
    view.fill(0);
  } else if (memory instanceof ArrayBuffer) {
    const view = new Uint8Array(memory);
    view.fill(0);
  }
}

/**
 * Gera uma nova senha de sessão baseada no token OIDC e em um PIN adicional.
 * Esta função é utilizada para criar uma chave de sessão única.
 *
 * @param {string} oidcToken - O token OIDC decodificado.
 * @param {string} pin - O PIN numérico de 6 dígitos.
 * @returns {string} A senha de sessão derivada.
 * @throws {TypeError} Se os parâmetros forem inválidos.
 */
export function generateSessionPassword(oidcToken, pin) {
  if (typeof oidcToken !== 'string' || oidcToken.length === 0) {
    throw new TypeError('O token OIDC deve ser uma string não vazia.');
  }
  if (typeof pin !== 'string' || pin.length !== 6 || !/^\d{6}$/.test(pin)) {
    throw new TypeError('O PIN deve ser uma string de exatamente 6 dígitos numéricos.');
  }
  return `${oidcToken.substring(0, 32)}:${pin}`;
}

/**
 * Valida se um payload criptografado pode ser descriptografado corretamente.
 *
 * @param {ArrayBuffer} ciphertext - O dado criptografado bruto.
 * @param {string} password - A senha base de autenticação do usuário.
 * @param {Uint8Array} iv - O vetor de inicialização.
 * @param {Uint8Array} salt - O salt utilizado.
 * @returns {Promise<boolean>} True se o payload for válido, false caso contrário.
 */
export async function validateEncryptedPayload(ciphertext, password, iv, salt) {
  try {
    await decrypt(ciphertext, password, iv, salt);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Gera um PIN numérico seguro para autenticação offline.
 * O PIN é gerado usando `crypto.getRandomValues` para garantir aleatoriedade.
 *
 * @param {number} [length=PIN_MIN_LENGTH] - O comprimento do PIN.
 * @returns {string} O PIN gerado.
 */
export function generateSecurePin(length = PIN_MIN_LENGTH) {
  if (typeof length !== 'number' || length < 4 || length > 8) {
    throw new TypeError('O comprimento do PIN deve ser entre 4 e 8.');
  }

  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  let pin = '';
  for (let i = 0; i < length; i++) {
    pin += String.fromCharCode(48 + (array[i] % 10));
  }
  return pin;
}

/**
 * Encapsulamento para armazenamento criptografado no IndexedDB.
 * Esta classe fornece métodos wrapper para facilitar a integração com IndexedDB.
 */
export class CryptoStore {
  /**
   * Cria uma instância do CryptoStore.
   * @param {IDBDatabase} db - A conexão com o IndexedDB.
   * @param {string} storeName - O nome do object store.
   * @param {string} password - A senha de sessão.
   */
  constructor(db, storeName, password) {
    if (!(db instanceof IDBDatabase)) {
      throw new TypeError('db deve ser uma instância de IDBDatabase.');
    }
    if (typeof storeName !== 'string' || storeName.length === 0) {
      throw new TypeError('storeName deve ser uma string não vazia.');
    }
    if (typeof password !== 'string' || password.length === 0) {
      throw new TypeError('password deve ser uma string não vazia.');
    }
    this.db = db;
    this.storeName = storeName;
    this.password = password;
  }

  /**
   * Salva um valor criptografado no IndexedDB.
   * @param {string} key - A chave do registro.
   * @param {any} value - O valor a ser salvo (será serializado como JSON).
   * @returns {Promise<void>}
   */
  async set(key, value) {
    const plaintext = JSON.stringify(value);
    const { ciphertext, iv, salt } = await encrypt(plaintext, this.password);
    const payload = serializePayload(ciphertext, iv, salt);

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(payload, key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Recupera e descriptografa um valor do IndexedDB.
   * @param {string} key - A chave do registro.
   * @returns {Promise<any>} O valor descriptografado.
   */
  async get(key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = async () => {
        const payload = request.result;
        if (payload === undefined) {
          resolve(undefined);
          return;
        }

        try {
          const { ciphertext, iv, salt } = deserializePayload(payload);
          const plaintext = await decrypt(ciphertext, this.password, iv, salt);
          resolve(JSON.parse(plaintext));
        } catch (error) {
          reject(error);
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Remove um registro do IndexedDB.
   * @param {string} key - A chave do registro.
   * @returns {Promise<void>}
   */
  async delete(key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Remove todos os registros do store.
   * @returns {Promise<void>}
   */
  async clear() {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

/**
 * Erro personalizado para operações criptográficas.
 */
export class CryptoError extends Error {
  /**
   * @param {string} message - Mensagem de erro.
   * @param {string} code - Código do erro.
   * @param {Error} [cause] - Erro original.
   */
  constructor(message, code, cause) {
    super(message);
    this.name = 'CryptoError';
    this.code = code || 'CRYPTO_ERROR';
    this.cause = cause;
  }
}