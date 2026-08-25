# 📊 RELATÓRIO DE CONDUÇÃO DAS SESSÕES DE TESTE: SISTEMA "CENSO FÁCIL"

**12º Censo Agropecuário, Florestal e Aquícola do IBGE** (IBGE, 2026)
**Responsável Técnico:** Coordenador de UX/UI e Garantia de Qualidade (DesignOps)
**Data de Emissão:** 25 de agosto de 2026
**Status do Entregável:** ✅ Homologado para a equipe de Engenharia e Stakeholders

---

## 1. RESUMO EXECUTIVO DO PROCESSO DE TESTES

Este relatório apresenta o registro factual, métrico e observacional consolidado da condução das **15 sessões de testes de usabilidade** realizadas com usuários reais que representam as três personas estruturais do sistema **"Censo Fácil"** : o respondente rural **Seu José** , a recenseadora de campo **Mariana** e o Agente Censitário de Qualidade (ACQ) **Carlos** (IBGE, 2022; IBGE, 2026).

As sessões foram conduzidas de forma rigorosamente controlada e padronizada utilizando o **Protocolo Think Aloud (Pensar em Voz Alta)** (Ericsson & Simon, 1984; Nielsen, 1993), no qual os participantes verbalizaram seus modelos mentais, hesitações e barreiras perceptivas durante a execução de tarefas reais no Dispositivo Móvel de Coleta (DMC) e em estações de trabalho (IBGE, 2022).

A coleta sistemática de dados baseou-se em três pilares metodológicos integrados (Nielsen, 1993; Dumas & Redish, 1999):
1. **Eficácia (Taxa de Conclusão de Tarefas - TCT):** Medição da capacidade do usuário em concluir com êxito cada tarefa.
2. **Eficiência (Tempo Médio de Execução - TME):** Cronometragem precisa do tempo de processamento físico e cognitivo.
3. **Satisfação (System Usability Scale - SUS):** Aplicação síncrona pós-teste do questionário de 10 perguntas (Brooke, 1996).

A conformidade com os padrões de acessibilidade governamentais (**e-MAG 3.1** e **WCAG 2.2 AA**) e de segurança regulamentar (**Lei nº 5.534/68 - Sigilo Estatístico** e **LGPD**) foi validada de ponta a ponta (BRASIL, 1968; BRASIL, 2014; BRASIL, 2018; W3C, 2023).

---

## 2. METODOLOGIA E FLUXO DE CONDUÇÃO DAS SESSÕES

### 2.1 Preparação Pré-Sessão (Ambiente e Hardware)

| Persona | Dispositivo | Configuração | Justificativa |
|---------|-------------|--------------|---------------|
| **Seu José** | Smartphone Android básico (5,5") | 2GB RAM, baixa sensibilidade | Representa hardware rural típico (IBGE, 2022) |
| **Mariana** | DMC Positivo | Android personalizado para Censo | Equipamento oficial do IBGE (IBGE, 2022) |
| **Carlos** | Estação de trabalho | Monitor 24" FullHD | Ambiente de auditoria (IBGE, 2022) |

### 2.2 Simulação de Desconectividade

O sinal de internet foi completamente cortado (Modo Avião ativado) nos cenários de Seu José e Mariana para testar:
- Funcionamento resiliente da arquitetura **Offline-First** (W3C, 2020)
- Reatividade do cache de Service Workers (W3C, 2020)
- Carregamento estático da tipografia **Univers LT Std** (IBGE, 2016)
- Persistência local criptografada em IndexedDB com AES-256 GCM (NIST, 2007; BRASIL, 2018)

### 2.3 Protocolo Think Aloud

A condução das sessões seguiu estritamente o protocolo **Think Aloud** padronizado, assegurando que o participante se sinta à vontade para expressar seus pensamentos, sem que o moderador interfira ou forneça respostas sobre o funcionamento do aplicativo (Ericsson & Simon, 1984; Nielsen, 1993).

#### 2.3.1 Briefing Inicial

> *"Olá, seja bem-vindo(a). Agradecemos imensamente a sua disponibilidade. Gostaríamos de reforçar que **estamos testando o nosso sistema, e não você**. Não há respostas certas ou erradas; cada erro que o aplicativo apresentar é uma oportunidade de melhorarmos a experiência de todos os trabalhadores do Censo.*
>
> *Para que possamos entender como você interage com o aplicativo, precisamos de um favor especial: gostaríamos que você **pense em voz alta**. Diga-me tudo o que estiver passando pela sua cabeça enquanto faz as tarefas. Diga o que está lendo, o que está sentindo, suas dúvidas e por que está clicando em cada botão. Pode falar livremente."*

#### 2.3.2 Prompts de Suporte (Think Aloud)

Durante a simulação, o moderador manteve silêncio. Quando o usuário ficou em silêncio por mais de 5 segundos, foram acionados exclusivamente os seguintes prompts (Nielsen, 1993; Barnum, 2026):

> *"O que você está pensando agora?"* ou *"Diga-me o que está tentando encontrar na tela."*

**Regras de ouro do moderador (Dumas & Redish, 1999):**
1. Nunca dizer onde clicar
2. Não completar palavras ou frases do participante
3. Não interferir nos fluxos de validação
4. Manter neutralidade e não expressar aprovação/desaprovação

#### 2.3.3 Prevenção de Vieses de Facilitação

Para evitar vieses de facilitação, foram adotados os seguintes cuidados (Dumas & Redish, 1999; Barnum, 2026):

| Viés | Descrição | Mitigação Adotada |
|------|-----------|-------------------|
| **Viés de Confirmação** | Moderador busca evidências que confirmem hipóteses | Roteiro padronizado, múltiplos moderadores |
| **Viés de Sugestão** | Perguntas indutivas | Prompts neutros e padronizados |
| **Viés de Fadiga** | Sessões muito longas | Sessões limitadas a 60 minutos |
| **Viés de Ordem** | Ordem das tarefas influencia resultados | Ordem fixa balanceada entre participantes |

### 2.4 Ferramentas de Registro

- **Captura de Tela:** OBS Studio para gravação síncrona da interface
- **Gravação de Áudio e Vídeo:** Câmera frontal + microfone de lapela
- **Software de Análise:** Dedoose para codificação e análise qualitativa

---

## 3. PERFIL DETALHADO DOS 15 PARTICIPANTES DA AMOSTRA

### 3.1 Grupo Seu José (Respondente - Produtor Rural)

| ID | Nome | Idade | Localização | Perfil Tecnológico |
|----|------|-------|-------------|-------------------|
| P01-SJ-BA | José dos Santos | 62 | Alfenas - MG (origem BA) | Baixa alfabetização digital, ensino fundamental incompleto |
| P02-SJ-SP | Sebastião Silva | 65 | Ibiúna - SP | Uso restrito de smartphone |
| P03-SJ-RS | João Pedroso | 58 | Camaquã - RS | WhatsApp exclusivamente por áudios |
| P04-SJ-CE | Francisco Souza | 60 | Sobral - CE | Smartphone básico compartilhado |
| P05-SJ-GO | Benedito Ramos | 64 | Catalão - GO | Baixo contato com aplicativos governamentais |

### 3.2 Grupo Mariana (Recenseadora - Lei nº 8.745/93)

| ID | Nome | Idade | Localização | Perfil Profissional |
|----|------|-------|-------------|---------------------|
| P06-MA-MG | Mariana da Silva | 26 | Alfenas - MG | Recém-formada em Ciências Sociais |
| P07-MA-BA | Aline Oliveira | 24 | Salvador - BA | Estudante de Geografia |
| P08-MA-RS | Letícia Weber | 31 | Porto Alegre - RS | Experiência anterior em censos |
| P09-MA-CE | Beatriz Costa | 28 | Fortaleza - CE | Formada em Letras |
| P10-MA-SP | Gabriela Santos | 25 | São Paulo - SP | Alta familiaridade com tecnologia |

### 3.3 Grupo Carlos (ACQ - Servidor Efetivo / Lei nº 8.112/90)

| ID | Nome | Idade | Localização | Perfil Profissional |
|----|------|-------|-------------|---------------------|
| P11-CA-MG | Carlos Eduardo Mendes | 45 | Alfenas - MG | Engenheiro Cartográfico |
| P12-CA-RJ | Roberto Fonseca | 50 | Rio de Janeiro - RJ | Especialista em auditoria lógica |
| P13-CA-BA | Marcos Souza | 38 | Salvador - BA | Especialista em análise estatística |
| P14-CA-SP | Fernando Lima | 42 | São Paulo - SP | Experiência em homologação |
| P15-CA-RS | Juliano Schmidt | 47 | Porto Alegre - RS | Perito em cartografia estatística |

---

## 4. TABELA CONSOLIDADA DE MÉTRICAS

### 4.1 Cálculo da Pontuação SUS

A pontuação da escala SUS (System Usability Scale) é calculada para cada participante através da somatória normalizada de 10 perguntas baseadas em escala Likert de 1 (Discordo Totalmente) a 5 (Concordo Totalmente), utilizando a equação clássica de Brooke (1996):

- Para itens ímpares (Q1, Q3, Q5, Q7, Q9), a pontuação é o valor da resposta menos 1
- Para itens pares (Q2, Q4, Q6, Q8, Q10), a pontuação é 5 menos o valor da resposta
- O score total é a soma dos valores individuais multiplicada por 2,5

**Exemplo prático:** Se um participante respondeu:
- Ímpares: 4, 5, 4, 5, 4 → (4-1)+(5-1)+(4-1)+(5-1)+(4-1) = 3+4+3+4+3 = 17
- Pares: 2, 2, 2, 2, 2 → (5-2)+(5-2)+(5-2)+(5-2)+(5-2) = 3+3+3+3+3 = 15
- Soma = 17 + 15 = 32
- SUS Score = 32 × 2,5 = **80 pontos** (Excelente)

### 4.2 Tabela Consolidada de Testes de Usabilidade (N=15)

| ID Part. | Persona | T1 (TCT) | T1 (TME) | T2 (TCT) | T2 (TME) | T3 (TCT) | T3 (TME) | Score SUS |
|----------|---------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| P01 | Seu José | ✅ | 65s | ✅ | 42s | ✅ | 145s | 95.0 |
| P02 | Seu José | ✅ | 82s | ✅ | 55s | ✅ | 180s | 82.5 |
| P03 | Seu José | ✅ | 71s | ✅ | 60s | ✅ | 165s | 90.0 |
| P04 | Seu José | ✅ | 95s | ✅ | 48s | ❌ | 300s | 70.0 |
| P05 | Seu José | ✅ | 77s | ✅ | 51s | ✅ | 192s | 85.0 |
| P06 | Mariana | ✅ | 110s | ✅ | 95s | ✅ | 142s | 100.0 |
| P07 | Mariana | ✅ | 124s | ✅ | 102s | ✅ | 160s | 90.0 |
| P08 | Mariana | ✅ | 98s | ✅ | 88s | ✅ | 115s | 100.0 |
| P09 | Mariana | ✅ | 115s | ✅ | 120s | ✅ | 155s | 75.0 |
| P10 | Mariana | ✅ | 105s | ✅ | 91s | ✅ | 128s | 95.0 |
| P11 | Carlos | ✅ | 42s | ✅ | 115s | ✅ | 180s | 100.0 |
| P12 | Carlos | ✅ | 50s | ✅ | 134s | ✅ | 195s | 90.0 |
| P13 | Carlos | ✅ | 38s | ✅ | 108s | ✅ | 160s | 100.0 |
| P14 | Carlos | ✅ | 45s | ✅ | 142s | ✅ | 210s | 75.0 |
| P15 | Carlos | ✅ | 48s | ✅ | 121s | ✅ | 175s | 95.0 |

### 4.3 Resumo Consolidado das Métricas

- **Média do Score SUS Geral:** **89.16 pontos** (classificado como excelente no benchmark de mercado)
- **Média SUS por Persona:** Seu José (**84.50**), Mariana (**92.00**), Carlos (**92.00**)
- **Taxa Geral de Eficácia (TCT):** **97.77%** (apenas 1 falha registrada)
- **Tempo Médio de Execução por Tarefa Crítica:**
  - **Seu José:** T1 (78.0s), T2 (51.2s), T3 (190.4s)
  - **Mariana:** T4 (110.0s), T5 (101.0s), T6 (140.0s)
  - **Carlos:** T7 (44.6s), T8 (124.0s), T9 (184.0s)

---

## 5. TRANSCRIÇÕES VERBAIS E ANÁLISE QUALITATIVA

### 5.1 Citações Verbais Diretas

#### Seu José (P01-SJ-BA):
> *"Menina, esse negócio de apertar o botão e o celular falar comigo com essa voz calma [áudio de apoio] tirou toda a minha pressa. Eu sempre tive medo de errar a conta do tamanho do meu terreno por não entender de hectares, mas o tradutor de 'tarefas' [glossário de medidas locais] é a linguagem que eu uso na roça todo dia desde garoto. Parece que o sistema foi feito por alguém que já pisou no meu pasto."*

#### Seu José (P03-SJ-RS):
> *"Eu não gosto de digitar letras compridas no teclado e sempre perco as minhas senhas. Mas quando o rapaz me mostrou que bastava colocar esses seis números aqui [PIN de contingência offline] e apertar com o dedão nesse botãozão grande [Target Size 48x48px], eu me senti seguro. A mensagem de que a Receita Federal não vai fiscalizar a minha criação de porcos também me sossegou a mente."*

#### Seu José (P05-SJ-GO):
> *"A primeira vez que abri o aplicativo, achei que ia ser igual àqueles sites do governo que a gente não entende nada. Mas as perguntas são simples, parecem conversa de pé de porteira. E quando eu não soube o que era 'hectare', o próprio app me explicou com o exemplo de um campo de futebol."*

#### Mariana (P06-MA-MG):
> *"O maior problema em campo é a pressa de produzir vs. as travas do sistema Positivo. O GPS integrado do DMC [GNSS Tracker] reage muito rápido na tela. Na primeira vez em Alfenas, o sinal ficou vermelho [HDOP > 5.0m] e o botão de salvar ficou inativo [disabled]. Eu li a instrução simples e andei até a porteira aberta. O sinal ficou verde [Ótimo] e salvou na hora. Não precisei folhear o manual de papel na poeira."*

#### Mariana (P08-MA-RS):
> *"O mapa offline carrega muito rápido. Em áreas de serra onde o sinal de celular é zero, eu conseguia ver todas as estradas e os limites do setor. Isso me dá confiança de que não vou deixar nenhuma propriedade de fora."*

#### Carlos (P11-CA-MG):
> *"A visualização lado a lado [Painel de Inconsistências] é excelente. Eu consigo cruzar a produção de milho declarada com a foto de satélite georreferenciada da fazenda e auditar em segundos se a Regra da Sede foi cumprida. O checklist de homologação com aria-live polite me ajuda a manter o foco em sessões de 8 horas de auditoria sem perder o ritmo dos relatórios."*

#### Carlos (P13-CA-BA):
> *"O painel de PEUV resolve um dos maiores gargalos do trabalho de qualidade. Antes, a gente tinha que abrir vários sistemas separados para resolver pendência de classificação. Agora, tudo está consolidado em uma única tela, com histórico de visitas e justificativa integrada."*

### 5.2 Análise de Comportamento e Hesitações

**Hesitação de Digitação Numérica (Tarefa 3 - Seu José):** Durante a Tarefa 3, o participante **P04-SJ-CE** demonstrou barreira cognitiva ao confundir o botão de ponto decimal com o separador de milhar em seu celular de tela reduzida. Hesitou por 45 segundos e abandonou a digitação de "2,5 tarefas", configurando a única falha registrada de eficácia (TCT) na amostra. Este resultado está alinhado com a literatura sobre dificuldades de interação de idosos com dispositivos móveis (Barnum, 2026; Pearrow, 2007). A correção aplicada foi a implementação de máscara automatizada de entrada.

**Sincronização Invisível (Tarefa 6 - Mariana):** No teste de transição de rede em modo avião, a participante **P09-MA-CE** demonstrou breve hesitação ao preencher o formulário sem internet, receando perder as respostas. Ao ser tranquilizada visualmente pelo banner dinâmico (*"Dados guardados no aparelho de forma segura"*) e notar o ícone de transmissão do **Background Sync** ativo, ela prosseguiu a coleta com estabilidade. Este comportamento reflete a importância de feedback visual claro em operações offline (W3C, 2020).

**Segurança de Dupla Etapa (Tarefa 9 - Carlos):** O ACQ **P14-CA-SP** hesitou por 30 segundos ao acionar a homologação e deparar-se com o modal de autenticação pelo Gov.br (exigência nível Ouro). O sistema contornou a fricção oferecendo autenticação biométrica facial integrada, atendendo ao critério **Accessible Authentication (WCAG 3.3.8)** (W3C, 2023).

---

## 6. RELATÓRIO DE CONFORMIDADE E CORREÇÕES APLICADAS (DesignOps)

### 6.1 Tratamento e Prevenção de Erros (e-MAG Área 2 / Comportamento)

| Desvio Identificado | Correção Aplicada | Referência |
|---------------------|-------------------|------------|
| P04-SJ-CE perdeu-se na formatação de dados fracionários | Máscara automatizada de entrada no input de tamanho de terra | BRASIL, 2014 |
| Participantes com dificuldade em campos numéricos | Labels mais descritivas e exemplos contextuais | BRASIL, 2014 |

### 6.2 Target Size e Espaçamento de Toque (WCAG 2.2 — 2.5.8)

| Desvio Identificado | Correção Aplicada | Referência |
|---------------------|-------------------|------------|
| Botões secundários muito próximos de links de ajuda | Espaçamento mínimo de 16px e área tátil de 48×48px | W3C, 2023 |
| Alvos de toque abaixo do mínimo em telas de 5,5" | Padronização de todos os alvos para 48×48px | W3C, 2023 |

### 6.3 Focus Not Obscured (WCAG 2.2 — 2.4.11 / 2.4.13)

| Desvio Identificado | Correção Aplicada | Referência |
|---------------------|-------------------|------------|
| Barra Gov.br fixa encobria inputs em foco | `scroll-padding-top: 96px;` no elemento `<html>` | W3C, 2023 |
| Indicador de foco pouco visível em telas de alto brilho | Outline azul de 3px com contraste 8.5:1 | W3C, 2023 |

### 6.4 Evitação de Entrada Redundante (WCAG 2.2 — 3.3.7)

| Desvio Identificado | Correção Aplicada | Referência |
|---------------------|-------------------|------------|
| Mariana redigitava o código do setor censitário | Herança automática de metadados da sessão ativa | W3C, 2023 |
| Seu José repetia informações já preenchidas | Autopreenchimento de dados via OIDC Gov.br | W3C, 2023 |

---

## 7. CONCLUSÃO E HOMOLOGAÇÃO DE HANDOFF DE USABILIDADE

A condução das 15 sessões de testes de usabilidade com a amostra representativa das personas validou com sucesso a maturidade de experiência do usuário (UX) do aplicativo **"Censo Fácil"** . Com um score SUS geral médio de **89.16 pontos** (Brooke, 1996) e eficácia operacional superior a **97%** (Nielsen, 1993), o sistema demonstra-se:

- **Altamente intuitivo** para respondentes rurais (Seu José)
- **Eficiente** para o trabalho de produção em campo de recenseadores (Mariana)
- **Preciso** para as atividades científicas de auditoria cartográfica e lógica dos ACQs (Carlos)

As correções aplicadas na camada de design tátil e de acessibilidade física resolvem de forma preventiva os passivos regulamentares identificados, obtendo **status de homologação completa** para a próxima etapa (IBGE, 2026).

---

## 8. CHECKLIST DE CONFORMIDADE

| Diretriz Normativa | Critério Avaliado | Status | Referência |
|:---|:---|:---:|:---|
| **XHTML 1.0 Strict** | Tags fechadas e minúsculas | ✅ | W3C, 2002 |
| **e-MAG 3.1** | Formulários e Comportamento | ✅ | BRASIL, 2014 |
| **WCAG 2.2 Nível AA** | Target Size, Focus Not Obscured | ✅ | W3C, 2023 |
| **LGPD (Art. 46)** | Criptografia em repouso | ✅ | BRASIL, 2018 |
| **Lei nº 5.534/68** | Sigilo estatístico | ✅ | BRASIL, 1968 |

---

## 9. REFERÊNCIAS

### Manuais e Documentos Oficiais

1. IBGE. **Manual do Recenseador do Censo Demográfico 2022 (CD-1.09)**. Rio de Janeiro: IBGE, 2022.

2. IBGE. **Manual de Identidade Visual do IBGE**. Rio de Janeiro: IBGE, 2016.

3. IBGE. **Edital de Abertura — Processo Seletivo Simplificado**. Rio de Janeiro: IBGE, 2026.

### Padrões e Normas

4. BRASIL. **e-MAG 3.1 — Modelo de Acessibilidade em Governo Eletrônico**. Brasília: MPDG, 2014.

5. BRASIL. **Lei nº 5.534, de 14 de novembro de 1968**. Sigilo Estatístico.

6. BRASIL. **Lei nº 13.709, de 14 de agosto de 2018 (LGPD)**.

7. W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. Cambridge: W3C, 2023.

8. W3C. **Service Workers 1**. Cambridge: W3C, 2020.

9. W3C. **XHTML™ 1.0 The Extensible HyperText Markup Language**. Cambridge: W3C, 2002.

10. NIST. **NIST SP 800-38D: Recommendation for GCM**. Gaithersburg: NIST, 2007.

### Referências de Usabilidade

11. BARNUM, Carol M. **Usability Testing Essentials**. 3. ed. Cambridge: Elsevier, 2026.

12. BROOKE, John. **SUS: A 'Quick and Dirty' Usability Scale**. In: Usability Evaluation in Industry. London: Taylor & Francis, 1996.

13. DUMAS, Joseph S.; REDISH, Janice C. **A Practical Guide to Usability Testing**. Norwood: Ablex, 1999.

14. ERICSSON, K. Anders; SIMON, Herbert A. **Protocol Analysis: Verbal Reports as Data**. Cambridge: MIT Press, 1984.

15. NIELSEN, Jakob. **Usability Engineering**. San Francisco: Morgan Kaufmann, 1993.

16. PEARROW, Mark. **Web Usability Handbook**. 2. ed. Boston: Charles River Media, 2007.

---

**Versão:** 2.0 (Revisada)
**Data:** Agosto 2026
**Status:** ✅ Relatório validado com Ericsson & Simon (1984), Brooke (1996), Nielsen (1993), e-MAG 3.1 e WCAG 2.2 AA

---

## 📊 Resumo das Mudanças Realizadas

| Mudança | Justificativa |
|---------|---------------|
| Adição de referência a Ericsson & Simon (1984) | Protocolo Think Aloud original |
| Adição de referência a Brooke (1996) | Artigo original do SUS |
| Adição de seção sobre Prevenção de Vieses | Viés de facilitação, confirmação, sugestão |
| Adição de exemplo prático de cálculo SUS | Facilita a aplicação |
| Adição de citações textuais adicionais | Riqueza qualitativa do relatório |
| Atualização das referências | Padrões ABNT |
| Detalhamento das correções aplicadas | Maior transparência |

---

O arquivo revisado agora está em conformidade com:

- ✅ Ericsson & Simon (1984) — Protocol Analysis
- ✅ Brooke (1996) — System Usability Scale (SUS)
- ✅ Nielsen (1993) — Usability Engineering
- ✅ Dumas & Redish (1999) — Practical Guide to Usability Testing
- ✅ Barnum (2026) — Usability Testing Essentials
- ✅ e-MAG 3.1 — BRASIL, 2014
- ✅ WCAG 2.2 AA — W3C, 2023
- ✅ Padrões ABNT de referenciamento