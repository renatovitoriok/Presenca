# Controle de Presença - PostgreSQL (Neon) + Node.js + Bootstrap

Projeto pronto para rodar localmente ou em servidor.

## Estrutura
- backend/ -> API Node.js (Express) usando `pg`
- frontend/ -> HTML + Bootstrap + scripts.js

## Passos para rodar localmente (Windows)
1. Instale Node.js (v16+).
2. No Neon (ou seu PostgreSQL), crie o banco e rode `backend/sql/init.sql` para criar as tabelas.
3. No Neon pegue a connection string (DATABASE_URL) ou configure variáveis.
4. No terminal:

    cd backend
    npm install
    set DATABASE_URL=postgresql://usuario:senha@host:5432/ala_presenca
    node server.js

5. Abra `frontend/index.html` no navegador (ou sirva via servidor estático).

## Observações
- Ajuste `frontend/scripts.js` variável API para apontar para seu backend (URL pública) quando fizer deploy.
- A API tem endpoints:
  - GET /pessoas
  - GET /eventos
  - GET /frequencias?evento_id=ID
  - PUT /frequencias  (body: { pessoa_id, evento_id, presente })
  - POST /frequencias/generate-for-event (body: { evento_id })
  - GET /presencas-dia

## Deploy
Pode subir backend em Render, Railway ou Vercel (serverless). Frontend pode ficar em GitHub Pages ou servido junto.
# Presenca
