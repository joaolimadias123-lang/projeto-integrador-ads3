PROJETO INTEGRADOR EXTENSIONISTA – ADS 3
Sistema Web: VetCare - Gestão de Clínica Veterinária
Aluno: João Vitor Lima Dias
RA: XXXXXX

==================================================
ESTRUTURA DO PROJETO
==================================================
- frontend/       -> Interface web (HTML5, CSS3 e JavaScript)
- backend/        -> API REST desenvolvida em Node.js com Express
- database/       -> Script SQL (schema.sql) e banco de dados SQLite (clinica.db)
- documentacao.pdf -> Documentação técnica e capturas de tela do sistema

==================================================
COMO EXECUTAR O SISTEMA LOCALMENTE
==================================================
Pré-requisito: Ter o Node.js instalado na máquina.

1. Abra o terminal na pasta "backend":
   cd backend

2. Instale as dependências do projeto (caso ainda não estejam instaladas):
   npm install

3. Inicie o servidor da API:
   node server.js
   (O servidor iniciará em http://localhost:3000)

4. Abra a interface web:
   Acesse a pasta "frontend" e abra o arquivo "index.html" em qualquer navegador web
   (ou utilize a extensão Live Server no VS Code).