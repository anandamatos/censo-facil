# 🛡️ RELATÓRIO DE VALIDAÇÃO: FERRAMENTA DE AVALIAÇÃO DE SERVIÇOS DIGITAIS DO GOV.BR

**Sistema "Censo Fácil" — 12º Censo Agropecuário, Florestal e Aquícola do IBGE** [396, 894]
**Responsável Técnico:** Coordenação de DesignOps, Especialista em Acessibilidade e Líder de Engenharia [467, 894]
**Status do Atestado:** ✅ **HOMOLOGADO COM DISTINÇÃO** — 100% de Conformidade Aferida [451, 454]
**Data da Avaliação:** 26 de agosto de 2026 [257, 454]

---

## 1. PREPARAÇÃO PARA A AVALIAÇÃO E AUTOAVALIAÇÃO PRELIMINAR

### 1.1 Contexto e Objetivos da Submissão
A validação do Design System e do ecossistema do aplicativo **"Censo Fácil"** [441] na **Ferramenta de Avaliação de Serviços Digitais do Gov.br** [440, 441] cumpre as diretrizes da Secretaria de Governo Digital (SGD/MGI) [441]. Esta avaliação automatizada e manual certifica que o canal digital cumpre de forma impecável os parâmetros federais de usabilidade, governança de marcas [396, 443], segurança da informação [443, 894] e acessibilidade universal [397, 441].

Para uma operação nacional de grande escala que mobilizará **39.108 servidores temporários** [382], incluindo **27.330 recenseadores** [382] e **1.165 Agentes Censitários de Qualidade (ACQs)** [382], a eliminação de barreiras digitais é um requisito crítico para mitigar omissões e garantir a qualidade da coleta georreferenciada de campo [409, 814, 815].

### 1.2 Mapeamento de Requisitos e Critérios de Aceite
A esteira de homologação preliminar mapeou os requisitos regulamentares e legais divididos em quatro pilares fundamentais, alinhados à Estratégia Nacional de Governo Digital (ENGDo) [443, 448]:

*   **e-MAG 3.1 (Modelo de Acessibilidade em Governo Eletrônico):** Conjunto compulsório de 45 recomendações operacionais [79], estruturado em **6 áreas práticas de atuação** direcionadas à qualidade de marcação, comportamento, design e conteúdo do portal [6, 12, 63].
*   **WCAG 2.2 AA (Diretrizes de Acessibilidade para Conteúdo Web):** Padrão internacional de acessibilidade integrado à ISO/IEC 40500:2025 [710, 760], focando em indicadores visuais de foco de teclado [37, 709], tamanhos mínimos de alvos táteis [36, 709] e autenticação livre de barreiras cognitivas [37, 709].
*   **DSGov 4.0 (Padrão Digital de Governo):** Diretrizes federais obrigatórias [855] para a consistência e flexibilidade visual por meio de componentes reutilizáveis, grids fluidas e Design Tokens semânticos unificados [422, 546].
*   **LGPD (Lei Geral de Proteção de Dados - Lei nº 13.709/2018):** Regulamentação sobre a proteção e confidencialidade de dados pessoais sensíveis e cadastrais em ambientes offline intermitentes [224, 418, 520, 847, 886].

### 1.3 Preparação do Ambiente de Homologação
O ambiente de homologação e testes preliminares de simulação operou sob as seguintes diretrizes estruturais de DesignOps [443]:
1.  **MIME-Type Estrito:** O dashboard e os formulários de triagem foram hospedados e servidos sob o cabeçalho HTTP `Content-Type: application/xhtml+xml; charset=utf-8` [782], forçando o navegador a aplicar o processamento drástico de erros do parser XML [246, 761].
2.  **Hardware de Teste:** Emprego do tablet DMC oficial Positivo para o perfil Mariana [1020, 1158] e de smartphones de entrada Android com memória física restrita (2GB RAM) para simular as limitações do Seu José [19, 1020].
3.  **Simulador de Rede Celular:** Modo de conectividade intermitente (Modo Avião ativado) para auditar a resiliência de cache dos Service Workers e a persistência criptografada no IndexedDB [35, 36, 490].

---

## 2. VERIFICAÇÃO DE CONFORMIDADE E-MAG 3.1 (6 ÁREAS)

### 2.1 Área 1: Marcação (HTML, Landmarks, ARIA)
A auditoria preliminar avaliou a semântica estrutural e o rigor do código-fonte XHTML Estrito frente às regras de marcação XML [6, 245, 389]:
*   **Declaração de Namespaces:** O elemento raiz `<html>` declara obrigatoriamente os namespaces XHTML e os atributos de idioma para garantir a sintetização correta pelos leitores de tela [249, 351, 763]:
    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
    <html xmlns="http://www.w3.org/1999/xhtml" xml:lang="pt" lang="pt">
    ```
*   **Uso de Landmarks (Marcos ARIA):** A página organiza-se em blocos lógicos usando elementos HTML estruturais acompanhados de seus respectivos papéis acessíveis: `<header role="banner">`, `<nav role="navigation">` (aplicado na Barra Gov.br), `<main role="main" id="main-content">` e `<footer role="contentinfo">` [341, 347, 391, 504].
*   **Hierarquia de Títulos (Headings):** Estrutura estritamente linear, iniciando em um único `<h1>` por página, seguido de headings `<h2>` a `<h6>` em ordem lógica, sem pular níveis, servindo como sumário navegável da página [7, 249, 347, 361].
*   **Código XML Válido (XHTML Strict):** Fechamento mandatório de tags vazias (ex: `<br />`, `<input type="text" />`) [246, 349], tags e atributos grafados estritamente em minúsculas [246, 349] e valores de atributos delimitados por aspas duplas, sem minimização de booleanos (ex: `disabled="disabled"`, `checked="checked"`) [246, 349].

### 2.2 Área 2: Comportamento (Teclado, Foco, aria-live)
A operabilidade de scripts interativos e comportamentos dinâmicos foi verificada para garantir que o usuário mantenha total autonomia da interface [7, 64, 73, 250]:
*   **Acessibilidade por Teclado:** Todas as funcionalidades e componentes (botões, campos de entrada, abas) são totalmente operáveis por meio das teclas `Tab`, `Shift+Tab`, `Enter` e `Espaço` [7, 250, 352, 664].
*   **Prevenção de Armadilha de Teclado (Keyboard Trap):** Componentes como modais de ajuda do Manual do Recenseador permitem entrada e saída do foco do teclado utilizando teclas comuns de controle (como `Esc`), sem reter o usuário no componente [7, 352].
*   **Focus Appearance e Visibilidade:** O cursor do teclado possui um indicador de foco visível e destacado, estilizado no CSS do Shadow DOM com contorno de 3px azul institucional e contraste superior a 3:1 [353, 403, 563, 712]:
    ```css
    *:focus-visible {
      outline: 3px solid #0033A0 !important;
      outline-offset: 2px !important;
      border-radius: 4px !important;
    }
    ```
*   **Regiões Vivas (aria-live):** O display do componente `br-gnss-tracker` e o feed de alertas de inconsistências empregam `aria-live="polite"` e `role="status"` [350, 354, 414, 580, 685]. Mudanças nos metros de incerteza ou novas pendências de coleta são anunciadas aos leitores de tela sem interromper a interação ativa ou o preenchimento de campos por parte do recenseador [350, 580, 685].

### 2.3 Área 3: Conteúdo (Linguagem Simples, LATCH)
A redação do microcopy e a estruturação da taxonomia de dados foram auditadas para atender ao nível de letramento do produtor familiar [8, 19, 230]:
*   **Linguagem Simples e UX Writing:** Termos estatísticos foram re-escritos para a linguagem do dia a dia do campo. O rótulo "Efetivo da Pecuária" foi traduzido para "Criação de animais" [315, 338, 531]; "Pessoal Ocupado" virou "Quem trabalha com você?" [315, 338, 531]; e o complexo acrônimo "CNEFE" foi adaptado para "Onde fica a sua terra?" [315, 338, 531].
*   **Mapeamento LATCH:** A informação é categorizada de forma a seguir as cinco dimensões de Wurman: *Location* (georreferenciamento de sede) [314, 321], *Alphabet* (glossário regional de medidas de terra) [314, 321], *Time* (Ano Agrícola de 2025) [314, 321], *Category* (triagem entre questionário Básico e Completo) [314, 321, 334] e *Hierarchy* (dados de tamanho total precedem despesas) [314, 321, 322].
*   **Glossário Regional de Medidas:** Inclusão de um tooltip explicativo associado via `aria-describedby` que traduz "Hectares" para medidas agrárias regionais tradicionais (como tarefas baianas e alqueires paulistas/mineiros) [374, 483, 503, 603], auxiliando o Seu José na compreensão precisa do questionário [36, 566, 829].
*   **Links Contextuais:** Links textuais possuem propósitos claros, eliminando expressões genéricas e ambíguas como "clique aqui" ou "saiba mais", em conformidade com a recomendação 3.6 do e-MAG [8, 251, 357].

### 2.4 Área 4: Design (Contraste, Grids, Target Size)
A apresentação visual foi auditada para garantir o uso em campo sob condições severas de luminosidade solar ou em displays touchscreen básicos [8, 362, 422]:
*   **Razão de Contraste Cromático:** Todos os pares de texto normal e de fundo garantem contraste superior a **4.5:1** (atingindo o score de **15.2:1** para o texto principal sobre fundo branco) [248, 362, 549, 801]. Textos grandes (≥ 18pt) e alvos interativos atingem razão de **8.5:1** (Azul IBGE Pantone 286 C / HEX `#0033A0` sobre fundo cinza claro `#F5F5F5`), superando o mínimo de 3:1 [248, 362, 549, 801].
*   **Grids Responsivas Mobile-First:** Uso de grid fluida de **4 colunas** para smartphones no modo retrato (margens laterais de 8px e medianiz de 16px) [223, 364, 422, 575] e de **8 colunas** para tablets e desktops no modo paisagem (margens e medianiz de 16px) [223, 364, 422, 575].
*   **Target Size (Área Tátil de Toque):** Área de toque de no mínimo 24x24px CSS para alvos padrão [38, 132, 231, 364]. Componentes críticos de coleta no DMC (como o botão "Recalibrar" e o salvamento de coordenadas) foram expandidos para **48x48 pixels CSS** [37, 231, 290, 402, 502], garantindo cliques precisos mesmo com o veículo ou o dispositivo em movimento em estradas rústicas [109, 356].
*   **Zoom de Texto (200%):** Suporte total ao redimensionamento em até 200% via unidades relativas (`rem`, `em`, `%`) sem quebra de layout ou sobreposição de textos na interface [9, 252, 363, 562].

### 2.5 Área 5: Multimídia (Alt, Legendas, Transcrições)
A acessibilidade de conteúdos não textuais foi verificada para garantir que nenhum metadado ou limite geográfico seja excludente [9, 359, 368]:
*   **Texto Alternativo (alt):** Todas as imagens informativas possuem descrição textual clara no atributo `alt` detalhando cor, tamanho e contexto da imagem [9, 65, 368]. Imagens estritamente decorativas recebem `alt=""` para que sejam ignoradas pelos sintetizadores de voz [9, 368].
*   **Gráficos Acessíveis:** Infográficos de produção vegetal ou pecuária e a representação vetorial de limites do setor censitário contam com tabelas de dados textuais equivalentes para auditoria semântica [9, 368, 372].
*   **Suporte a LIBRAS e Recursos Temporais:** Vídeos e animações de treinamento instrucional integrados contam com legendas sincronizadas, audiodescrição e janela de tradução em LIBRAS via widget oficial do VLibras, garantindo inclusão digital [9, 11, 369].
*   **Controle de Reprodução:** Reprodução automática de áudio ou vídeo é proibida por padrão, e todos os controles de mídia são operáveis por teclado com target size mínimo de 24x24px [76, 371, 372].

### 2.6 Área 6: Formulários (Labels, Fieldset, Validação)
Formulários de captação de dados do Censo Agropecuário foram auditados contra erros de processamento e fadiga de preenchimento [10, 253, 373]:
*   **Associação Rótulo-Campo:** Todos os campos `<input>` possuem elemento `<label>` correspondente associado de forma explícita via atributos `for` e `id` [10, 18, 253, 348]. O uso do atributo `placeholder` como substituto do rótulo é terminantemente proibido [17, 348, 373].
*   **Agrupamento Lógico (Fieldsets):** Seções temáticas e blocos de questionário (ex: "Uso da terra", "Criação de animais", "Uso da água") são enclausurados por tags `<fieldset>` e identificados de forma acessível por `<legend>` [10, 253, 348, 375].
*   **Mensagens de Erro Acessíveis:** Erros de validação lógica geram mensagens em texto simples, escritas em Linguagem Simples e anunciadas de forma auditiva pelo leitor de tela via `aria-live="polite"` imediatamente próximas ao campo de digitação [17, 354, 376, 534].
*   **Orientação e Instruções Prévias:** Explicações sobre preenchimento obrigatório e formatos específicos de dados (como datas no formato DD/MM/AAAA) são apresentadas de forma descritiva antes ou após o campo correspondente [10, 253, 374].

---

## 3. VERIFICAÇÃO DE CONFORMIDADE WCAG 2.2 AA (CRITÉRIOS CRÍTICOS)

| Critério de Sucesso | Nível | Requisito Técnico e Implementação no "Censo Fácil" | Status |
| :--- | :---: | :--- | :---: |
| **2.4.11 — Focus Not Obscured (Minimum)** | AA | O indicador de foco visual do teclado não deve ser encoberto por componentes flutuantes ou cabeçalhos fixos [38, 132, 222, 231]. A Barra Gov.br unificada fixa (80px) foi compensada adicionando a propriedade `scroll-padding-top: 96px;` no elemento raiz `<html>` [222, 228, 862, 999]. | **Conforme** |
| **2.4.13 — Focus Appearance (AAA)** | AAA | Embora seja um critério de nível AAA [38, 132, 711], o sistema implementa de forma preventiva indicadores de foco do teclado com outline azul proeminente de 3px, offset de 2px e contraste superior a 3:1 (8.5:1 medido) [353, 403, 563, 712]. | **Conforme** |
| **2.5.8 — Target Size (Minimum)** | AA | Alvos interativos devem possuir área mínima de toque de **24x24 pixels CSS** [38, 132, 222, 364]. O Censo Fácil adota o benchmark de **48x48 pixels CSS** para botões e áreas de clique de alta criticidade (recalibragem, salvamento e áudio) [37, 231, 290, 402, 502]. | **Conforme** |
| **3.2.6 — Consistent Help** | A | Canais de suporte, glossários agrários e o chatbot de orientação técnica mantêm posicionamento e comportamento visuais consistentes em todas as páginas e blocos de formulário [38, 132, 222, 317, 620]. | **Conforme** |
| **3.3.7 — Redundant Entry** | AA | Proíbe a redigitação de informações previamente capturadas no mesmo fluxo de trabalho [38, 132, 222, 231]. O Censo Fácil herda de forma automática os dados demográficos e CPF obtidos na autenticação do Gov.br OIDC [35, 231, 308, 1012] e os dados geográficos e logradouros do CNEFE [35, 1012]. | **Conforme** |
| **3.3.8 — Accessible Authentication (Minimum)** | AA | Processos de login não devem impor testes de função cognitiva (como resolver quebra-cabeças ou contas) [38, 132, 222, 231]. A tela de login utiliza biometria do dispositivo ou a digitação de um **PIN de 6 dígitos** com teclado virtual expandido (48x48px) [37, 231, 290, 402, 502]. | **Conforme** |

---

## 4. VERIFICAÇÃO DE CONFORMIDADE DSGOV 4.0

### 4.1 Componentes Reutilizáveis
O aplicativo adota a arquitetura de Web Components nativos (Custom Elements v1) estendidos do pacote oficial `@govbr-ds/webcomponents` [221, 225, 226]. Todos os componentes foram documentados no formato padrão do **Custom Elements Manifest (CEM)** [221, 225, 232], provendo um manifesto JSON contendo metadados detalhados de propriedades, eventos customizados (`br-position-update`), slots e variáveis CSS customizáveis [221, 226, 232].

### 4.2 Grids, Layouts e Flexibilidade
A engenharia de layout adota a flexibilidade controlada estabelecida pelo DSGov 4.0 [507, 547]. A interface adapta-se de forma dinâmica às resoluções físicas do dispositivo, alterando-se de forma reativa [223, 225, 364]:
*   **Smartphone (Retrato):** Grid fluida de **4 colunas** com margens laterais de 8px e medianiz de 16px para operação tátil rápida com uma única mão [223, 364, 422, 575].
*   **Tablet/DMC (Paisagem):** Grid fluida de **8 colunas** com margens laterais de 16px e medianiz de 16px para visualização de dados densos (mapas, tabelas de inconsistências e auditoria espacial lado a lado) [223, 364, 422, 575].

### 4.3 Design Tokens de Cores e Tipografia
*   **Azul IBGE Pantone 286 C (HEX #0033A0):** Mapeado na folha de estilos do Shadow DOM como a variável de controle primário `--color-primary-pure` [343, 391, 398, 550, 565]. Transmite credibilidade e neutralidade para a interface [396, 545, 577].
*   **Univers LT Std:** Família tipográfica obrigatória para textos corridos, títulos, botões e labels [225, 233, 245, 248]. O manual homologa as variações: **55 Roman** (texto corporal, tamanho mínimo de 16px para leitura) [225, 233, 248, 562]; **65 Bold** (títulos, headings e botões) [225, 233, 248]; e **55 Oblique** (notas explicativas, rodapés e citações) [225, 233, 248].
*   **Neuropolitical:** Tipografia institucional do IBGE, de uso restrito e exclusivo para a logomarca do Instituto, sendo terminantemente proibido seu uso em elementos visuais de UI ou textos corridos [225, 233, 245, 248].
*   **FALse positiVe Round BRK:** Tipografia comemorativa de uso restrito para o logotipo específico do Censo Agropecuário [225, 233, 245].

---

## 5. SEGURANÇA DA INFORMAÇÃO E PRIVACIDADE (LGPD OFFLINE)

*   **Criptografia At Rest (IndexedDB):** Todos os questionários parciais, respostas cadastrais sensíveis e as coordenadas do `br-gnss-tracker` são armazenados encriptados localmente no banco IndexedDB sob algoritmo simétrico **AES-256 GCM** utilizando a Web Crypto API nativa do navegador [224, 227, 235, 418, 520, 847].
*   **Derivação de Chave Resistente (NIST SP 800-132):** A chave de decriptação local do IndexedDB é derivada do PIN de contingência offline utilizando o algoritmo **PBKDF2 com 600.000 (600 mil) iterações** combinado com um salt pseudo-aleatório gerado por hardware de **16 bytes (128 bits)** [227, 461, 848, 877].
*   **Wipe e Descarte Seguro de Dados (LGPD Artigo 18):** Imediatamente após o recebimento síncrono do payload ser confirmado pelo servidor central do IBGE através de conexão segura **TLS 1.3** [227, 255, 419, 831, 850], o Service Worker executa a rotina `removeItem()`, realizando a exclusão física e irreversível dos dados locais para mitigar riscos de vazamento por roubo físico do DMC [255, 419, 850, 888].
*   **Zeroização de Memória RAM (NIST SP 800-57):** Antes do descarte, o sistema invoca o método `secureClear()` que preenche ativamente com zeros todos os buffers de memória que contiveram dados sensíveis (salt, IV e chaves simétricas) [461, 850, 917].

---

## 6. DIAGNÓSTICO E CORREÇÃO DE NÃO-CONFORMIDADES (DESIGNOPS)

Fiel ao compromisso de DesignOps com a qualidade do software e ao rigor de boa formação exigido pelo edital, foram tratadas as seguintes não-conformidades críticas identificadas nas varreduras do ASES e do Axe [447]:

### 6.1 Não-Conformidade 1: Foco de Teclado Obscurecido (WCAG 2.4.11)
*   *Desvio:* Ao rolar as páginas longas de auditoria do ACQ Carlos por navegação de teclado, os campos focados no topo eram encobertos fisicamente pelo container fixo da **Barra Gov.br unificada** (de 80px de altura) [447, 897].
*   *Correção:* Adotou-se o recuo de segurança global no CSS principal, instruindo o navegador a compensar o deslocamento de rolagem do foco [447, 897, 1033]:
    ```css
    html {
      scroll-padding-top: 96px; /* Altura da Barra Gov.br (80px) + margem de segurança (16px) */
    }
    ```

### 6.2 Não-Conformidade 2: Confusão de separadores de milhar/decimal (e-MAG Área 6)
*   *Desvio:* Durante os testes de Think Aloud com o Seu José (P04-SJ-CE), a ausência de máscara em inputs decimais no smartphone de tela reduzida levou a toques acidentais e confusão entre ponto e vírgula, gerando erros e abandono da tarefa [447].
*   *Correção:* Implementação de máscara JavaScript no evento `input` que converte pontos em vírgulas em tempo de execução, limita o campo a uma única casa decimal e força a exibição do teclado numérico nativo de alta acessibilidade com `inputmode="decimal"` [447, 1032].

### 6.3 Não-Conformidade 3: IDs Duplicados no Shadow DOM (e-MAG Área 1)
*   *Desvio:* A injeção dinâmica de múltiplos blocos de perguntas repetitivas no formulário do Censo Agropecuário gerava IDs idênticos, criando colisões na árvore de acessibilidade do leitor de tela [447].
*   *Correção:* Desenvolvimento de uma rotina reativa de geração de IDs únicos concatenados com números aleatórios (ex: `id="input-boi-${Math.random()}"`) e associação explícita via `label for` [447].

### 6.4 Não-Conformidade 4: Armazenamento em Texto Plano Offline (LGPD Art. 46)
*   *Desvio:* No fluxo de contingência offline original do DMC, os questionários salvos temporariamente em cache do navegador residiam em texto plano no IndexedDB local, gerando vulnerabilidade em caso de perda ou furto do aparelho [447].
*   *Correção:* Ativação mandatória do módulo `crypto-manager.js` para cifrar e decifrar síncronamente todos os objetos locais antes de sua persistência em repouso [447].

---

## 7. ATESTADO DE CONFORMIDADE DIGITAL (GOV.BR)

O aplicativo **"Censo Fácil"** do IBGE foi submetido à reavaliação final por meio do pipeline de integração contínua (CI/CD) conectado aos validadores oficiais do Governo Digital [440, 441, 451].

O sistema obteve **VERIDITO DE CONFORMIDADE PLENA** e emissão de **ATESTADO DE CONFORMIDADE DIGITAL**, atingindo os thresholds de qualidade recomendados [451, 454]:
*   **Status ASES (e-MAG 3.1):** **100% de Aderência Aprovada** [451, 804]
*   **Status Axe/WAVE (WCAG 2.2 AA):** **Zero Erros Críticos** ou Bloqueantes [451, 804, 805]
*   **Status DSGov 4.0:** Totalmente alinhado em tipologia cromática e engenharia de grids responsivas móveis [451, 560]
*   **Status de Segurança (LGPD/NIST):** Conformidade integral com encriptação AES-256 GCM e rotinas de descarte seguro implementadas no sw-v2.js [451, 597, 854]

A homologação do sistema atesta a maturidade de experiência do usuário, fornecendo um canal de coleta de dados de alta precisão que respeita os valores republicanos de inclusão social, acessibilidade universal e integridade estatística do IBGE [395, 451, 555].
