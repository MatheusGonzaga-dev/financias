# 🚀 Guia de Deploy

Este guia mostra como fazer deploy do sistema de controle financeiro em produção.

## Opções de Deploy

### Frontend (React + Vite)

#### Opção 1: Vercel (Recomendado) ⭐

1. Crie uma conta em [vercel.com](https://vercel.com)
2. Instale o Vercel CLI:
```bash
npm i -g vercel
```

3. Na pasta do frontend:
```bash
cd frontend
vercel
```

4. Configure as variáveis de ambiente no dashboard da Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` (URL do seu backend em produção)

5. Deploy automático a cada push no GitHub (opcional)

**Configuração adicional** - Crie `frontend/vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

#### Opção 2: Netlify

1. Acesse [netlify.com](https://netlify.com)
2. Conecte seu repositório GitHub
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Base directory: `frontend`

4. Adicione variáveis de ambiente no dashboard

**Configuração adicional** - Crie `frontend/netlify.toml`:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Opção 3: GitHub Pages

```bash
cd frontend
npm run build
npx gh-pages -d dist
```

### Backend (Node.js + Express)

#### Opção 1: Railway (Recomendado) ⭐

1. Acesse [railway.app](https://railway.app)
2. Crie um novo projeto
3. Conecte ao repositório GitHub
4. Configure:
   - Root directory: `backend`
   - Build command: `npm install && npm run build`
   - Start command: `npm start`

5. Adicione variáveis de ambiente:
   - `PORT` (Railway define automaticamente)
   - `NODE_ENV=production`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_KEY`
   - `FRONTEND_URL` (URL do frontend na Vercel/Netlify)

#### Opção 2: Render

1. Acesse [render.com](https://render.com)
2. Crie um novo Web Service
3. Conecte ao GitHub
4. Configure:
   - Environment: Node
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Root directory: `backend`

5. Adicione variáveis de ambiente

#### Opção 3: Heroku

```bash
# Instalar Heroku CLI
cd backend
heroku create nome-da-sua-app
heroku config:set NODE_ENV=production
heroku config:set SUPABASE_URL=...
heroku config:set SUPABASE_ANON_KEY=...
heroku config:set SUPABASE_SERVICE_KEY=...
heroku config:set FRONTEND_URL=...
git push heroku main
```

#### Opção 4: VPS (DigitalOcean, AWS, etc.)

```bash
# No servidor
git clone seu-repositorio
cd financias/backend
npm install
npm run build

# Usar PM2 para gerenciar o processo
npm install -g pm2
pm2 start dist/index.js --name financias-api
pm2 startup
pm2 save

# Configurar Nginx como proxy reverso
```

Exemplo de configuração Nginx:
```nginx
server {
    listen 80;
    server_name api.seudominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Checklist de Deploy

### Antes do Deploy

- [ ] Testou localmente em modo de produção
- [ ] Atualizou todas as dependências
- [ ] Configurou todas as variáveis de ambiente
- [ ] Testou a conexão com o Supabase
- [ ] Verificou se o RLS está ativo
- [ ] Atualizou URLs de redirecionamento no Supabase
- [ ] Criou backups do banco de dados
- [ ] Revisou configurações de CORS
- [ ] Testou em diferentes navegadores
- [ ] Testou responsividade

### Após o Deploy

- [ ] Verificou se o site está no ar
- [ ] Testou login e cadastro
- [ ] Testou todas as funcionalidades principais
- [ ] Verificou logs de erro
- [ ] Configurou monitoramento
- [ ] Configurou SSL/HTTPS
- [ ] Testou em dispositivos móveis
- [ ] Configurou domínio personalizado (opcional)
- [ ] Configurou analytics (opcional)
- [ ] Documentou URLs de produção

## Variáveis de Ambiente - Produção

### Frontend (.env.production)
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_API_URL=https://api.seudominio.com/api
```

### Backend (.env.production)
```env
PORT=5000
NODE_ENV=production

SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

FRONTEND_URL=https://seusite.vercel.app
```

## Configurações do Supabase para Produção

1. **Authentication > URL Configuration**
   - Site URL: `https://seusite.vercel.app`
   - Redirect URLs: `https://seusite.vercel.app/**`

2. **Authentication > Email Templates**
   - Personalize os templates de email
   - Configure seu domínio de email (opcional)

3. **Database > Backups**
   - Configure backups automáticos (planos pagos)
   - Ou faça backups manuais periódicos

4. **API > Settings**
   - Verifique limites de requisições
   - Configure auto-scaling se necessário

## SSL/HTTPS

A maioria das plataformas (Vercel, Netlify, Railway, Render) **fornecem SSL gratuito** automaticamente.

Para VPS, use Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d seudominio.com -d www.seudominio.com
```

## Monitoramento

### Logs

**Frontend (Vercel):**
- Dashboard > Logs
- Integração com Sentry (opcional)

**Backend (Railway/Render):**
- Dashboard > Logs
- Use `console.log` para debug

### Uptime Monitoring

Ferramentas recomendadas:
- [UptimeRobot](https://uptimerobot.com) (grátis)
- [Pingdom](https://www.pingdom.com)
- [StatusCake](https://www.statuscake.com)

### Performance

- [Google Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [GTmetrix](https://gtmetrix.com)
- [WebPageTest](https://www.webpagetest.org)

## Domínio Personalizado

### Frontend
1. Compre um domínio (Namecheap, GoDaddy, etc.)
2. Adicione registros DNS:
   - Para Vercel: Siga [docs.vercel.com/custom-domains](https://vercel.com/docs/custom-domains)
   - Para Netlify: Siga [docs.netlify.com/domains](https://docs.netlify.com/domains-https/custom-domains/)

### Backend
1. Crie um subdomínio: `api.seudominio.com`
2. Aponte para o IP/URL do serviço de backend
3. Configure SSL

## CI/CD

### GitHub Actions (Exemplo)

Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd frontend && npm ci
      - run: cd frontend && npm run build
      - uses: vercel/actions@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd backend && npm ci
      - run: cd backend && npm run build
      # Deploy específico da plataforma
```

## Custos Estimados

### Opção Gratuita (Hobby)
- **Vercel**: Grátis (frontend)
- **Railway**: $5/mês com $5 de crédito grátis (backend)
- **Supabase**: Grátis até 500MB de banco + 50.000 usuários
- **Total**: ~$0-5/mês

### Opção Profissional
- **Vercel Pro**: $20/mês
- **Railway Pro**: $20/mês
- **Supabase Pro**: $25/mês
- **Domínio**: $10/ano
- **Total**: ~$65/mês

## Troubleshooting

### Erro de CORS
- Verifique `FRONTEND_URL` no backend
- Confirme configuração de CORS no Express

### Erro 404 em rotas
- Configure redirects/rewrites (vercel.json ou netlify.toml)

### Erro de conexão com Supabase
- Verifique as variáveis de ambiente
- Confirme se as chaves estão corretas
- Verifique URLs de redirecionamento

### Build falha
- Verifique erros de TypeScript
- Confirme todas as dependências instaladas
- Veja logs de build na plataforma

## Suporte

- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)
- [Supabase Docs](https://supabase.com/docs)
- [Stack Overflow](https://stackoverflow.com)

---

**Parabéns! 🎉** Seu sistema de controle financeiro está no ar!

Não esqueça de:
1. Configurar backups
2. Monitorar uptime
3. Verificar logs regularmente
4. Atualizar dependências
5. Fazer testes regulares

