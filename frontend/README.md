# Frontend — Gestão de Espaços

Frontend em Next.js/React integrado à API Express fornecida no projeto.

## Requisitos
- Node.js 18 ou superior
- API do projeto em execução na porta 3000

## Instalação e execução
1. Entre na pasta `frontend`.
2. Instale as dependências: `npm install`.
3. Copie `.env.local.example` para `.env.local` (ajuste `NEXT_PUBLIC_API_URL` se necessário).
4. Suba a API primeiro (na raiz do projeto: `node server.js`, porta 3000).
5. Inicie o frontend: `npm run dev` (já configurado para a porta 3001).
6. Acesse http://localhost:3001.

## Estrutura de pastas
```
frontend/
├── app/
│   ├── layout.jsx              # layout raiz
│   ├── page.jsx                # redireciona para /login
│   ├── globals.css
│   ├── login/page.jsx          # página de Login
│   └── admin/
│       ├── layout.jsx          # proteção (token) + menu lateral
│       ├── page.jsx            # página Admin (visão geral e atalhos)
│       ├── empresas/page.jsx   # Cadastro de Empresas
│       ├── espacos/page.jsx    # Cadastro de Espaços
│       ├── disponibilidades/page.jsx
│       ├── reservas/page.jsx
│       └── usuarios/page.jsx   # Cadastro de Usuários
├── src/
│   ├── api.js                  # instância do Axios (baseURL + token)
│   ├── resources.js            # campos, colunas e endpoint de cada entidade
│   └── components/
│       ├── NavAdmin.jsx        # menu do Admin
│       ├── CrudPage.jsx        # listagem + ações (detalhes, alterar, apagar)
│       ├── RecordForm.jsx      # modal de cadastro/alteração
│       └── RecordDetails.jsx   # modal de detalhes (GET /:id)
├── jsconfig.json               # alias de import "@/"
└── next.config.js
```

## Integração
- Login: `POST /auth/login`, armazena JWT e usuário no localStorage.
- Empresas: `/company`
- Espaços: `/spaces`
- Disponibilidades: `/disponibilidades`
- Reservas: `/bookings`
- Usuários: `/users`

Os cadastros usam GET, POST, PUT e DELETE com o ID retornado pela API. O frontend não cria IDs: a API é responsável pela geração dos identificadores.

## Observações
- O frontend mantém os nomes de campos do backend (`corporate_name`, `space_id`, `start_datetime`, etc.).
- O formulário de usuário envia `password` apenas na criação, conforme a rota de cadastro que faz o hash no servidor.
- A rota de login utiliza `email` e `password` e espera `token` e `usuario` na resposta.
- A proteção visual das páginas administrativas verifica a existência do token no navegador. As rotas do backend fornecido não foram modificadas.
