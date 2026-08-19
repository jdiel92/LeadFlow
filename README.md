# 🚀 LeadFlow

Sistema de gerenciamento e distribuição automática de leads desenvolvido
para resolver um problema real de equipes comerciais: organizar e
distribuir novos contatos entre vendedores de forma equilibrada e
rastreável.

O projeto nasceu de uma necessidade prática no setor de vendas e também
faz parte do meu desenvolvimento profissional como Desenvolvedor Web
Júnior, aplicando conceitos de desenvolvimento Full Stack em uma solução
voltada a um cenário real.

------------------------------------------------------------------------

## 💡 O problema

Em operações comerciais, leads provenientes de anúncios e outros canais
podem acabar sendo distribuídos manualmente, causando:

-   concentração de oportunidades em um único vendedor;
-   demora no atendimento;
-   dificuldade para acompanhar a origem dos contatos;
-   falta de histórico;
-   distribuição desigual entre vendedores.

O **LeadFlow** busca automatizar e organizar esse processo.

------------------------------------------------------------------------

## ⚙️ Como funciona

O sistema trabalha com vendedores cadastrados e uma lógica de
distribuição para definir quem deve receber o próximo lead.

``` text
Novo Lead
    ↓
LeadFlow
    ↓
Vendedores ativos
    ↓
Fila de distribuição
    ↓
Vendedor responsável
```

Exemplo de distribuição:

``` text
Lead 01 → Vendedor 1
Lead 02 → Vendedor 2
Lead 03 → Vendedor 1
Lead 04 → Vendedor 2
```

A proposta é manter uma distribuição previsível e equilibrada entre os
vendedores disponíveis.

------------------------------------------------------------------------

## ✨ Funcionalidades

Entre as funcionalidades trabalhadas no projeto estão:

-   📊 Dashboard de acompanhamento
-   👥 Cadastro de vendedores
-   ✏️ Edição de vendedores
-   🗑️ Exclusão de vendedores
-   🟢 Controle de vendedores ativos
-   🔄 Lógica de distribuição de leads
-   📋 Histórico de leads
-   🕒 Organização do histórico por data e hora
-   🔎 Identificação da origem do lead
-   📈 Indicadores e gráficos
-   🗄️ Persistência de dados
-   🔌 Comunicação entre frontend e backend

------------------------------------------------------------------------

## 🛠️ Tecnologias

### Frontend

-   React
-   JavaScript
-   HTML
-   CSS

### Backend

-   Node.js
-   Express
-   API REST

### Banco de dados

-   SQLite

### Versionamento

-   Git
-   GitHub

------------------------------------------------------------------------

## 🧠 Conceitos aplicados

Durante o desenvolvimento são trabalhados conceitos como:

-   Componentização com React
-   Gerenciamento de estado
-   Consumo de APIs
-   Criação de API REST
-   CRUD
-   Persistência de dados
-   Integração entre frontend e backend
-   Lógica de distribuição de leads
-   Tratamento de erros
-   Organização de componentes
-   Versionamento com Git

------------------------------------------------------------------------

## 📁 Estrutura

A estrutura do projeto é separada entre frontend e backend.

``` text
LeadFlow/
│
├── src/
│   ├── components/
│   └── ...
│
├── backend/
│   └── ...
│
├── public/
├── package.json
└── README.md
```

> A estrutura poderá sofrer alterações conforme o projeto evolui.

------------------------------------------------------------------------

## 🖼️ Screenshots

Esta seção será atualizada com imagens do dashboard e das principais
funcionalidades do sistema.


<img width="1536" height="1024" alt="image" src="https://github.com/user-attachments/assets/482d5a3b-b466-4699-8dd5-d213b66ea035" />

```

------------------------------------------------------------------------

## 🚀 Executando localmente

Clone o repositório:

``` bash
git clone URL_DO_REPOSITORIO
cd LeadFlow
```

Instale as dependências do frontend:

``` bash
npm install
```

Inicie o frontend conforme os scripts definidos no projeto:

``` bash
npm run dev
```

Para o backend:

``` bash
cd backend
npm install
```

Em seguida, execute o script de inicialização definido no `package.json`
do backend.

> Os comandos poderão ser ajustados conforme a configuração final do
> projeto.

------------------------------------------------------------------------

## 🎯 Objetivo

O LeadFlow não nasceu apenas como exercício de programação.

A ideia surgiu de uma necessidade observada em uma operação comercial
real: encontrar uma maneira mais eficiente de distribuir oportunidades
entre vendedores.

O projeto está sendo utilizado para transformar esse problema em uma
aplicação funcional enquanto aprofundo conhecimentos em desenvolvimento
Web Full Stack.

------------------------------------------------------------------------

## 🔗 Ecossistema LeadFlow

A ideia original também deu origem a outras soluções experimentais
relacionadas ao mesmo problema:

### LeadFlow Lite

Versão enxuta voltada à distribuição de acessos para atendimento via
WhatsApp.

### LeadFlow Central

Projeto em evolução voltado à centralização e distribuição de
atendimentos provenientes do WhatsApp.

Cada solução possui objetivo e arquitetura próprios.

------------------------------------------------------------------------

## 🚧 Status

**Em desenvolvimento.**

O projeto está sendo construído de forma incremental, com
funcionalidades sendo implementadas, testadas e aprimoradas.

------------------------------------------------------------------------

## 👨‍💻 Autor

### José Julian Freitas Diel

**Desenvolvedor Web Júnior**

`JavaScript` `React` `Node.js` `Express` `APIs REST` `SQL` `Git`
`GitHub`

GitHub:\
https://github.com/JulianDiel

LinkedIn:\
https://www.linkedin.com/in/julian-diel-654331389/

------------------------------------------------------------------------

## 📄 Licença

Projeto desenvolvido para fins de estudo, portfólio e evolução
profissional.

------------------------------------------------------------------------

⭐ Se o projeto foi útil ou interessante para você, considere deixar uma
estrela no repositório.
