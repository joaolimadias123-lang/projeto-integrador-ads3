====================================================================

PROJETO INTEGRADOR EXTENSIONISTA – ADS 3 (3º TERMO)

Sistema de Gestão para Clínica Veterinária (VetCare)

====================================================================



Autor: João Vitor Lima Dias

RA: 1484308-22

Curso: Análise e Desenvolvimento de Sistemas

Disciplina: Projeto Integrador Extensionista – ADS 3



--------------------------------------------------------------------

1. VISÃO GERAL DO PROJETO

--------------------------------------------------------------------

O VetCare é uma aplicação web fullstack desenvolvida para atender às

necessidades operacionais e gerenciais de uma clínica veterinária.

O sistema permite o cadastro e edição de pacientes (animais) e seus

respectivos tutores, o agendamento e registro de serviços clínicos

(consultas, exames, cirurgias e vacinações), o controle de status de

atendimento em tempo real, a consulta de histórico clínico individual

e a análise gerencial por meio de um Dashboard interativo.



--------------------------------------------------------------------

2. ARQUITETURA E TECNOLOGIAS UTILIZADAS

--------------------------------------------------------------------

- Front-end: HTML5, CSS3, JavaScript (ES6+) e Chart.js (via CDN)

- Back-end / API REST: Node.js com framework Express

- Banco de Dados: PostgreSQL (hospedado em nuvem no Supabase)

- Hospedagem da Aplicação: Render (Web Service)



--------------------------------------------------------------------

3. ESTRUTURA DE DIRETÓRIOS DO PACOTE

--------------------------------------------------------------------

ra1484308-22.zip/

├── frontend/

│   ├── index.html       # Estrutura das abas e modais da interface

│   ├── style.css        # Estilização responsiva e identidade visual

│   └── script.js        # Consumo da API, filtros e gráficos

├── backend/

│   ├── server.js        # Servidor Express e rotas da API REST

│   └── package.json     # Dependências e scripts de inicialização

├── database/

│   └── schema.sql       # Script SQL de criação das tabelas

├── documentacao.pdf     # Documentação técnica e prints das telas

└── README.txt           # Este arquivo de instruções



--------------------------------------------------------------------

4. INSTRUÇÕES PARA EXECUÇÃO LOCAL

--------------------------------------------------------------------

Pré-requisitos:

- Node.js (versão 18 ou superior) instalado.

- Instância PostgreSQL ativa (local ou Supabase).



Passo 1 — Instalar dependências do Back-end:

Abra o terminal dentro da pasta "backend/" e execute:

    npm install



Passo 2 — Configurar a conexão com o Banco de Dados:

Crie um arquivo ".env" dentro da pasta "backend/" (ou defina a

variável de ambiente no sistema) contendo a string de conexão:

    DATABASE_URL=postgresql://usuario:senha@host:porta/banco



(Caso o banco esteja vazio, execute o script "database/schema.sql"

para criar as tabelas "animais" e "servicos".)



Passo 3 — Iniciar o servidor:

Ainda dentro da pasta "backend/", execute:

    node server.js



Passo 4 — Acessar a aplicação:

Abra o navegador e acesse:

    http://localhost:3000



--------------------------------------------------------------------

5. AMBIENTE ONLINE (PRODUÇÃO)

--------------------------------------------------------------------

A aplicação encontra-se implantada e operacional em nuvem no endereço:

https://https-vetcare-clinica-onrender-com-https.onrender.com



====================================================================
