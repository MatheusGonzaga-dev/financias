# 💰 Sistema de Controle Financeiro

Sistema completo e profissional de controle financeiro desenvolvido com React, TypeScript, Node.js e Supabase.

## 🚀 Tecnologias

### Frontend
- **React 18** com TypeScript
- **Vite** - Build tool rápido
- **Tailwind CSS** - Estilização moderna e responsiva
- **React Router** - Navegação
- **Recharts** - Gráficos e visualizações
- **Lucide React** - Ícones
- **Supabase Client** - Autenticação e banco de dados

### Backend
- **Node.js** com TypeScript
- **Express** - Framework web
- **Supabase** - Banco de dados PostgreSQL e autenticação
- **Zod** - Validação de dados
- **Helmet** - Segurança
- **CORS** - Controle de acesso

## 📋 Funcionalidades

- ✅ **Dashboard** com resumo financeiro e gráficos
- 💸 **Contas a Pagar** - Controle de despesas
- 💰 **Receitas** - Registro de entradas
- 🏷️ **Categorias** - Organização personalizada
- 🎯 **Metas Financeiras** - Acompanhamento de objetivos
- 📊 **Gráficos e Relatórios** - Visualização de dados
- 🔒 **Autenticação** - Login seguro com Supabase
- 📱 **Responsivo** - Funciona em todos os dispositivos

## 🛠️ Instalação

### Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase (gratuita)

### 1. Clone o repositório

```bash
git clone <seu-repositorio>
cd financias
```

### 2. Configurar o Supabase

1. Acesse [supabase.com](https://supabase.com) e crie uma conta
2. Crie um novo projeto
3. Vá em **SQL Editor** e execute o script `supabase-schema.sql` para criar as tabelas
4. Em **Settings > API**, copie:
   - Project URL
   - anon/public key
   - service_role key (para o backend)

### 3. Instalar Frontend

```bash
cd frontend
npm install
```

Crie o arquivo `.env` na pasta `frontend`:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
VITE_API_URL=http://localhost:5000/api
```

### 4. Instalar Backend

```bash
cd ../backend
npm install
```

Crie o arquivo `.env` na pasta `backend`:

```env
PORT=5000
NODE_ENV=development

# Supabase
SUPABASE_URL=sua_url_do_supabase
SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
SUPABASE_SERVICE_KEY=sua_chave_de_servico_do_supabase

# CORS
FRONTEND_URL=http://localhost:3000
```

## 🚀 Executar o Projeto

### Desenvolvimento

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Servidor rodará em http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Aplicação rodará em http://localhost:3000

### Produção

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📁 Estrutura do Projeto

```
financias/
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── contexts/        # Context API (Auth)
│   │   ├── lib/             # Configurações (Supabase)
│   │   ├── pages/           # Páginas da aplicação
│   │   ├── App.tsx          # Componente principal
│   │   └── main.tsx         # Entry point
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── routes/          # Rotas da API
│   │   ├── middleware/      # Middlewares (Auth)
│   │   ├── lib/             # Configurações (Supabase)
│   │   └── index.ts         # Server
│   ├── package.json
│   └── tsconfig.json
│
└── supabase-schema.sql      # Schema do banco de dados
```

## 🎨 Capturas de Tela

### Dashboard
- Resumo financeiro do mês
- Gráficos de evolução mensal
- Despesas por categoria
- Indicadores de saldo

### Contas a Pagar
- Lista de despesas mensais
- Filtro por mês/ano
- Status de pagamento (Pago/Pendente/Atrasado)
- Categorização de despesas

### Receitas
- Registro de entradas
- Filtro por período
- Categorização

### Categorias
- Criação de categorias personalizadas
- Cores customizáveis
- Separação entre despesas e receitas

### Metas
- Definição de objetivos financeiros
- Acompanhamento de progresso
- Indicadores visuais

## 🔐 Segurança

- ✅ Row Level Security (RLS) habilitado no Supabase
- ✅ Autenticação JWT
- ✅ Validação de dados com Zod
- ✅ Helmet para proteção de headers
- ✅ Rate limiting
- ✅ CORS configurado

## 📝 API Endpoints

### Autenticação
Gerenciada pelo Supabase Auth

### Contas a Pagar
- `GET /api/contas-pagar` - Listar contas
- `POST /api/contas-pagar` - Criar conta
- `PUT /api/contas-pagar/:id` - Atualizar conta
- `DELETE /api/contas-pagar/:id` - Deletar conta

### Receitas
- `GET /api/receitas` - Listar receitas
- `POST /api/receitas` - Criar receita
- `PUT /api/receitas/:id` - Atualizar receita
- `DELETE /api/receitas/:id` - Deletar receita

### Categorias
- `GET /api/categorias` - Listar categorias
- `POST /api/categorias` - Criar categoria
- `PUT /api/categorias/:id` - Atualizar categoria
- `DELETE /api/categorias/:id` - Deletar categoria

### Metas
- `GET /api/metas` - Listar metas
- `POST /api/metas` - Criar meta
- `PUT /api/metas/:id` - Atualizar meta
- `DELETE /api/metas/:id` - Deletar meta

### Dashboard
- `GET /api/dashboard/resumo` - Resumo financeiro
- `GET /api/dashboard/despesas-por-categoria` - Despesas agrupadas
- `GET /api/dashboard/evolucao-mensal` - Histórico de 6 meses

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📄 Licença

Este projeto está sob a licença MIT.

## 👨‍💻 Autor

Desenvolvido com 💙 para facilitar o controle financeiro pessoal.

---

**Dica:** Após o primeiro login, o sistema criará automaticamente categorias padrão para você começar a usar imediatamente!

