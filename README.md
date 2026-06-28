# 🏛️ Prefeitura — Sistema de Acompanhamento de Metas
MVP desenvolvido designado a um desafio para estágio. Sistema finalizado visa em acompanhar as metas estratégicas municipais com o back-end em FastAPI e React para front-end
---

## 🗂️ Estrutura do Projeto

```
prefeitura/
├── backend/                  # API FastAPI
│   ├── app/
│   │   ├── core/
│   │   │   ├── database.py   # Configuração SQLAlchemy / SQLite
│   │   │   └── security.py   # JWT: geração, verificação, dependência
│   │   ├── models/
│   │   │   ├── user.py       # Model User (POO)
│   │   │   └── prefeitura.py # Models Secretaria, Meta, Acao + Enums
│   │   ├── schemas/
│   │   │   └── schemas.py    # Schemas Pydantic (validação I/O)
│   │   ├── routers/
│   │   │   ├── auth.py       # POST /auth/login, /auth/register, /auth/me
│   │   │   ├── secretarias.py
│   │   │   ├── metas.py
│   │   │   ├── acoes.py
│   │   │   └── dashboard.py  # GET /dashboard/ — estatísticas consolidadas
│   │   └── main.py           # App FastAPI + CORS + registro de routers
│   ├── seed.py               # Popula banco com dados de demonstração
│   └── requirements.txt
│
└── frontend/                 # React + TypeScript + Tailwind
    └── src/
        ├── api/
        │   ├── axios.ts      # Instância Axios com interceptor JWT
        │   ├── services.ts   # Funções de acesso à API (authService, etc.)
        │   └── types.ts      # Tipos TypeScript espelhando schemas do backend
        ├── context/
        │   └── AuthContext.tsx  # Login/logout global com React Context
        ├── components/
        │   ├── layout/Layout.tsx  # Sidebar + roteamento protegido
        │   └── ui/StatusBadge.tsx # Badges coloridos por status
        └── pages/
            ├── Login.tsx
            ├── Dashboard.tsx   # KPIs + gráficos Recharts + tabela de progresso
            ├── Secretarias.tsx # CRUD com modal
            ├── Metas.tsx       # CRUD + filtros por secretaria/status/busca
            └── Acoes.tsx       # CRUD + filtros por secretaria/meta/status
```

---

## ▶️ Como executar

### Pré-requisitos
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd prefeitura/backend

# 1. Instalar dependências
pip install -r requirements.txt

# 2. Popular banco com dados de demonstração
python seed.py

# 3. Iniciar API
uvicorn app.main:app --reload
```

API disponível em `http://localhost:8000`
Documentação interativa (Swagger): `http://localhost:8000/docs`

### Frontend

```bash
cd prefeitura/frontend

# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev
```

Frontend disponível em `http://localhost:5173`

**Credenciais padrão:** `admin` / `admin123`

---

## 🔐 Segurança — JWT

O fluxo de autenticação funciona assim:

1. `POST /auth/login` com `username` e `password` (form-urlencoded)
2. API valida credenciais, retorna `{ access_token, token_type, user }`
3. Frontend armazena token no `localStorage`
4. Interceptor Axios injeta `Authorization: Bearer <token>` em toda requisição
5. Rotas protegidas usam `Depends(get_current_user)` no FastAPI
6. Em caso de 401, interceptor redireciona para `/login` automaticamente

---

## 🧱 Modelagem — POO com SQLAlchemy

```
User          — usuários do sistema
  │
Secretaria    — secretarias municipais
  │
  └── Meta    — metas estratégicas (status: não iniciada / em andamento / concluída / cancelada)
        │
        └── Acao — ações concretas (responsável, prazo, status: pendente / em andamento / concluída / atrasada / cancelada)
```

Todos os models herdam de `Base` (declarative), usam `relationship()` com cascade delete e implementam `__repr__`.

---

## 📊 Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Cadastro de secretarias | CRUD completo com sigla e responsável |
| Cadastro de metas | CRUD vinculado à secretaria, com prazo e status |
| Cadastro de ações | CRUD com responsável, prazo e status próprios |
| Dashboard | KPIs, gráficos de pizza (status), barra (por secretaria), tabela de progresso |
| Filtros | Por secretaria, meta, status — em todas as listagens |
| Autenticação JWT | Login, rotas protegidas, logout, refresh automático |

---

## 🛠️ Stack Técnica

**Backend:** Python · FastAPI · SQLAlchemy ORM · SQLite · python-jose (JWT) · passlib/bcrypt · Pydantic v2

**Frontend:** React 18 · TypeScript · Vite · Tailwind CSS · Axios · React Router v6 · Recharts · Lucide React
