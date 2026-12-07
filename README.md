# Gestão de Espaços

Trabalho de Desenvolvimento de Aplicações II: sistema para cadastrar empresas, espaços, horários de funcionamento (disponibilidades), reservas e usuários.

- **Backend** (raiz do projeto): API em Node.js + Express + MongoDB, na porta 3000.
- **Frontend** (pasta `frontend/`): Next.js + React, na porta 3001.

## Requisitos

- Node.js 18 ou superior
- MongoDB rodando na própria máquina, na porta padrão (`mongodb://127.0.0.1:27017`). O banco `gestaoEspacos` é criado sozinho na primeira vez.

## Como rodar

São dois terminais: um para o backend e outro para o frontend.

### 1. Backend (terminal 1, na raiz do projeto)

```bash
npm install
cp .env.example .env
npm start
```

- O `.env` guarda a chave usada para gerar o token de login (`JWT_SECRET`). Ele não vai para o Git, então cada pessoa cria o seu a partir do `.env.example`. **Sem ele, o login dá erro.**
- Rode o `npm start` sempre na raiz do projeto, senão o `.env` não é encontrado.
- A API fica em http://localhost:3000 e a documentação (Swagger) em http://localhost:3000/api-docs.

### 2. Dados de exemplo (opcional, uma vez só)

Com o MongoDB rodando, na raiz do projeto:

```bash
node src/scripts/importCompanies.js
node src/scripts/importSpaces.js
node src/scripts/importAvailabilities.js
node src/scripts/importUsers.js
```

Os scripts usam os arquivos de `src/data/`. Rodar de novo não duplica nada: cada registro é atualizado pelo `id`.

### 3. Criar um usuário para entrar

Os usuários de exemplo não têm senha válida, então crie um administrador pela API:

1. Abra http://localhost:3000/api-docs.
2. Em **POST /users**, clique em *Try it out* e envie:

   ```json
   {
     "name": "Administrador",
     "email": "admin@teste.com",
     "password": "123456",
     "role": "ADMIN"
   }
   ```

### 4. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:3001 e entre com o usuário criado no passo 3.

O frontend procura a API em `http://localhost:3000`. Se a sua API estiver em outro endereço, copie `frontend/.env.local.example` para `frontend/.env.local` e ajuste `NEXT_PUBLIC_API_URL`.

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| `connect ECONNREFUSED 127.0.0.1:27017` ao rodar `npm start` | O MongoDB não está rodando. Inicie o serviço do MongoDB e tente de novo. |
| Login dá erro 500 ou aparece `secretOrPrivateKey must have a value` | Falta o arquivo `.env` na raiz do projeto. Veja o passo 1. |
| O frontend parou de funcionar depois de um `git pull` | Apague a pasta `frontend/.next` e rode `npm run dev` de novo. Ela é só cache do Next e é recriada. Se o pull trouxe dependências novas, rode `npm install` dentro de `frontend/` também. |
| Ainda existe uma pasta `src/frontend` no seu computador | É uma cópia antiga do frontend que saiu do projeto. O Git apaga os arquivos dela, mas as pastas `node_modules` e `.next` ficam para trás. Pode apagar `src/frontend` inteira: o frontend atual é a pasta `frontend/`. |
| Arquivos `.ts` com erro dentro de `.next/types` no VS Code | São gerados automaticamente pelo Next. O projeto não usa TypeScript: pode ignorar ou apagar a pasta `.next`. |

## Estrutura

```
.
├── server.js            # entrada da API (porta 3000)
├── swagger.js           # configuração da documentação
├── .env.example         # modelo do .env do backend
├── src/
│   ├── config/          # conexão com o MongoDB
│   ├── models/          # modelos do Mongoose
│   ├── routes/          # rotas da API
│   ├── scripts/         # importação dos dados de exemplo
│   └── data/            # dados de exemplo (JSON)
└── frontend/            # aplicação Next.js (detalhes em frontend/README.md)
```

## Cuidados com o Git

Nunca envie para o repositório as pastas `node_modules/` e `.next/` nem o arquivo `.env`. Elas já estão no `.gitignore`. Se aparecerem no `git status`, não faça commit delas.
