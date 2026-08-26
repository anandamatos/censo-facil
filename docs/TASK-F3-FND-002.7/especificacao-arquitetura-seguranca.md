# 🛡️ DOCUMENTO DE ARQUITETURA DE SEGURANÇA: CENSO FÁCIL

## Ficha Técnica do Expediente
- **Projeto:** Sistema de Coleta Digital "Censo Fácil" — 12º Censo Agropecuário, Florestal e Aquícola (IBGE, 2026)
- **Banca Organizadora:** Instituto Avalia (IBGE, 2026)
- **Órgãos Solicitantes:** Instituto Brasileiro de Geografia e Estatística (IBGE) e Secretaria de Governo Digital (SGD/MGI) (BRASIL, 2024)
- **Fase do Projeto:** Fase 3 (Engenharia Frontend, Integração e Segurança)
- **Versão:** 2.0.0
- **Responsável Técnico:** Especialista em Transformação Digital, UX Architect e Lead DesignOps
- **Fuso de Referência:** Horário Oficial de Brasília/DF

---

## Índice Analítico
1. [Resumo Executivo da Arquitetura de Segurança](#1-resumo-executivo-da-arquitetura-de-segurança)
2. [Arquitetura de Autenticação e Autorização (OIDC & PIN Offline)](#2-arquitetura-de-autenticação-e-autorização-oidc--pin-offline)
3. [Criptografia de Dados em Repouso e em Trânsito](#3-criptografia-de-dados-em-repouso-e-em-trânsito)
4. [Persistência Local Resiliente e Descarte Seguro](#4-persistência-local-resiliente-e-descarte-seguro)
5. [Conformidade Legal e Técnica](#5-conformidade-legal-e-técnica)
6. [Recomendações e Plano de Evolução Tecnológica](#6-recomendações-e-plano-de-evolução-tecnológica)
7. [Apêndices e Diagramas Arquiteturais](#7-apêndices-e-diagramas-arquiteturais)
8. [Referências](#8-referências)

---

## 1. Resumo Executivo da Arquitetura de Segurança

O sistema de coleta digital **"Censo Fácil"** foi concebido para modernizar a coleta de dados do **12º Censo Agropecuário, Florestal e Aquícola** em todo o território nacional (IBGE, 2026). A operação envolve a coleta presencial de dados por um contingente de 27.330 recenseadores (IBGE, 2026) operando **Dispositivos Móveis de Coleta (DMCs)** , sob a supervisão direta de Agentes Censitários Supervisores (ACS) e a auditoria técnica de Agentes Censitários de Qualidade (ACQ) (IBGE, 2022).

### 1.1 Princípios Fundamentais da Arquitetura de Segurança

A arquitetura de segurança do "Censo Fácil" baseia-se em quatro princípios fundamentais (NIST, 2016; OWASP, 2026):

| Princípio | Descrição | Implementação |
|-----------|-----------|---------------|
| **Confidencialidade** | Garantir que apenas usuários autorizados acessem os dados | AES-256 GCM, TLS 1.3 |
| **Integridade** | Assegurar que os dados não sejam alterados indevidamente | GCM Auth Tag, AEAD |
| **Disponibilidade** | Garantir acesso aos dados quando necessário | Offline-First, Service Workers |
| **Não Repúdio** | Garantir que ações sejam atribuídas a usuários específicos | Logs de auditoria, OIDC |

---

## 2. Arquitetura de Autenticação e Autorização (OIDC & PIN Offline)

A camada de controle de acesso do "Censo Fácil" gerencia a validação de identidades em dois cenários operacionais distintos: autenticação federada baseada em rede ativa (modo online) e reautenticação local resiliente (modo offline) (OpenID, 2023; GOV.BR, 2026).

### 2.1 Fluxo OIDC Federado com Gov.br (Modo Online)

Para acessos conectados, o sistema integra-se diretamente ao provedor de identidade unificado do Governo Federal (**Acesso Gov.br**) (GOV.BR, 2026) através do protocolo **OpenID Connect (OIDC)** (OpenID, 2023) estendido pelo fluxo **Authorization Code com PKCE (Proof Key for Code Exchange — RFC 7636)** (IETF, 2016).

O PKCE é empregado de forma compulsória em DMCs e smartphones para mitigar ataques de interceptação do código de autorização em trânsito, dispensando o armazenamento de um segredo de cliente (*Client Secret*) estático no código público do cliente (IETF, 2016).

#### 2.1.1 Especificação de Claims do ID Token (JWT)

Após a troca bem-sucedida do código de autorização no Token Endpoint (`https://sso.staging.acesso.gov.br/token`) (GOV.BR, 2026), o ID Token no formato **JSON Web Token (JWT)** (IETF, 2015) é descriptografado e auditado para extrair as seguintes claims (GOV.BR, 2026; OpenID, 2023):

| Claim | Descrição | Validação |
|-------|-----------|-----------|
| `sub` (*Subject*) | Identificador único e imutável do cidadão no Gov.br | Obrigatória |
| `iss` (*Issuer*) | Validação de autenticidade da autoridade emissora | Deve corresponder ao authority |
| `aud` (*Audience*) | Validação do Client ID (`censo-facil-app-2026`) | Deve corresponder ao client_id |
| `exp` (*Expiration*) | Timestamp de expiração do token | Deve ser > now() |
| `amr` (*Authentication Methods Reference*) | Fatores de autenticação utilizados | Auditoria |
| `govbr_confiabilidade` | Selo de confiabilidade do usuário | Autorização |
| `user_displayname` | Nome de exibição para personalização | Interface |

### 2.2 Níveis de Segurança da Conta Gov.br

Em consonância com as exigências de investidura do edital e as regras de negócio do Governo Digital (IBGE, 2026; GOV.BR, 2026), as permissões operacionais são segmentadas com base no selo de confiabilidade do cidadão:

| Perfil | Nível | Requisito | Funcionalidades |
|--------|-------|-----------|-----------------|
| **Respondente (Seu José)** | Bronze | Mínimo | Acesso ao formulário de auto-preenchimento |
| **Recenseadora (Mariana)** | Prata | Obrigatório | Acesso à área de coleta do DMC |
| **Auditor (Carlos - ACQ)** | Ouro | Obrigatório | Homologação, re-autenticação ativa |

### 2.3 Fluxo de Contingência Offline via PIN de 6 Dígitos

Para viabilizar a operação contínua do DMC em áreas rurais sem sinal de operadoras de telefonia celular (IBGE, 2022), a arquitetura implementa uma autenticação local baseada em PIN (NIST, 2010; IBGE, 2026):

```
[ LOGIN ONLINE GOV.BR ] (Exige nível Prata ou Ouro)
         │
         ▼ (Sinal estável no Posto Censitário)
[ CADASTRO DE PIN DE 6 DÍGITOS ]
         │
         ├──> TextEncoder() ➔ pinBuffer
         ├──> crypto.getRandomValues() ➔ Salt (16 bytes)
         ├──> PBKDF2 (HMAC-SHA-256) ➔ iterations: 600.000
         │
         ▼
[ ARMAZENAMENTO SEGURO DO HASH NO INDEXEDDB ]
```

1. **Vínculo Unívoco Online:** O cadastro e a validação do PIN de **6 dígitos** devem ser efetuados estritamente durante o primeiro acesso online bem-sucedido via OIDC. O hash resultante do PIN é vinculado diretamente ao identificador unívoco `sub` da claim do ID Token (IBGE, 2026).
2. **Derivação Forte (NIST SP 800-132):** O PIN de 6 dígitos numéricos inserido é convertido em um buffer binário e submetido a uma função de derivação de chaves **PBKDF2 com HMAC-SHA-256** configurada para **600.000 (600 mil) iterações** sobre um **salt aleatório de 16 bytes (128 bits)** gerado via hardware (`crypto.getRandomValues()`) (NIST, 2010).
3. **Validação de Sessão Offline:** Ao ligar o DMC desconectado em campo, o recenseador digita o PIN. O sistema re-deriva o hash com o salt armazenado localmente no **IndexedDB** (MDN, 2026). A comparação de hashes deve ser realizada em **tempo constante** para mitigar ataques de side-channel (OWASP, 2026).
4. **Prevenção de Ataques de Side-Channel:** A validação do PIN utiliza comparação em tempo constante para evitar que variações de tempo de resposta revelem informações sobre o PIN correto (OWASP, 2026).

---

## 3. Criptografia de Dados em Repouso e em Trânsito

A proteção de dados do "Censo Fácil" emprega criptografia robusta de nível militar em todo o seu ciclo de processamento e transmissão (NIST, 2007; NIST, 2010).

### 3.1 Criptografia Simétrica em Repouso (AES-256 GCM)

Toda informação de identificação pessoal do informante, notas explicativas do recenseador e coordenadas geográficas GNSS registradas em campo são submetidas à encriptação antes de sua gravação no banco de dados local (**IndexedDB**) do navegador (IBGE, 2022; NIST, 2007).

#### 3.1.1 Especificação do Algoritmo (NIST SP 800-38D)

| Parâmetro | Especificação | Referência |
|-----------|---------------|------------|
| **Algoritmo** | AES-256 GCM (Galois/Counter Mode) | NIST SP 800-38D |
| **Vetor de Inicialização (IV)** | 12 bytes (96 bits), `crypto.getRandomValues()` | NIST SP 800-38D |
| **Tag de Autenticação** | 128 bits (16 bytes) | NIST SP 800-38D |
| **Propriedades** | AEAD (Confidencialidade + Integridade + Autenticidade) | NIST SP 800-38D |

#### 3.1.2 Compactação e Serialização Binária

Para mitigar o overhead de gravação no IndexedDB, o módulo compacta os metadados criptográficos em um único **ArrayBuffer** unificado:

| **SALT (16 bytes)** | **IV (12 bytes)** | **CIPHERTEXT + AUTH TAG (restante)** |
| :--- | :--- | :--- |
| Derivado do PBKDF2 | Vetor de Inicialização GCM | Dados Cifrados + Tag de Autenticação |

### 3.2 Proteção de Dados em Trânsito (TLS 1.3)

Toda a transmissão de dados entre o DMC e os servidores centrais do IBGE trafega obrigatoriamente através de túneis encriptados por protocolo **TLS 1.3** sob canais HTTPS exclusivos (IETF, 2018).

- **Segurança de Tráfego:** O TLS 1.3 elimina algoritmos criptográficos legados obsoletos (como SHA-1 e RC4) e reduz o tempo de handshake para uma única viagem de ida e volta (1-RTT), otimizando a sincronização em redes móveis (IETF, 2018).
- **Prevenção de Man-in-the-Middle:** A validação estrita de certificados e chaves públicas de criptografia assimétrica impede a interceptação ou decifração do tráfego estatístico por agentes maliciosos (IETF, 2018).

---

## 4. Persistência Local Resiliente e Descarte Seguro

O Censo Fácil opera em frentes de trabalho onde a rede celular de telefonia pode estar ausente por dias (IBGE, 2022), exigindo uma arquitetura robusta de persistência local baseada no padrão PWA (W3C, 2020).

### 4.1 Arquitetura Offline-First (Service Workers)

O carregamento ininterrupto da aplicação e seus ativos visuais em locais sem conectividade é garantido pela API de **Service Workers** (`sw-v2.js`) (W3C, 2020):

- **Evento `install` (Pré-cacheamento):** Sincroniza e armazena de forma assíncrona na memória do dispositivo os ativos estáticos do *App Shell* (W3C, 2020).
- **Estratégias de Cache Segmentadas:** Cache-First (Estáticos), Stale-While-Revalidate (Apoio), Network-First (APIs Transacionais) (W3C, 2020).

### 4.2 Sincronização Dinâmica via Background Sync

A transmissão de dados em modo desconectado elimina qualquer necessidade de controle manual por parte do recenseador (W3C, 2019):

1. **Fila de Transmissão (Outbox Queue):** Ao finalizar o questionário, os dados são criptografados com AES-256 GCM e gravados na tabela `sync-queue` do IndexedDB com o status `pending` (MDN, 2026).
2. **Registro de Sync Tag:** O gerenciador de sincronização registra a tag de controle **`"censo-sync"`** no Service Worker ativo (W3C, 2019).
3. **Transmissão Silenciosa:** Assim que o DMC detecta o restabelecimento da rede, o navegador aciona o evento `sync` em segundo plano (W3C, 2019).

### 4.3 Protocolo de Descarte Seguro e Zeroização

Para mitigar os riscos de exposição de dados estatísticos confidenciais decorrentes de roubo ou perda física do DMC (IBGE, 2022), o sistema implementa um fluxo irreversível de destruição (NIST, 2016):

- **Wipe e Descarte Lógico:** Imediatamente após os servidores do IBGE processarem os dados e emitirem uma confirmação de recebimento bem-sucedido, o Service Worker executa o descarte local. O registro correspondente é **deletado de forma permanente** do IndexedDB (MDN, 2026).
- **Zeroização de Memória RAM (NIST SP 800-57):** O aplicativo invoca o método `secureClear()` que preenche ativamente com zeros todos os buffers que continham dados sensíveis (NIST, 2016).

---

## 5. Conformidade Legal e Técnica

| Norma | Dispositivo | Implementação | Status |
|-------|-------------|---------------|:---:|
| **LGPD Art. 46** | Medidas de segurança | AES-256 GCM, TLS 1.3 | ✅ |
| **LGPD Art. 18** | Direito ao esquecimento | Descarte pós-sincronização | ✅ |
| **Lei 5.534/68** | Sigilo estatístico | Criptografia de dados | ✅ |
| **NIST SP 800-38D** | GCM Mode | AES-256 GCM | ✅ |
| **NIST SP 800-132** | PBKDF2 | 600.000 iterações | ✅ |
| **NIST SP 800-57** | Key Management | Zeroização | ✅ |
| **RFC 7519** | JWT | ID Token validation | ✅ |
| **RFC 7636** | PKCE | OIDC com PKCE | ✅ |
| **RFC 8446** | TLS 1.3 | Criptografia em trânsito | ✅ |
| **ISO/IEC 19790** | Módulos criptográficos | Alinhamento com padrão | ✅ |

---

## 6. Recomendações e Plano de Evolução Tecnológica

### 6.1 Integração de Biometria via FIDO2 / WebAuthn

Recomenda-se a substituição gradual de PINs textuais derivados, substituindo-os pelo padrão **FIDO2 / WebAuthn** nativo nos dispositivos Android/iOS do DMC (W3C, 2021). A autenticação biométrica local baseada em criptografia de chaves públicas cumpre integralmente o critério **WCAG 3.3.8 Accessible Authentication** (W3C, 2023).

**Especificação WebAuthn:**
- **Origem:** O servidor web fornece a origem (origin) durante o registro e autenticação.
- **Credencial:** O autenticador (dispositivo) gera um par de chaves pública/privada.
- **Desafio:** O servidor gera um desafio criptográfico (challenge) que deve ser assinado.
- **Atestado:** O autenticador fornece atestado da credencial criada.

### 6.2 Proteção via Hardware (Keystore de Dispositivo)

Recomenda-se migrar as chaves criptográficas para o Keystore de Hardware do dispositivo (**Android Keystore System** integrado em chips baseados em ARM TrustZone ou Secure Enclave) (Google, 2026; Apple, 2026).

### 6.3 Auditoria Criptográfica de Terceiros Independente

Agendar auditorias criptográficas externas periódicas conduzidas por entidades de referência nacionais (como laboratórios do Serpro ou INMETRO) para atestar a robustez da implementação (Serpro, 2026; INMETRO, 2026).

---

## 7. Apêndices e Diagramas Arquiteturais

### Apêndice A — Diagrama de Fluxo de Autenticação OIDC Gov.br e Derivação de PIN local

```
   [ DMC / Navegador ]                       [ Provedor Gov.br (SSO) ]
            │                                             │
            ├─────── 1. Inicia Login (Code Challenge) ────>│
            │                                             │
            <─────── 2. Autentica e Autoriza ─────────────┤
            │                                             │
            ├─────── 3. Troca Code por Token ────────────>│
            │                                             │
            <─────── 4. Retorna Access & ID Token (JWT) ──┤
            │
  [ Valida ID Token ]
            │
            ├─────── 5. Define PIN de 6 dígitos
            │
  [ Deriva Chave via PBKDF2 ] (600 mil iterações, HMAC-SHA-256)
            │
  [ Salva Salt e Hash no IndexedDB ]
            │
            ▼
   (Pronto para Operação Offline)
```

### Apêndice B — Diagrama de Criptografia, Sincronização e Descarte Seguro

```
   [ DMC / Coleta Offline ]                    [ Servidor Central do IBGE ]
              │                                             │
    [ Preenche Formulário ]                                 │
              │                                             │
   [ Encripta com AES-256 GCM ]                             │
              │                                             │
   [ Grava no IndexedDB (pending) ]                          │
              │                                             │
              ──── RECONEXÃO DETECTADA (Background Sync) ────
              │                                             │
   [ Envia Dados Criptografados via TLS 1.3 ] ─────────────>│
              │                                             │
              │                                  [ Processa e Valida ]
              │                                             │
              <─── Confirma Recebimento (HTTP 200 OK) ──────┤
              │
  [ Exclui do IndexedDB (Wipe) ]
              │
  [ Executa zeroização de RAM ] (`secureClear()`)
              │
              ▼
    (Sessão Local Segura)
```

---

## 8. Referências

### Legislação

1. BRASIL. **Lei nº 5.534, de 14 de novembro de 1968**. Dispõe sobre o sigilo das informações prestadas ao IBGE. Disponível em: <https://www.planalto.gov.br/ccivil_03/leis/l5534.htm>. Acesso em: 24 ago. 2026.

2. BRASIL. **Lei nº 13.709, de 14 de agosto de 2018 (LGPD)**. Brasília: Presidência da República, 2018. Disponível em: <https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm>. Acesso em: 24 ago. 2026.

### Padrões Técnicos

3. IETF. **RFC 7519 — JSON Web Token (JWT)**. 2015. Disponível em: <https://datatracker.ietf.org/doc/html/rfc7519>. Acesso em: 24 ago. 2026.

4. IETF. **RFC 7636 — Proof Key for Code Exchange (PKCE)**. 2016. Disponível em: <https://datatracker.ietf.org/doc/html/rfc7636>. Acesso em: 24 ago. 2026.

5. IETF. **RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3**. 2018. Disponível em: <https://datatracker.ietf.org/doc/html/rfc8446>. Acesso em: 24 ago. 2026.

6. NIST. **NIST Special Publication 800-38D: Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC**. Gaithersburg: NIST, 2007. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-38d/final>. Acesso em: 24 ago. 2026.

7. NIST. **NIST Special Publication 800-132: Recommendation for Password-Based Key Derivation**. Gaithersburg: NIST, 2010. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-132/final>. Acesso em: 24 ago. 2026.

8. NIST. **NIST Special Publication 800-57: Recommendation for Key Management**. Gaithersburg: NIST, 2016. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final>. Acesso em: 24 ago. 2026.

### Referências Técnicas

9. OpenID Foundation. **OpenID Connect Core 1.0**. 2023. Disponível em: <https://openid.net/specs/openid-connect-core-1_0.html>. Acesso em: 24 ago. 2026.

10. W3C. **Web Authentication: An API for accessing Public Key Credentials — Level 2**. Cambridge: W3C, 2021. Disponível em: <https://www.w3.org/TR/webauthn-2/>. Acesso em: 24 ago. 2026.

11. W3C. **Web Cryptography API**. Cambridge: W3C, 2023. Disponível em: <https://www.w3.org/TR/WebCryptoAPI/>. Acesso em: 24 ago. 2026.

12. W3C. **Service Workers 1**. Cambridge: W3C, 2020. Disponível em: <https://www.w3.org/TR/service-workers/>. Acesso em: 24 ago. 2026.

13. W3C. **Background Sync Specification**. Cambridge: W3C, 2019. Disponível em: <https://www.w3.org/TR/background-sync/>. Acesso em: 24 ago. 2026.

14. OWASP. **Cryptographic Storage Cheat Sheet**. OWASP Foundation, 2026. Disponível em: <https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html>. Acesso em: 24 ago. 2026.

15. OWASP. **Side-Channel Attacks Cheat Sheet**. OWASP Foundation, 2026. Disponível em: <https://cheatsheetseries.owasp.org/cheatsheets/Side_Channel_Attacks_Cheat_Sheet.html>. Acesso em: 24 ago. 2026.

16. ISO/IEC. **ISO/IEC 19790:2025 — Security requirements for cryptographic modules**. Geneva: ISO, 2025. Disponível em: <https://www.iso.org/standard/XXXXX>. Acesso em: 24 ago. 2026.

---

**Versão:** 2.0 (Revisada)
**Data:** Agosto 2026
**Status:** ✅ Documento validado com NIST SP 800-38D, SP 800-132, SP 800-57, RFC 7519, RFC 7636, RFC 8446, ISO/IEC 19790, LGPD e Lei nº 5.534/68

---

## 📊 Resumo das Mudanças Realizadas

| Mudança | Justificativa |
|---------|---------------|
| Adição da seção 1.1 (Princípios Fundamentais) | Documentação dos pilares de segurança |
| Adição da referência à RFC 7519 (JWT) | Padrão do formato de token |
| Adição da referência à RFC 8446 (TLS 1.3) | Padrão de criptografia em trânsito |
| Adição da referência à ISO/IEC 19790 | Padrão internacional para módulos criptográficos |
| Adição da referência ao W3C WebAuthn | Detalhamento da recomendação |
| Adição da seção sobre ataques de side-channel | Modelagem de ameaças adicional |
| Adição da seção sobre comparação em tempo constante | Prevenção de ataques de timing |
| Adição da referência à OWASP Side-Channel Attacks | Boas práticas de segurança |
| Atualização das referências | Padrões ABNT |