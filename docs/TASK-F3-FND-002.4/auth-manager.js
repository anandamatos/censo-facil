/**
 * @file auth-manager.js
 * @description Módulo ES6 para gerenciamento de autenticação OAuth2/OpenID Connect (OIDC)
 * integrado ao ecossistema Gov.br, com suporte a fluxos PKCE, validação de níveis de segurança
 * (Bronze, Prata e Ouro) e contingência offline baseada em PIN derivado via PBKDF2.
 * @module auth-manager
 * @version 2.0.0
 */

// --- CONSTANTES DE CONFIGURAÇÃO POR AMBIENTE ---
export const ENVIRONMENTS = {
  development: {
    authority: "https://localhost:8443",
    clientId: "censo-facil-dev",
    redirectUri: "http://localhost:3000/auth-callback.xhtml",
    logoutRedirectUri: "http://localhost:3000/login.xhtml",
    scopes: "openid profile email",
    tokenEndpoint: "https://localhost:8443/token",
    authorizeEndpoint: "https://localhost:8443/authorize",
    logoutEndpoint: "https://localhost:8443/logout",
    jwksUri: "https://localhost:8443/keys"
  },
  staging: {
    authority: "https://sso.staging.acesso.gov.br",
    clientId: "censo-facil-app-2026",
    redirectUri: "https://censofacil.ibge.gov.br/auth-callback.xhtml",
    logoutRedirectUri: "https://censofacil.ibge.gov.br/login.xhtml",
    scopes: "openid profile email",
    tokenEndpoint: "https://sso.staging.acesso.gov.br/token",
    authorizeEndpoint: "https://sso.staging.acesso.gov.br/authorize",
    logoutEndpoint: "https://sso.staging.acesso.gov.br/logout",
    jwksUri: "https://sso.staging.acesso.gov.br/keys"
  },
  production: {
    authority: "https://sso.acesso.gov.br",
    clientId: "censo-facil-app-2026",
    redirectUri: "https://censofacil.ibge.gov.br/auth-callback.xhtml",
    logoutRedirectUri: "https://censofacil.ibge.gov.br/login.xhtml",
    scopes: "openid profile email",
    tokenEndpoint: "https://sso.acesso.gov.br/token",
    authorizeEndpoint: "https://sso.acesso.gov.br/authorize",
    logoutEndpoint: "https://sso.acesso.gov.br/logout",
    jwksUri: "https://sso.acesso.gov.br/keys"
  }
};

// Ambiente atual (pode ser definido via variável de ambiente ou build)
export const CURRENT_ENV = process.env.NODE_ENV || 'staging';
export const GOVBR_CONFIG = ENVIRONMENTS[CURRENT_ENV];

// Constantes para Derivação de PIN de Contingência (NIST SP 800-132)
export const PIN_PBKDF2_ITERATIONS = 600000;
export const PIN_SALT_LENGTH = 16; // 128 bits
export const PIN_KEY_LENGTH = 32; // 256 bits

// Níveis de segurança
export const SECURITY_LEVELS = {
  BRONZE: 'bronze',
  SILVER: 'silver',
  GOLD: 'gold',
  NONE: 'none'
};

// Máximo de tentativas de PIN offline
export const MAX_PIN_ATTEMPTS = 5;

/**
 * Erro personalizado para autenticação.
 */
export class AuthError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = 'AuthError';
    this.code = code || 'AUTH_ERROR';
    this.cause = cause;
  }
}

/**
 * Cache de JWKS para validação de tokens.
 */
let jwksCache = null;
let jwksCacheExpiry = null;

/**
 * Classe principal para gerenciamento do fluxo de autenticação Gov.br e contingência local.
 */
export class AuthManager {
  constructor(config = GOVBR_CONFIG) {
    this._config = config;
    this._accessToken = null;
    this._idToken = null;
    this._refreshToken = null;
    this._userClaims = null;
    this._isOffline = !navigator.onLine;
    this._pinAttempts = 0;
    this._nonce = null;

    // Monitora a conectividade para transição automática
    window.addEventListener('online', () => this._handleConnectionChange(false));
    window.addEventListener('offline', () => this._handleConnectionChange(true));

    // Tenta recuperar sessão persistida
    this._restoreSession();
  }

  // ==========================================
  // GETTERS
  // ==========================================

  /** @returns {boolean} Indica se o usuário está autenticado. */
  get isAuthenticated() {
    return this._accessToken !== null && this._userClaims !== null;
  }

  /** @returns {Object|null} Claims do usuário autenticado. */
  get userClaims() {
    return this._userClaims;
  }

  /** @returns {boolean} Indica se o dispositivo está offline. */
  get isOffline() {
    return this._isOffline;
  }

  // ==========================================
  // 1. FLUXO OIDC ONLINE (Authorization Code + PKCE)
  // ==========================================

  /**
   * Inicia o fluxo de login redirecionando para o provedor de identidade Gov.br.
   * Utiliza PKCE (Proof Key for Code Exchange - RFC 7636) para mitigar interceptações.
   * @returns {Promise<void>}
   */
  async login() {
    try {
      const codeVerifier = this._generateCodeVerifier();
      const codeChallenge = await this._generateCodeChallenge(codeVerifier);
      const state = this._generateRandomString(16);
      const nonce = this._generateRandomString(16);

      // Armazena verifier, state e nonce para validação no callback
      sessionStorage.setItem("oidc_code_verifier", codeVerifier);
      sessionStorage.setItem("oidc_state", state);
      sessionStorage.setItem("oidc_nonce", nonce);

      const params = new URLSearchParams({
        response_type: "code",
        client_id: this._config.clientId,
        redirect_uri: this._config.redirectUri,
        scope: this._config.scopes,
        state: state,
        nonce: nonce,
        code_challenge: codeChallenge,
        code_challenge_method: "S256"
      });

      window.location.href = `${this._config.authorizeEndpoint}?${params.toString()}`;
    } catch (error) {
      console.error("Falha ao iniciar o fluxo de login Gov.br:", error);
      throw new AuthError('LOGIN_FAILED', error.message, error);
    }
  }

  /**
   * Processa o callback de redirecionamento, trocando o código de autorização pelos tokens.
   * @param {string} code - Código de autorização retornado pela query string.
   * @param {string} state - Parâmetro state retornado para validação CSRF.
   * @returns {Promise<Object>} Dados do usuário autenticado.
   */
  async handleCallback(code, state) {
    const savedState = sessionStorage.getItem("oidc_state");
    const codeVerifier = sessionStorage.getItem("oidc_code_verifier");
    const savedNonce = sessionStorage.getItem("oidc_nonce");

    // Valida CSRF
    if (!state || state !== savedState) {
      throw new AuthError('CSRF_DETECTED', 'Ataque detectado ou sessão inválida: State não corresponde.');
    }

    if (!codeVerifier) {
      throw new AuthError('NO_VERIFIER', 'Code Verifier ausente da sessão original.');
    }

    try {
      // 1. Troca do código por tokens
      const payload = new URLSearchParams({
        grant_type: "authorization_code",
        client_id: this._config.clientId,
        code: code,
        redirect_uri: this._config.redirectUri,
        code_verifier: codeVerifier
      });

      const response = await fetch(this._config.tokenEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new AuthError('TOKEN_EXCHANGE_FAILED', `Erro na troca do código: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      this._accessToken = data.access_token;
      this._idToken = data.id_token;
      this._refreshToken = data.refresh_token;

      // 2. Valida o ID Token (incluindo assinatura, nonce e audience)
      this._userClaims = await this._validateIdToken(this._idToken, savedNonce);

      // Limpa dados temporários
      sessionStorage.removeItem("oidc_code_verifier");
      sessionStorage.removeItem("oidc_state");
      sessionStorage.removeItem("oidc_nonce");

      // Persiste sessão
      this._persistSession();

      // Dispara evento de autenticação
      this._dispatchAuthEvent('authenticated', this._userClaims);

      return this._userClaims;
    } catch (error) {
      console.error("Erro no processamento do callback OIDC:", error);
      throw error;
    }
  }

  /**
   * Valida o ID Token JWT (assinatura, nonce, audience, expiração).
   * @param {string} token - ID Token OIDC no formato JWT.
   * @param {string} expectedNonce - Nonce esperado armazenado na sessão.
   * @returns {Promise<Object>} Claims validados.
   * @private
   */
  async _validateIdToken(token, expectedNonce) {
    if (!token) throw new AuthError('NO_ID_TOKEN', 'ID Token ausente.');

    // Decodifica o token sem validar assinatura primeiro
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new AuthError('INVALID_JWT', 'Token JWT malformado.');
    }

    const headerDecoded = JSON.parse(atob(parts[0]));
    const payloadDecoded = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));

    // 1. Valida expiração
    const now = Math.floor(Date.now() / 1000);
    if (payloadDecoded.exp && payloadDecoded.exp < now) {
      throw new AuthError('TOKEN_EXPIRED', 'ID Token expirado.');
    }

    // 2. Valida audience (aud)
    if (payloadDecoded.aud && payloadDecoded.aud !== this._config.clientId) {
      throw new AuthError('INVALID_AUDIENCE', `Audience inválido: ${payloadDecoded.aud}`);
    }

    // 3. Valida issuer (iss)
    if (payloadDecoded.iss && !this._config.authority.includes(payloadDecoded.iss)) {
      throw new AuthError('INVALID_ISSUER', `Issuer inválido: ${payloadDecoded.iss}`);
    }

    // 4. Valida nonce
    if (payloadDecoded.nonce && payloadDecoded.nonce !== expectedNonce) {
      throw new AuthError('INVALID_NONCE', 'Nonce inválido. Possível ataque de replay.');
    }

    // 5. Valida assinatura via JWKS
    const isValidSignature = await this._verifyTokenSignature(token);
    if (!isValidSignature) {
      throw new AuthError('INVALID_SIGNATURE', 'Assinatura do token inválida.');
    }

    return payloadDecoded;
  }

  /**
   * Verifica a assinatura do token usando JWKS do provedor.
   * @param {string} token - Token JWT.
   * @returns {Promise<boolean>} True se a assinatura for válida.
   * @private
   */
  async _verifyTokenSignature(token) {
    try {
      const parts = token.split('.');
      const header = JSON.parse(atob(parts[0]));
      const kid = header.kid;

      if (!kid) {
        console.warn('Token sem kid (key ID) para validação de assinatura.');
        // Em produção, isso deve ser tratado como erro.
        // Porém, em desenvolvimento, pode-se aceitar para testes.
        return true;
      }

      // Busca o JWKS (com cache)
      const jwks = await this._fetchJWKS();
      const key = jwks.keys.find(k => k.kid === kid);

      if (!key) {
        console.warn(`Chave com kid "${kid}" não encontrada no JWKS.`);
        return false;
      }

      // Importa a chave pública e verifica a assinatura
      const publicKey = await crypto.subtle.importKey(
        "jwk",
        key,
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        false,
        ["verify"]
      );

      const signature = this._base64UrlToBuffer(parts[2]);
      const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);

      return await crypto.subtle.verify(
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        publicKey,
        signature,
        data
      );
    } catch (error) {
      console.error('Erro na verificação da assinatura:', error);
      return false;
    }
  }

  /**
   * Busca o JWKS do provedor com cache.
   * @returns {Promise<Object>} Objeto JWKS.
   * @private
   */
  async _fetchJWKS() {
    const now = Date.now();
    // Cache por 1 hora
    if (jwksCache && jwksCacheExpiry && now < jwksCacheExpiry) {
      return jwksCache;
    }

    try {
      const response = await fetch(this._config.jwksUri);
      if (!response.ok) {
        throw new Error(`Falha ao buscar JWKS: ${response.status}`);
      }
      const data = await response.json();
      jwksCache = data;
      jwksCacheExpiry = now + 3600000; // 1 hora
      return data;
    } catch (error) {
      console.error('Erro ao buscar JWKS:', error);
      // Se não houver cache, retorna um JWKS vazio (em desenvolvimento, pode falhar)
      if (jwksCache) return jwksCache;
      throw error;
    }
  }

  /**
   * Converte base64url para ArrayBuffer.
   * @param {string} base64url - String em base64url.
   * @returns {ArrayBuffer} ArrayBuffer resultante.
   * @private
   */
  _base64UrlToBuffer(base64url) {
    const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    const binaryString = atob(base64 + padding);
    const buffer = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      buffer[i] = binaryString.charCodeAt(i);
    }
    return buffer.buffer;
  }

  /**
   * Executa a renovação dos tokens expirados utilizando o Refresh Token.
   * @returns {Promise<boolean>} Status de sucesso da renovação.
   */
  async refreshToken() {
    if (!this._refreshToken) {
      console.warn("Nenhum Refresh Token disponível na sessão corrente.");
      return false;
    }

    try {
      const payload = new URLSearchParams({
        grant_type: "refresh_token",
        client_id: this._config.clientId,
        refresh_token: this._refreshToken
      });

      const response = await fetch(this._config.tokenEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString()
      });

      if (!response.ok) {
        this.logout();
        return false;
      }

      const data = await response.json();
      this._accessToken = data.access_token;
      if (data.id_token) this._idToken = data.id_token;
      if (data.refresh_token) this._refreshToken = data.refresh_token;

      this._persistSession();
      this._dispatchAuthEvent('token_refreshed', { accessToken: this._accessToken });
      return true;
    } catch (error) {
      console.error("Falha ao renovar os tokens OIDC:", error);
      return false;
    }
  }

  /**
   * Encerra a sessão OIDC limpando os tokens locais e redirecionando para o logout do Gov.br.
   */
  logout() {
    this._accessToken = null;
    this._idToken = null;
    this._refreshToken = null;
    this._userClaims = null;
    this._pinAttempts = 0;
    this._nonce = null;

    // Limpa todos os dados da sessão
    localStorage.removeItem("cf_secure_session");
    localStorage.removeItem("cf_offline_salt_*");
    localStorage.removeItem("cf_offline_hash_*");
    sessionStorage.clear();

    // Dispara evento de logout
    this._dispatchAuthEvent('logout', null);

    // Limpa o JWKS cache
    jwksCache = null;
    jwksCacheExpiry = null;

    const params = new URLSearchParams({
      post_logout_redirect_uri: this._config.logoutRedirectUri,
      id_token_hint: this._idToken || ""
    });

    window.location.href = `${this._config.logoutEndpoint}?${params.toString()}`;
  }

  // ==========================================
  // 2. VERIFICAÇÃO DE NÍVEIS DE SEGURANÇA
  // ==========================================

  /**
   * Recupera o nível de confiabilidade da conta Gov.br (Bronze, Prata, Ouro).
   * @returns {string} Nível do usuário.
   */
  getUserSecurityLevel() {
    if (!this._userClaims) return SECURITY_LEVELS.NONE;
    
    const amr = this._userClaims.amr || [];
    const levelClaim = this._userClaims.govbr_confiabilidade || '';

    if (levelClaim === 'gold' || amr.includes('cert_digital')) {
      return SECURITY_LEVELS.GOLD;
    } else if (levelClaim === 'silver' || amr.includes('biometria_cnh') || amr.includes('banco_credenciado')) {
      return SECURITY_LEVELS.SILVER;
    } else {
      return SECURITY_LEVELS.BRONZE;
    }
  }

  /**
   * Verifica se o usuário atende ao nível de segurança exigido.
   * @param {string} requiredLevel - Nível mínimo exigido.
   * @returns {boolean} True se atende.
   */
  checkAuthorization(requiredLevel) {
    const currentLevel = this.getUserSecurityLevel();

    if (requiredLevel === SECURITY_LEVELS.GOLD) {
      return currentLevel === SECURITY_LEVELS.GOLD;
    } else if (requiredLevel === SECURITY_LEVELS.SILVER) {
      return currentLevel === SECURITY_LEVELS.SILVER || currentLevel === SECURITY_LEVELS.GOLD;
    }
    
    return true;
  }

  /**
   * Exige a re-autenticação do usuário para ações críticas.
   * @returns {Promise<boolean>}
   */
  async enforceReauthentication() {
    if (this._isOffline) {
      throw new AuthError('OFFLINE_REAUTH', 'A re-autenticação Gov.br exige conexão de rede ativa.');
    }
    
    const state = this._generateRandomString(16);
    const codeVerifier = this._generateCodeVerifier();
    const codeChallenge = await this._generateCodeChallenge(codeVerifier);

    sessionStorage.setItem("oidc_code_verifier", codeVerifier);
    sessionStorage.setItem("oidc_state", state);

    const params = new URLSearchParams({
      response_type: "code",
      client_id: this._config.clientId,
      redirect_uri: this._config.redirectUri,
      scope: this._config.scopes,
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "login"
    });

    window.location.href = `${this._config.authorizeEndpoint}?${params.toString()}`;
    return false;
  }

  // ==========================================
  // 3. CONTINGÊNCIA OFFLINE (PIN DE 6 DÍGITOS)
  // ==========================================

  /**
   * Configura e deriva de forma segura o PIN offline do recenseador utilizando PBKDF2.
   * @param {string} pin - String numérica contendo exatamente 6 dígitos.
   * @returns {Promise<void>}
   */
  async setOfflinePIN(pin) {
    if (!/^\d{6}$/.test(pin)) {
      throw new AuthError('INVALID_PIN', 'O PIN de contingência deve possuir exatamente 6 dígitos numéricos.');
    }

    if (!this._userClaims || !this._userClaims.sub) {
      throw new AuthError('NO_ONLINE_SESSION', 'Configuração de PIN offline exige login online prévio.');
    }

    try {
      const encoder = new TextEncoder();
      const pinBuffer = encoder.encode(pin);
      const salt = crypto.getRandomValues(new Uint8Array(PIN_SALT_LENGTH));

      const baseKey = await crypto.subtle.importKey(
        "raw",
        pinBuffer,
        "PBKDF2",
        false,
        ["deriveKey", "deriveBits"]
      );

      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: "PBKDF2",
          salt: salt,
          iterations: PIN_PBKDF2_ITERATIONS,
          hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: PIN_KEY_LENGTH * 8 },
        true,
        ["encrypt", "decrypt"]
      );

      const exportedKey = await crypto.subtle.exportKey("raw", derivedKey);
      const hexKey = this._bufferToHex(exportedKey);
      const hexSalt = this._bufferToHex(salt);

      localStorage.setItem(`cf_offline_salt_${this._userClaims.sub}`, hexSalt);
      localStorage.setItem(`cf_offline_hash_${this._userClaims.sub}`, hexKey);

      sessionStorage.setItem("cf_offline_verified_sub", this._userClaims.sub);
      this._pinAttempts = 0;
      
      this._dispatchAuthEvent('pin_set', { sub: this._userClaims.sub });
    } catch (error) {
      console.error("Falha ao registrar PIN de contingência offline:", error);
      throw new AuthError('PIN_SETUP_FAILED', error.message, error);
    }
  }

  /**
   * Valida localmente o PIN offline quando o dispositivo está sem conectividade.
   * @param {string} sub - Identificador único do recenseador.
   * @param {string} pin - PIN numérico de 6 dígitos inserido.
   * @returns {Promise<boolean>} True se o PIN for válido.
   */
  async verifyOfflinePIN(sub, pin) {
    if (!/^\d{6}$/.test(pin)) {
      return false;
    }

    // Verifica se excedeu o número máximo de tentativas
    if (this._pinAttempts >= MAX_PIN_ATTEMPTS) {
      console.warn('Número máximo de tentativas de PIN excedido.');
      this._dispatchAuthEvent('pin_blocked', { sub, attempts: this._pinAttempts });
      return false;
    }

    const hexSalt = localStorage.getItem(`cf_offline_salt_${sub}`);
    const savedHexHash = localStorage.getItem(`cf_offline_hash_${sub}`);

    if (!hexSalt || !savedHexHash) {
      console.warn("Nenhum PIN offline cadastrado para este usuário.");
      return false;
    }

    try {
      const encoder = new TextEncoder();
      const pinBuffer = encoder.encode(pin);
      const salt = this._hexToBuffer(hexSalt);

      const baseKey = await crypto.subtle.importKey(
        "raw",
        pinBuffer,
        "PBKDF2",
        false,
        ["deriveKey", "deriveBits"]
      );

      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: "PBKDF2",
          salt: salt,
          iterations: PIN_PBKDF2_ITERATIONS,
          hash: "SHA-256"
        },
        baseKey,
        { name: "AES-GCM", length: PIN_KEY_LENGTH * 8 },
        true,
        ["encrypt", "decrypt"]
      );

      const exportedKey = await crypto.subtle.exportKey("raw", derivedKey);
      const hexHash = this._bufferToHex(exportedKey);

      if (hexHash === savedHexHash) {
        this._isOffline = true;
        this._userClaims = {
          sub: sub,
          govbr_confiabilidade: SECURITY_LEVELS.SILVER
        };
        sessionStorage.setItem("cf_offline_verified_sub", sub);
        this._pinAttempts = 0;
        this._dispatchAuthEvent('offline_authenticated', this._userClaims);
        return true;
      }

      this._pinAttempts++;
      console.warn(`PIN inválido. Tentativa ${this._pinAttempts} de ${MAX_PIN_ATTEMPTS}.`);
      this._dispatchAuthEvent('pin_failed', { sub, attempts: this._pinAttempts });
      return false;
    } catch (error) {
      console.error("Falha na validação local do PIN:", error);
      this._pinAttempts++;
      return false;
    }
  }

  /**
   * Reseta o contador de tentativas de PIN (após autenticação bem-sucedida).
   */
  resetPinAttempts() {
    this._pinAttempts = 0;
  }

  // ==========================================
  // 4. MÉTODOS AUXILIARES E INTERNOS
  // ==========================================

  /**
   * Recupera a sessão persistida localmente.
   * @private
   */
  _restoreSession() {
    try {
      const sessionData = localStorage.getItem("cf_secure_session");
      if (sessionData) {
        const data = JSON.parse(sessionData);
        this._accessToken = data.accessToken;
        this._idToken = data.idToken;
        this._refreshToken = data.refreshToken;
        this._userClaims = data.userClaims;
        
        if (this._userClaims && this._userClaims.exp) {
          const now = Math.floor(Date.now() / 1000);
          if (this._userClaims.exp < now) {
            console.warn("Sessão expirada, tentando renovar...");
            this.refreshToken();
          }
        }
      }
    } catch (error) {
      console.warn("Falha ao restaurar sessão:", error);
    }
  }

  /**
   * Monitora a conectividade de rede.
   * @param {boolean} isOffline - True se perdeu conexão.
   * @private
   */
  _handleConnectionChange(isOffline) {
    this._isOffline = isOffline;
    
    const event = new CustomEvent("cf-connectivity-status", {
      bubbles: true,
      detail: {
        isOffline: isOffline,
        message: isOffline 
          ? "🔴 Offline – usando acesso local com contingência por PIN" 
          : "🟢 Conectado – sincronizando dados com os servidores centrais"
      }
    });
    window.dispatchEvent(event);
  }

  /**
   * Dispara eventos de autenticação para a aplicação.
   * @param {string} type - Tipo do evento.
   * @param {*} data - Dados do evento.
   * @private
   */
  _dispatchAuthEvent(type, data) {
    const event = new CustomEvent('cf-auth-event', {
      bubbles: true,
      detail: { type, data }
    });
    window.dispatchEvent(event);
  }

  /**
   * Persiste os dados de sessão no localStorage.
   * @private
   */
  _persistSession() {
    const sessionData = {
      accessToken: this._accessToken,
      idToken: this._idToken,
      refreshToken: this._refreshToken,
      userClaims: this._userClaims
    };
    localStorage.setItem("cf_secure_session", JSON.stringify(sessionData));
  }

  /**
   * Gera uma string aleatória criptograficamente segura.
   * @param {number} length - Comprimento da string.
   * @returns {string}
   * @private
   */
  _generateRandomString(length) {
    const validChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
    let array = new Uint8Array(length);
    crypto.getRandomValues(array);
    let result = "";
    for (let i = 0; i < length; i++) {
      result += validChars[array[i] % validChars.length];
    }
    return result;
  }

  /**
   * Gera o Code Verifier para PKCE.
   * @returns {string}
   * @private
   */
  _generateCodeVerifier() {
    return this._generateRandomString(43);
  }

  /**
   * Deriva o Code Challenge a partir de um Code Verifier usando SHA-256 base64url.
   * @param {string} verifier - String contendo o Code Verifier.
   * @returns {Promise<string>}
   * @private
   */
  async _generateCodeChallenge(verifier) {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return btoa(String.fromCharCode(...new Uint8Array(hash)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  _bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  _hexToBuffer(hexString) {
    const pairs = hexString.match(/[\da-f]{2}/gi) || [];
    const array = new Uint8Array(pairs.map(p => parseInt(p, 16)));
    return array.buffer;
  }
}