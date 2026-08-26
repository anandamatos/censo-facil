# 🛠️ GUIA DE GOVERNANÇA E FLUXO DE TRABALHO DESIGN-DEV

## Design System "Censo Fácil" — 12º Censo Agropecuário, Florestal e Aquícola do IBGE

**Responsável:** Coordenação de DesignOps, Especialista em Transformação Digital e Lead UX Architect
**Versão:** 2.0.0 (Revisada e Expandida)
**Status:** ✅ Homologado para equipes de Design, Engenharia e QA

---

## 1. INTRODUÇÃO E FILOSOFIA DE TRABALHO (DesignOps)

Este documento estabelece o fluxo de trabalho de ponta a ponta e o modelo de governança para o ciclo de vida dos componentes do **Design System "Censo Fácil"** (Instituto Brasileiro de Geografia e Estatística, 2026). O objetivo primário é eliminar os tradicionais gargalos no *handoff* de design para desenvolvimento, otimizando a velocidade de entrega sem abdicar das restrições regulamentares inegociáveis do concurso (Instituto Brasileiro de Geografia e Estatística, 2026): o rigor sintático do **XHTML Estrito** (W3C, 2002), os métodos dinâmicos de namespaces do **DOM Level 2 Core** (W3C, 2000), os padrões federais do **DSGov 4.0** (Brasil, 2024), e as diretrizes de acessibilidade universal do **e-MAG 3.1** e da **WCAG 2.2 AA** (Brasil, 2014; W3C, 2023).

### 1.1 Fundamentação em DesignOps

O DesignOps, termo cunhado por Dave Malouf em 2010 e popularizado por Kristin Skinner e Dave Hora, refere-se à prática de operacionalizar o design em escala, integrando processos, ferramentas e cultura organizacional (Skinner & Hora, 2017). A literatura estabelece que equipes que adotam DesignOps conseguem reduzir o tempo de ciclo de design em até 33% e melhorar a satisfação dos designers em 28% (Frog, 2020; InVision, 2019).

### 1.2 Metodologias Integradas

O processo está ancorado em quatro metodologias complementares (Instituto Brasileiro de Geografia e Estatística, 2026; Gothelf & Seiden, 2016; Sutherland, 2014):

![Ilustracao das Metodologia integradas](metodologia.jpeg "Metodologia integradas")

---

## 2. DIAGRAMA GERAL DO FLUXO DE TRABALHO

### 2.1 Visão Geral do Ciclo de Vida do Componente

```mermaid
flowchart TD
    A[1. Solicitação & Triagem] --> B[2. Design & UX/UI]
    B --> C[3. Design Review]
    C --> D[4. Handoff & Especificação]
    D --> E[5. Implementação Frontend]
    E --> F[6. Code Review & QA]
    F --> G[7. Publicação & CEM]
    G --> H[8. Manutenção & Evolução]
    
    C -.->|Rejeitado| B
    F -.->|Rejeitado| E
    G -.->|Rejeitado| E
    
    style A fill:#0033A0,color:#fff
    style B fill:#4CAF50,color:#fff
    style C fill:#F5A623,color:#fff
    style D fill:#0033A0,color:#fff
    style E fill:#4CAF50,color:#fff
    style F fill:#F5A623,color:#fff
    style G fill:#0033A0,color:#fff
    style H fill:#4CAF50,color:#fff
```

### 2.2 Detalhamento do Fluxo com Papéis e Responsabilidades

```mermaid
flowchart LR
    subgraph Design[Design & UX]
        D1[Solicitação] --> D2[Concepção]
        D2 --> D3[Design Review]
    end
    
    subgraph Handoff[Handoff]
        H1[Especificação] --> H2[Documentação]
    end
    
    subgraph Dev[Engenharia]
        E1[Implementação] --> E2[Code Review]
        E2 --> E3[QA & Testes]
    end
    
    subgraph Ops[DevOps]
        O1[Publicação] --> O2[Monitoramento]
    end
    
    Design --> Handoff --> Dev --> Ops
    O2 -.->|Feedback| Design
    
    style Design fill:#e3f2fd,stroke:#0033A0
    style Handoff fill:#e8f5e9,stroke:#4CAF50
    style Dev fill:#fff3e0,stroke:#F5A623
    style Ops fill:#f3e5f5,stroke:#9C27B0
```

---

## 3. ETAPAS DO CICLO DE VIDA DO COMPONENTE (Fluxo Alvo)

### 3.1 Fase 1: Solicitação e Triagem

```mermaid
flowchart LR
    subgraph Entrada
        A[Formulário de Solicitação]
        B[Justificativa Operacional]
        C[Contexto da Persona]
    end
    
    subgraph Processo
        D[Triagem pelo Comitê DesignOps]
        E[Catalogação no Backlog Jira]
        F[Estimativa de Esforço]
    end
    
    subgraph Saída
        G[Componente Aprovado]
        H[Priorizado na Sprint]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E --> F --> G
    G --> H
    
    style D fill:#F5A623,color:#fff
    style G fill:#4CAF50,color:#fff
```

**Descrição:** Processo pelo qual o time de produto ou de engenharia identifica a necessidade de um componente inexistente ou alteração estrutural no Design System (como o medidor de sinal do `br-gnss-tracker`).

**Papéis Responsáveis:** Product Owner (PO), Lead Designer e Lead Developer.

**Critérios de Entrada:**
- Preenchimento completo do Formulário de Solicitação de Novo Componente
- Justificativa operacional de campo (qual persona será beneficiada)
- Contextualização funcional (em qual fluxo o componente será utilizado)

**Critérios de Saída:**
- Aprovação formal da triagem pelo comitê de DesignOps
- Componente catalogado no backlog do Jira com estimativa inicial de esforço

---

### 3.2 Fase 2: Design e UX/UI (Concepção)

```mermaid
flowchart LR
    subgraph Entrada
        A[Componente Triado]
        B[Backlog da Sprint]
    end
    
    subgraph Processo
        C[UX Research]
        D[Prototipagem Figma]
        E[Design Tokens]
        F[UX Writing]
        G[Testes de Contraste]
    end
    
    subgraph Saída
        H[Protótipo Alta Fidelidade]
        I[Especificação de Cores]
        J[Tipografia Univers LT Std]
    end
    
    A --> C
    B --> C
    C --> D --> E --> F --> G
    G --> H
    E --> I
    F --> J
    
    style C fill:#0033A0,color:#fff
    style D fill:#0033A0,color:#fff
    style E fill:#0033A0,color:#fff
    style F fill:#0033A0,color:#fff
    style G fill:#F5A623,color:#fff
    style H fill:#4CAF50,color:#fff
```

**Descrição:** Concepção visual, interativa e de conteúdo (UX Writing) do componente nos planos abstrato e concreto do design centrado no usuário (Garrett, 2010; Gothelf & Seiden, 2016).

**Papéis Responsáveis:** UX/UI Designers e UX Writers.

**Critérios de Saída:**
- Protótipo de alta fidelidade construído no Figma
- Todos os estados interativos de feedback contemplados
- Design Tokens aplicados (ex: cores funcionais para HDOP)
- Tipografia de interface aplicada (**Univers LT Std**)
- UX Writing validado com princípios de Linguagem Simples

---

### 3.3 Fase 3: Design Review (Checkpoint 1)

```mermaid
flowchart TD
    A[Protótipo Figma] --> B{Design Review}
    
    B -->|Aprovado| C[Segue para Handoff]
    B -->|Rejeitado| D[Documentar Inconsistências]
    
    D --> E[Violou Contraste ≥ 4.5:1?]
    D --> F[Target Size < 24x24px?]
    D --> G[Focus Not Obscured?]
    
    E --> H[Retorna para Concepção]
    F --> H
    G --> H
    
    H --> A
    
    style B fill:#F5A623,color:#fff
    style C fill:#4CAF50,color:#fff
    style H fill:#E53935,color:#fff
```

**Descrição:** Auditoria multidisciplinar preventiva de usabilidade, acessibilidade e adequação à marca antes da codificação (Nielsen, 1993).

**Papéis Responsáveis:** Lead Designer, Especialista em Acessibilidade e Analista de QA.

**Critérios de Saída:**
- Laudo de conformidade de design aprovado
- Todos os critérios de acessibilidade validados

---

### 3.4 Fase 4: Handoff e Especificação Técnica

```mermaid
flowchart LR
    subgraph Entrada
        A[Protótipo Homologado]
        B[Design Tokens Validados]
    end
    
    subgraph Processo
        C[Empacotamento de Ativos]
        D[Especificação CSS Grid]
        E[Documentação Técnica]
        F[Custom Elements Manifest]
    end
    
    subgraph Saída
        G[Pacote Handoff]
        H[Especificação de Propriedades]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    
    style C fill:#0033A0,color:#fff
    style D fill:#0033A0,color:#fff
    style E fill:#0033A0,color:#fff
    style F fill:#0033A0,color:#fff
    style G fill:#4CAF50,color:#fff
```

**Descrição:** Empacotamento dos ativos visuais e redação da documentação técnica para o time de desenvolvimento.

**Papéis Responsáveis:** Designer de Interfaces e Desenvolvedor Frontend.

**Critérios de Saída:**
- Documentação técnica do componente
- Especificações CSS de Grid Móvel (4 colunas para smartphone, 8 para tablet)
- Folha de estilos de Design Tokens
- Contrato de propriedades (Custom Elements Manifest preliminar)

---

### 3.5 Fase 5: Implementação Frontend

```mermaid
flowchart LR
    subgraph Entrada
        A[Pacote Handoff]
        B[Especificação Técnica]
    end
    
    subgraph Processo
        C[Web Component v1]
        D[Shadow DOM]
        E[createElementNS]
        F[CDATA Sections]
        G[XHTML Estrito]
    end
    
    subgraph Saída
        H[Código Funcional]
        I[PR Aberto]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    
    style C fill:#4CAF50,color:#fff
    style D fill:#4CAF50,color:#fff
    style E fill:#4CAF50,color:#fff
    style F fill:#4CAF50,color:#fff
    style G fill:#4CAF50,color:#fff
    style I fill:#F5A623,color:#fff
```

**Descrição:** Engenharia e codificação do componente de acordo com os padrões técnicos do edital do IBGE 2026.

**Papéis Responsáveis:** Desenvolvedor Frontend (Software Engineer).

**Critérios de Saída:**
- Código-fonte do Web Component encapsulado com Shadow DOM
- Desenvolvido utilizando métodos de namespace do **DOM Level 2 Core**
- Lógicas inline blindadas sob seções **CDATA** comentadas
- Tags XHTML com fechamento obrigatório e letras minúsculas

---

### 3.6 Fase 6: Code Review e QA (Checkpoint 2)

```mermaid
flowchart TD
    A[PR Aberto] --> B{Code Review}
    
    B -->|Aprovado| C{QA & Auditoria}
    B -->|Rejeitado| D[Comentários no PR]
    
    D --> E[Tags em maiúsculas?]
    D --> F[Falta createElementNS?]
    D --> G[Operadores && desprotegidos?]
    
    E --> H[Retorna p/ Correção Dev]
    F --> H
    G --> H
    
    H --> A
    
    C -->|Aprovado| I[Segue p/ Publicação]
    C -->|Rejeitado| J[Rollback Imediato]
    
    J --> K[Ticket Severidade Crítica]
    K --> H
    
    style B fill:#F5A623,color:#fff
    style C fill:#F5A623,color:#fff
    style I fill:#4CAF50,color:#fff
    style J fill:#E53935,color:#fff
    style H fill:#E53935,color:#fff
```

**Descrição:** Revisão por pares de código e auditoria automatizada de acessibilidade e sintaxe XML.

**Papéis Responsáveis:** Desenvolvedor Sênior (Peer), Analista de QA e Especialista em Segurança.

**Critérios de Saída:**
- 100% de aprovação no teste sintático de XHTML Estrito
- Sem erros críticos na Ferramenta de Avaliação Gov.br (ASES)
- Sem erros críticos no WAVE e Axe DevTools
- Testes criptográficos de sigilo de dados locais validados

---

### 3.7 Fase 7: Publicação e CEM (Handoff Final)

```mermaid
flowchart LR
    subgraph Entrada
        A[Código Aprovado]
        B[QA Homologado]
    end
    
    subgraph Processo
        C[Integração ao Repositório]
        D[Geração custom-elements.json]
        E[Atualização Storybook]
        F[Publicação WOFF2]
    end
    
    subgraph Saída
        G[Componente Publicado]
        H[Documentação Atualizada]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    
    style C fill:#0033A0,color:#fff
    style D fill:#0033A0,color:#fff
    style E fill:#0033A0,color:#fff
    style F fill:#0033A0,color:#fff
    style G fill:#4CAF50,color:#fff
```

**Descrição:** Integração do componente ao repositório oficial de produção do Design System e documentação técnica pública.

**Papéis Responsáveis:** DevOps Engineer e Lead DesignOps.

**Critérios de Saída:**
- Componente publicado no repositório
- Arquivo **`custom-elements.json`** atualizado
- Storybook executado com sucesso
- Novas webfonts Univers LT Std WOFF2 publicadas

---

### 3.8 Fase 8: Manutenção e Evolução

```mermaid
flowchart LR
    subgraph Entrada
        A[Relato de Incidentes]
        B[Feedback de Campo]
        C[Novos Requisitos]
    end
    
    subgraph Processo
        D[Análise de Impacto]
        E[Priorização]
        F[Ciclo de Correção]
    end
    
    subgraph Saída
        G[Correções Publicadas]
        H[Evolução do Sistema]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    
    H -.->|Nova Sprint| A
    
    style D fill:#F5A623,color:#fff
    style E fill:#F5A623,color:#fff
    style G fill:#4CAF50,color:#fff
    style H fill:#0033A0,color:#fff
```

**Descrição:** Monitoramento de bugs em campo, otimizações de performance baseadas em telemetria, e evoluções de design.

**Papéis Responsáveis:** Equipe multidisciplinar de DesignOps.

**Critérios de Saída:** Correções integradas ao fluxo de priorização e tratadas em novas Sprints do Scrum.

---

## 4. CHECKPOINTS DE DECISÃO E FLUXOS DE RETRABALHO

### 4.1 Diagrama dos 3 Checkpoints

```mermaid
flowchart TD
    subgraph Design[Design Phase]
        A[Protótipo Figma] --> B{Design Review}
        B -->|Aprovado| C[Handoff]
        B -->|Rejeitado| D[Refinamento]
        D --> A
    end
    
    subgraph Dev[Development Phase]
        E[Código] --> F{Code Review}
        F -->|Aprovado| G[QA]
        F -->|Rejeitado| H[Correção Dev]
        H --> E
    end
    
    subgraph QA[QA Phase]
        I[Testes] --> J{Auditoria QA}
        J -->|Aprovado| K[Publicação]
        J -->|Rejeitado| L[Rollback Dev]
        L --> E
    end
    
    C --> E
    G --> I
    
    style B fill:#F5A623,color:#fff
    style F fill:#F5A623,color:#fff
    style J fill:#F5A623,color:#fff
    style K fill:#4CAF50,color:#fff
    style D fill:#E53935,color:#fff
    style H fill:#E53935,color:#fff
    style L fill:#E53935,color:#fff
```

### 4.2 Tratamento de Fluxos Alternativos (Rejeição e Retrabalho)

| Checkpoint | Critério de Rejeição | Fluxo de Retrabalho | SLA |
|:---|:---|:---|:---|
| **Design Review** | Violações de contraste ≥ 4.5:1 ou alvos < 24×24px | Retorna para Concepção com documentação no Figma | 24h |
| **Code Review** | Tags em maiúsculas, falta de `createElementNS`, operadores `&&` desprotegidos | Retorna para Desenvolvimento com comentários no PR | 24h |
| **Auditoria de QA** | Quebra de parser XML (`application/xhtml+xml`) ou falha criptográfica | Rollback imediato e ticket de severidade crítica | Imediato |

---

## 5. MATRIZ RACI DE PAPÉIS E RESPONSABILIDADES

### 5.1 Matriz RACI Consolidada

```mermaid
flowchart LR
    subgraph Legenda[Legenda]
        R[Responsável] --> E[Executa a tarefa]
        A[Aprovador] --> P[Aprova a entrega]
        C[Consultado] --> I[Fornece informações]
        I2[Informado] --> M[Mantido informado]
    end
```

| Fase do Componente | Product Owner | UX/UI Designer | UX Writer | Software Engineer | QA Analyst | DevOps |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **1. Solicitação & Triagem** | A | C | C | C | I | I |
| **2. Design & UX/UI** | I | R | R | C | I | I |
| **3. Design Review** | I | R | C | C | A | I |
| **4. Handoff & Especificação** | I | R | C | R | I | I |
| **5. Implementação** | I | I | I | R | I | I |
| **6. Code Review & QA** | I | C | I | R | A | I |
| **7. Publicação & CEM** | I | I | I | R | I | R |
| **8. Manutenção & Evolução** | A | R | C | R | I | C |

### 5.2 Papéis e Responsabilidades Detalhados

```mermaid
mindmap
  root((Papéis))
    Product Owner
      Define prioridades
      Aprova solicitações
      Gerencia backlog
    UX/UI Designer
      Concepção visual
      Prototipagem Figma
      Design Tokens
      UX Writing
    Software Engineer
      Implementação XHTML
      Web Components
      createElementNS
      CDATA Sections
    QA Analyst
      Auditoria acessibilidade
      Testes sintáticos
      Validação LGPD
      Ferramenta Gov.br
    DevOps
      Publicação CEM
      Storybook
      Service Workers
      Monitoramento
```

---

## 6. ARTEFATOS DE APOIO PARA INTEGRAÇÃO DESIGN-DEV

### 6.1 Checklist de Handoff Design-Dev

```mermaid
flowchart LR
    subgraph Tokens[Design Tokens]
        T1[Cores Mapeadas]
        T2[Tipografia Univers]
        T3[Espaçamento 8pt]
    end
    
    subgraph Accessibility[Acessibilidade]
        A1[Target Size ≥ 24px]
        A2[Focus Not Obscured]
        A3[Contraste ≥ 4.5:1]
        A4[ARIA Mapeado]
    end
    
    subgraph Security[Segurança]
        S1[AES-256 GCM]
        S2[Redundant Entry]
        S3[Descarte Seguro]
    end
    
    Tokens --> Accessibility --> Security
    
    style Tokens fill:#e3f2fd,stroke:#0033A0
    style Accessibility fill:#e8f5e9,stroke:#4CAF50
    style Security fill:#f3e5f5,stroke:#9C27B0
```

### 6.2 Checklist de Handoff Completo

- [ ] **Design Tokens Mapeados:** Cores funcionais mapeadas (Azul IBGE #0033A0, verde funcional #4CAF50, vermelho erro #E53935)
- [ ] **Enquadramento Tipográfico:** Todas as caixas de texto estruturadas exclusivamente na família **Univers LT Std**
- [ ] **Target Size de Toque:** Elementos com no mínimo **24×24px CSS** (e **48×48px** para botões operacionais críticos)
- [ ] **Focus Not Obscured:** Espaçamento superior estruturado (`scroll-padding-top: 96px`)
- [ ] **Redundant Entry Mitigado:** Campos utilizando dados persistidos anteriormente para autopreenchimento (WCAG 3.3.7)
- [ ] **Criptografia Local Prevista:** Metadados definidos para encriptação **AES-256 GCM** no IndexedDB
- [ ] **Contraste Validado:** Razão de contraste ≥ 4.5:1 para textos normais (WCAG 1.4.3)
- [ ] **ARIA Mapeado:** Atributos de acessibilidade definidos (`aria-live`, `role`, `aria-expanded`)

---

## 7. DOCUMENTAÇÃO TÉCNICA E COMUNICAÇÃO DE COMPONENTES

### 7.1 Documentação de Código via JSDoc

```mermaid
flowchart LR
    subgraph Code[Código Fonte]
        J[JSDoc Tags]
    end
    
    subgraph Analysis[Análise]
        C[CEM Analyzer]
    end
    
    subgraph Output[Saída]
        M[custom-elements.json]
        S[Storybook]
    end
    
    J --> C --> M
    C --> S
    
    style J fill:#0033A0,color:#fff
    style C fill:#F5A623,color:#fff
    style M fill:#4CAF50,color:#fff
    style S fill:#4CAF50,color:#fff
```

### 7.2 Exemplo de Documentação JSDoc

```javascript
/**
 * @customElement br-gnss-tracker
 * @description Componente nativo PWA para validação geodésica do Censo Agropecuário 2026.
 * @attr {number} hdop - Índice de diluição de precisão horizontal.
 * @attr {string} status - Estado operacional: 'loading', 'optimal', 'acceptable', 'insufficient'.
 * @fires br-position-update - Emitido ao atualizar coordenadas lat/long de campo.
 * @slot status-message - Área para orientações ao usuário em Linguagem Simples.
 */
export class BrGnssTracker extends HTMLElement {
  // ...
}
```

### 7.3 Geração Automática do Custom Elements Manifest

A documentação declarativa do componente apoia-se no manifesto JSON gerado automaticamente pelo analyzer (W3C, 2024):

```json
{
  "name": "@censo-facil/design-system",
  "version": "1.0.0",
  "customElements": "./custom-elements.json",
  "scripts": {
    "analyze": "cem analyze --globs 'src/**/*.js'"
  }
}
```

---

## 8. REFERÊNCIAS

### Manuais e Documentos Oficiais

1. INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA. **Manual do Recenseador do Censo Demográfico 2022 (CD-1.09)**. Rio de Janeiro: IBGE, 2022.

2. INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA. **Manual de Identidade Visual do IBGE**. Rio de Janeiro: IBGE, 2016.

3. INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA. **Edital de Abertura — Processo Seletivo Simplificado**. Rio de Janeiro: IBGE, 2026.

### Padrões e Normas

4. BRASIL. **e-MAG 3.1 — Modelo de Acessibilidade em Governo Eletrônico**. Brasília: MPDG, 2014.

5. BRASIL. **Padrão Digital de Governo (DSGov 4.0)**. Brasília: SGD/MGI, 2024.

6. BRASIL. **Lei Geral de Proteção de Dados Pessoais (LGPD - Lei nº 13.709/2018)**. Brasília: Presidência da República, 2018.

7. BRASIL. **Lei nº 5.534, de 14 de novembro de 1968**. Dispõe sobre o sigilo das informações prestadas ao IBGE.

8. W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. Cambridge: W3C, 2023.

9. W3C. **XHTML™ 1.0 The Extensible HyperText Markup Language (Second Edition)**. Cambridge: W3C, 2002.

10. W3C. **Custom Elements Manifest Specification**. Cambridge: W3C, 2024.

### DesignOps e Governança

11. FROG. **DesignOps 101: The Ultimate Guide to Scaling Design**. New York: Frog Design, 2020.

12. GOTHELF, Jeff; SEIDEN, Josh. **Lean UX: Designing Great Products with Agile Teams**. 2. ed. Sebastopol: O'Reilly Media, 2016.

13. IN VISION. **DesignOps Handbook**. San Francisco: InVision, 2019.

14. SKINNER, Kristin; HORA, Dave. **The DesignOps Handbook**. San Francisco: InVision, 2017.

15. SUTHERLAND, Jeff. **Scrum: The Art of Doing Twice the Work in Half the Time**. New York: Crown Business, 2014.

---

**Versão:** 2.0.0 (Revisada e Expandida)
**Data:** Agosto 2026
**Status:** ✅ Guia validado com DesignOps, DSGov 4.0, e-MAG 3.1, WCAG 2.2 AA e LGPD


---

## 📊 Resumo das Mudanças Realizadas

| Mudança | Justificativa |
|---------|---------------|
| Adição de referência a Skinner & Hora (2017) | DesignOps Handbook |
| Adição de referência a Gothelf & Seiden (2016) | Lean UX |
| Adição de referência a Sutherland (2014) | Scrum |
| Adição de diagrama de Metodologias Integradas | Ilustra as 4 metodologias |
| Adição de diagrama Visão Geral do Fluxo | Visão macro do ciclo de vida |
| Adição de diagrama Detalhamento do Fluxo com Papéis | Papéis por fase |
| Adição de diagrama Fase 1: Solicitação e Triagem | Detalhamento da fase 1 |
| Adição de diagrama Fase 2: Design e UX/UI | Detalhamento da fase 2 |
| Adição de diagrama Fase 3: Design Review | Checkpoint 1 |
| Adição de diagrama Fase 4: Handoff | Detalhamento da fase 4 |
| Adição de diagrama Fase 5: Implementação | Detalhamento da fase 5 |
| Adição de diagrama Fase 6: Code Review & QA | Checkpoint 2 |
| Adição de diagrama Fase 7: Publicação | Detalhamento da fase 7 |
| Adição de diagrama Fase 8: Manutenção | Detalhamento da fase 8 |
| Adição de diagrama dos 3 Checkpoints | Visão integrada |
| Adição de diagrama da Matriz RACI | Legenda e estrutura |
| Adição de mindmap dos Papéis e Responsabilidades | Visão hierárquica |
| Adição de diagrama do Checklist de Handoff | Fluxo de verificação |
| Adição de diagrama da Documentação JSDoc | Fluxo de documentação |
| Formatação da Matriz RACI como tabela | Melhor legibilidade |