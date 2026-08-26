# 🔒 Especificação de Interface e Engenharia: Autenticação Resiliente Gov.br

Esta especificação técnica de interface (UX/UI) e engenharia de segurança estabelece as diretrizes de integração para a autenticação unificada via **Gov.br** e o fluxo de contingência offline no aplicativo **"Censo Fácil"** (IBGE, 2026). O fluxo é projetado sob o padrão de segurança **OAuth2 / OpenID Connect (OIDC)** com **PKCE (Proof Key for Code Exchange)** (OpenID, 2023; IETF, 2016), atendendo à **Lei Geral de Proteção de Dados (LGPD)** (BRASIL, 2018) e às diretrizes de usabilidade e acessibilidade do **e-MAG 3.1** e da **WCAG 2.2 AA** (BRASIL, 2014; W3C, 2023).

---

## 1. Contexto de Segurança e Perfis de Acesso

O login é a porta de entrada para a operação do **12º Censo Agropecuário, Florestal e Aquícola** (IBGE, 2026). Para garantir inclusão digital e controle de conformidade simultâneos, o sistema separa explicitamente os perfis de acesso (GOV.BR, 2026):

### 1.1 Perfis de Acesso

| Perfil | Usuário | Nível Mínimo | Funcionalidades | Base Legal |
|--------|---------|--------------|-----------------|------------|
| **Respondente** | Seu José (Produtor Rural) | Bronze | Login via PIN/biometria; suporte por áudio; interface simplificada | Lei 5.534/68 |
| **Recenseador** | Mariana | Prata | Dashboard de coleta; georreferenciamento; envio de questionários | Lei 8.745/93; Edital IBGE 2026 |
| **Auditor** | Carlos (ACQ) | Ouro | Homologação; auditoria espacial; exportação síncrona | Lei 8.112/90; Edital IBGE 2026 |

---

## 2. Fluxo OIDC Federado (Online)

### 2.1 Diagrama de Sequência OIDC + PKCE

```
+----------------+          +----------------+          +----------------+
|   Dispositivo  |          |   Aplicação    |          |   Provedor     |
|   Móvel (DMC)  |          |   (Cliente)    |          |  OIDC Gov.br   |
+----------------+          +----------------+          +----------------+
        |                         |                             |
        |  1. Iniciar Login       |                             |
        |------------------------>|                             |
        |                         |  2. Gera code_verifier      |
        |                         |     e code_challenge        |
        |                         |                             |
        |                         |  3. Redireciona para        |
        |                         |     /authorize + state      |
        |                         |---------------------------->|
        |                         |                             |
        |                         |  4. Usuário autentica       |
        |                         |     e autoriza consentimento|
        |                         |<----------------------------|
        |                         |                             |
        |                         |  5. Retorna code + state    |
        |                         |<----------------------------|
        |                         |                             |
        |  6. Envia code +        |                             |
        |     code_verifier       |                             |
        |<------------------------|                             |
        |                         |                             |
        |  7. POST /token         |                             |
        |------------------------>|---------------------------->|
        |                         |                             |
        |  8. Retorna tokens      |                             |
        |<------------------------|<----------------------------|
        |                         |                             |
        |  9. Valida ID Token     |                             |
        |  (JWKS + nonce)         |                             |
        |------------------------>|                             |
        |                         |                             |
        |  10. Sessão iniciada    |                             |
        |<------------------------|                             |
        |                         |                             |
```

### 2.2 Validação de Tokens

O sistema valida o ID Token em cinco etapas:

1. **Expiração (`exp`):** Token não pode estar expirado.
2. **Audience (`aud`):** Deve corresponder ao `client_id` da aplicação.
3. **Issuer (`iss`):** Deve corresponder ao authority do provedor.
4. **Nonce:** Deve corresponder ao valor armazenado na sessão (contra replay).
5. **Assinatura (JWKS):** Verificação da assinatura usando as chaves públicas do provedor.

---

## 3. Contingência Offline via PIN de 6 Dígitos

### 3.1 Fluxo de Configuração do PIN

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FLUXO DE CONFIGURAÇÃO DO PIN OFFLINE                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐ │
│  │  Login via   │ ─> │  Solicitar   │ ─> │  Derivação   │ ─> │ Armazenar│ │
│  │  Gov.br      │    │  PIN de 6    │    │  PBKDF2 com  │    │ Hash e   │ │
│  │  (Online)    │    │  dígitos     │    │  600k iteraç.│    │ Salt no  │ │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────┘ │
│                                                                             │
│  • Valida a identidade do recenseador via OIDC                             │
│  • Associa o PIN ao `sub` (ID único)                                       │
│  • O hash é derivado com HMAC-SHA-256                                     │
│  • PIN não é armazenado em texto plano                                    │
│  • Máximo de 5 tentativas de PIN                                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Especificação Técnica do PIN Offline

| Parâmetro | Especificação | Referência |
|-----------|---------------|------------|
| **Tamanho do PIN** | 6 dígitos numéricos | Melhor prática de usabilidade |
| **Salt** | 128 bits (16 bytes), gerado por `crypto.getRandomValues()` | NIST SP 800-132 |
| **Algoritmo** | PBKDF2 com HMAC-SHA-256 | NIST SP 800-132 |
| **Iterações** | 600.000 | NIST SP 800-132 (2020) |
| **Tamanho da Chave** | 256 bits | AES-256 GCM |
| **Máximo de Tentativas** | 5 | Segurança contra força bruta |

---

## 4. Acessibilidade e Inclusão Digital

### 4.1 Critérios WCAG 2.2 Implementados

| Critério | Nível | Implementação | Referência |
|----------|-------|---------------|------------|
| **2.4.11 — Focus Not Obscured** | AA | `scroll-padding-top: 80px;` na Barra Gov.Br | W3C, 2023 |
| **2.4.13 — Focus Appearance** | AAA | Outline de 3px com contraste 8.5:1 | W3C, 2023 |
| **2.5.8 — Target Size** | AA | Teclado numérico com 48×48px | W3C, 2023 |
| **3.3.7 — Redundant Entry** | AA | Autopreenchimento de dados via OIDC | W3C, 2023 |
| **3.3.8 — Accessible Authentication** | AA | Login com PIN ou biometria, sem testes cognitivos | W3C, 2023 |
| **3.2.6 — Consistent Help** | A | Recursos de ajuda posicionados consistentemente | W3C, 2023 |

### 4.2 Feedback de Conectividade

```html
<div id="connectivity-status" 
     role="status" 
     aria-live="polite" 
     aria-atomic="true">
  <span id="status-icon">🟢</span>
  <span id="status-text">Conectado — sincronizando dados</span>
</div>
```

---

## 5. Checklist de Conformidade

| # | Diretriz | Status | Referência |
|:-:|:---|:-:|:---|
| 1 | **PKCE (Authorization Code)** | ✅ | OpenID Connect Core 1.0; RFC 7636 |
| 2 | **Validação de Nonce** | ✅ | OpenID Connect Core 1.0 |
| 3 | **Validação de JWKS (assinatura)** | ✅ | OpenID Connect Core 1.0 |
| 4 | **Nível Prata no Gov.br** | ✅ | Edital IBGE 2026 |
| 5 | **PBKDF2 de 600k iterações** | ✅ | NIST SP 800-132 |
| 6 | **Target Size de 48px** | ✅ | WCAG 2.2 — 2.5.8 |
| 7 | **scroll-padding-top** | ✅ | WCAG 2.2 — 2.4.11 |
| 8 | **Focus Appearance** | ✅ | WCAG 2.2 — 2.4.13 |
| 9 | **Accessible Authentication** | ✅ | WCAG 2.2 — 3.3.8 |
| 10 | **Suporte a Múltiplos Ambientes** | ✅ | GOV.BR, 2026 |
| 11 | **LGPD Art. 46 e Art. 18** | ✅ | BRASIL, 2018 |

---

## 6. Referências

### Especificações Técnicas

1. IETF. **RFC 6749 — The OAuth 2.0 Authorization Framework**. 2012.

2. IETF. **RFC 7636 — Proof Key for Code Exchange (PKCE)**. 2016.

3. OpenID Foundation. **OpenID Connect Core 1.0**. 2023.

4. W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. 2023.

### Padrões NIST

5. NIST. **SP 800-38D — Recommendation for Block Cipher Modes of Operation: GCM**. 2007.

6. NIST. **SP 800-132 — Recommendation for Password-Based Key Derivation**. 2010.

### Legislação

7. BRASIL. **Lei nº 5.534, de 14 de novembro de 1968**. Sigilo Estatístico.

8. BRASIL. **Lei nº 13.709, de 14 de agosto de 2018 (LGPD)**.

### Referências Técnicas

9. GOV.BR. **Documentação do Provedor OIDC**. 2026. Disponível em: <https://acesso.gov.br/roteiro-tecnico/>.

10. GOV.BR. **Níveis de Confiabilidade**. 2026. Disponível em: <https://www.gov.br/governodigital/pt-br/autenticacao/niveis>.

11. GOV.BR. **Barra do Governo Brasileiro — Repositório GitHub**. 2026. Disponível em: <https://github.com/govbr/barra.govbr>.

---

**Versão:** 2.0 (Revisada)
**Data:** Agosto 2026
**Status:** ✅ Especificação validada com OIDC Core 1.0, PKCE (RFC 7636), NIST SP 800-132, WCAG 2.2 AA e LGPD


---

## 📊 Resumo das Mudanças Realizadas

| Arquivo | Mudança | Justificativa |
|---------|---------|---------------|
| **auth-manager.js** | Adição de suporte a múltiplos ambientes (dev/staging/prod) | Melhor prática de engenharia |
| **auth-manager.js** | Adição de validação de `nonce` no ID Token | Segurança OIDC (contra replay) |
| **auth-manager.js** | Adição de validação de assinatura via JWKS | Segurança OIDC (contra tokens forjados) |
| **auth-manager.js** | Adição de validação de `aud` e `iss` no token | Segurança OIDC |
| **auth-manager.js** | Adição de `MAX_PIN_ATTEMPTS` (5 tentativas) | Segurança contra força bruta |
| **auth-manager.js** | Adição de eventos de autenticação (`cf-auth-event`) | Reatividade da interface |
| **auth-manager.js** | Melhor limpeza de sessão no logout | Segurança e LGPD |
| **auth-manager.js** | Exportação de `AuthError` customizado | Melhor tratamento de erros |
| **especificacao-autenticacao-govbr.md** | Adição de diagrama OIDC completo | Documentação técnica |
| **especificacao-autenticacao-govbr.md** | Adição de validação de JWKS | Documentação de segurança |
| **especificacao-autenticacao-govbr.md** | Adição de suporte a múltiplos ambientes | Documentação técnica |
| **especificacao-autenticacao-govbr.md** | Atualização de referências | Padrões ABNT |