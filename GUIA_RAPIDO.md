# 🚀 Guia Rápido de Instalação

## Passo 1: Configurar Supabase (5 minutos)

1. Acesse [supabase.com](https://supabase.com) e crie uma conta
2. Crie um novo projeto
3. Vá em **SQL Editor** e execute o arquivo `supabase-schema.sql`
4. Copie as credenciais em **Settings > API**

## Passo 2: Configurar Backend (2 minutos)

```bash
cd backend
npm install
```

Crie o arquivo `backend/.env`:
```env
PORT=5000
NODE_ENV=development
SUPABASE_URL=sua_url_aqui
SUPABASE_ANON_KEY=sua_key_aqui
SUPABASE_SERVICE_KEY=sua_service_key_aqui
FRONTEND_URL=http://localhost:3000
```

## Passo 3: Configurar Frontend (2 minutos)

```bash
cd frontend
npm install
```

Crie o arquivo `frontend/.env`:
```env
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_key_aqui
VITE_API_URL=http://localhost:5000/api
```

## Passo 4: Executar (1 minuto)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Passo 5: Usar! 🎉

1. Abra http://localhost:3000
2. Crie sua conta
3. Comece a controlar suas finanças!

---

**Problemas?** Veja o arquivo `SETUP_SUPABASE.md` para instruções detalhadas.

