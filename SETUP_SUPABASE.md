# 🔧 Configuração do Supabase

Guia passo a passo para configurar o Supabase para o sistema de controle financeiro.

## 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "Start your project"
3. Crie uma conta (se ainda não tiver)
4. Clique em "New Project"
5. Preencha:
   - **Name**: Financias (ou nome de sua preferência)
   - **Database Password**: Crie uma senha forte (GUARDE ELA!)
   - **Region**: Escolha a região mais próxima (South America - São Paulo recomendado)
6. Clique em "Create new project"

⏳ Aguarde alguns minutos enquanto o Supabase provisiona seu banco de dados.

## 2. Criar as Tabelas

1. No painel do Supabase, vá em **SQL Editor** (ícone de código no menu lateral)
2. Clique em "New Query"
3. Copie TODO o conteúdo do arquivo `supabase-schema.sql` deste projeto
4. Cole no editor SQL
5. Clique em "Run" (ou pressione Ctrl+Enter)

✅ Você verá mensagens de sucesso indicando que as tabelas foram criadas.

## 3. Verificar as Tabelas

1. Vá em **Table Editor** no menu lateral
2. Você deve ver as seguintes tabelas:
   - `profiles` - Perfis de usuários
   - `categorias` - Categorias de despesas e receitas
   - `contas_pagar` - Contas a pagar
   - `receitas` - Receitas
   - `metas` - Metas financeiras

## 4. Obter as Credenciais

1. Vá em **Settings** > **API** no menu lateral
2. Copie os seguintes valores:

### Project URL
```
https://xxxxxxxxxxxxx.supabase.co
```

### API Keys

**anon/public** (para frontend e backend):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**service_role** (APENAS para backend - NUNCA exponha no frontend):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 5. Configurar Variáveis de Ambiente

### Frontend (.env)

Crie o arquivo `frontend/.env`:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_API_URL=http://localhost:5000/api
```

### Backend (.env)

Crie o arquivo `backend/.env`:

```env
PORT=5000
NODE_ENV=development

SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

FRONTEND_URL=http://localhost:3000
```

## 6. Configurar Autenticação

1. Vá em **Authentication** > **Providers**
2. Certifique-se de que **Email** está habilitado
3. (Opcional) Configure provedores sociais (Google, GitHub, etc.)

### Configurações de Email (Opcional mas Recomendado)

1. Vá em **Authentication** > **Email Templates**
2. Personalize os templates de:
   - Confirmação de email
   - Recuperação de senha
   - Email de convite

### Configurar URL de Redirecionamento

1. Vá em **Authentication** > **URL Configuration**
2. Em **Site URL**, adicione: `http://localhost:3000`
3. Em **Redirect URLs**, adicione:
   - `http://localhost:3000/**`
   - Seu domínio de produção quando implantar

## 7. Verificar Row Level Security (RLS)

O script SQL já configurou as políticas de RLS, mas você pode verificar:

1. Vá em **Authentication** > **Policies**
2. Selecione cada tabela e verifique se as políticas estão ativas
3. Cada tabela deve ter políticas para:
   - SELECT (visualizar)
   - INSERT (criar)
   - UPDATE (atualizar)
   - DELETE (deletar)

✅ As políticas garantem que cada usuário veja apenas seus próprios dados!

## 8. Testar a Conexão

Após configurar tudo:

1. Inicie o backend: `cd backend && npm run dev`
2. Inicie o frontend: `cd frontend && npm run dev`
3. Acesse http://localhost:3000
4. Crie uma conta de teste
5. Faça login

## 9. Primeiros Passos Após Login

Ao fazer o primeiro login, o sistema automaticamente:

✅ Cria seu perfil na tabela `profiles`
✅ Adiciona categorias padrão (Alimentação, Transporte, Moradia, Saúde, etc.)

Agora você pode:

1. Adicionar suas receitas mensais
2. Cadastrar suas contas a pagar
3. Criar metas financeiras
4. Visualizar o dashboard com gráficos

## 🔒 Segurança

### ⚠️ IMPORTANTE - Nunca exponha:

- ❌ `service_role` key no frontend
- ❌ Senha do banco de dados
- ❌ Arquivo `.env` no Git (já está no .gitignore)

### ✅ Boas Práticas:

- Use variáveis de ambiente diferentes para desenvolvimento e produção
- Nunca commite arquivos `.env`
- Use sempre HTTPS em produção
- Configure CORS adequadamente
- Monitore o uso da API no dashboard do Supabase

## 📊 Monitoramento

No Supabase Dashboard você pode:

1. **Database** - Ver tamanho e uso do banco
2. **Auth** - Quantidade de usuários
3. **API** - Requisições por dia
4. **Logs** - Logs de erros e atividades

## 🚀 Deploy em Produção

Quando for fazer deploy:

1. Crie variáveis de ambiente de produção
2. Atualize as URLs de redirecionamento no Supabase
3. Configure domínio personalizado
4. Habilite SSL/HTTPS
5. Configure backup automático (disponível em planos pagos)

## 🆘 Problemas Comuns

### Erro: "Invalid API key"
- Verifique se copiou as chaves corretamente
- Certifique-se de usar `anon` key no frontend
- Use `service_role` APENAS no backend

### Erro: "Row Level Security"
- Execute o script `supabase-schema.sql` completamente
- Verifique se as políticas estão habilitadas
- Confirme que está logado ao fazer requisições

### Erro de CORS
- Verifique se a URL do frontend está correta no backend
- Confirme a configuração de CORS no Express

### Categorias não criadas automaticamente
- Verifique se o código em `AuthContext.tsx` está correto
- Confirme se a tabela `categorias` existe
- Veja os logs do navegador para erros

## 📞 Suporte

- [Documentação do Supabase](https://supabase.com/docs)
- [Discord do Supabase](https://discord.supabase.com)
- [Stack Overflow - Tag Supabase](https://stackoverflow.com/questions/tagged/supabase)

---

Pronto! Seu sistema de controle financeiro está configurado e pronto para uso! 🎉

