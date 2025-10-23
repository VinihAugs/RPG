# 🚀 Guia de Deploy - Arcane Registry

## 📋 Pré-requisitos

1. **MongoDB Atlas** (gratuito)
2. **Render** (para backend)
3. **Vercel** (para frontend)
4. **GitHub** (para versionamento)

## 🗄️ Configuração do MongoDB Atlas

### 1. Criar Conta
- Acesse: https://www.mongodb.com/atlas
- Crie uma conta gratuita
- Escolha o plano M0 (gratuito)

### 2. Criar Cluster
- **Nome**: `arcane-registry-cluster`
- **Provider**: AWS
- **Região**: `us-east-1` (mais próxima do Brasil)
- **Tier**: M0 Sandbox (gratuito)

### 3. Configurar Acesso
- **Database Access**:
  - Username: `arcane-registry-user`
  - Password: `[senha forte]`
  - Database User Privileges: `Read and write to any database`

- **Network Access**:
  - Adicione IP: `0.0.0.0/0` (permite acesso de qualquer lugar)

### 4. Obter String de Conexão
- Clique em "Connect" no seu cluster
- Escolha "Connect your application"
- Copie a connection string

**Sua string de conexão:**
```
mongodb+srv://arcane-registry-cluster:<db_password>@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster
```

## 🔄 Migração de Dados

### 1. Exportar Dados Locais
```bash
cd apps/backend
node scripts/migrateToAtlas.js
```

### 2. Atualizar Configuração
Edite `apps/backend/config.env`:
```env
# Substitua pela string de conexão do Atlas
MONGODB_URI=mongodb+srv://arcane-registry-cluster:<db_password>@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster
```

**⚠️ IMPORTANTE**: Substitua `<db_password>` pela senha real do seu usuário no MongoDB Atlas!

### 3. Importar para Atlas
```bash
node scripts/importToAtlas.js
```

## 🖥️ Deploy do Backend (Render)

### 1. Conectar GitHub
- Acesse: https://render.com
- Conecte sua conta GitHub
- Selecione o repositório do projeto

### 2. Criar Web Service
- **Name**: `arcane-registry-backend`
- **Environment**: `Node`
- **Build Command**: `cd apps/backend && npm install`
- **Start Command**: `cd apps/backend && npm start`

### 3. Configurar Variáveis de Ambiente
No Render, adicione:
```
MONGODB_URI=mongodb+srv://arcane-registry-user:<password>@arcane-registry-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=seu_jwt_secret_super_seguro_aqui_2024
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://arcane-registry.vercel.app
GOOGLE_CLIENT_ID=565598324080-fc5ub11udaf50ufpih7483kd2r0epic9.apps.googleusercontent.com
```

## 🌐 Deploy do Frontend (Vercel)

### 1. Conectar GitHub
- Acesse: https://vercel.com
- Conecte sua conta GitHub
- Selecione o repositório do projeto

### 2. Configurar Build
- **Framework Preset**: `Vite`
- **Root Directory**: `apps/frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### 3. Configurar Variáveis de Ambiente
No Vercel, adicione:
```
VITE_API_URL=https://arcane-registry-backend.onrender.com
VITE_GOOGLE_CLIENT_ID=565598324080-fc5ub11udaf50ufpih7483kd2r0epic9.apps.googleusercontent.com
```

## 🔧 Configurações Adicionais

### 1. Atualizar Google OAuth
No Google Cloud Console, adicione:
- **Authorized JavaScript origins**:
  - `https://arcane-registry.vercel.app`
- **Authorized redirect URIs**:
  - `https://arcane-registry.vercel.app`

### 2. Atualizar CORS
O backend já está configurado para aceitar requisições do frontend.

## 🧪 Testando o Deploy

### 1. Testar Backend
```bash
curl https://arcane-registry-backend.onrender.com/api/classes
curl https://arcane-registry-backend.onrender.com/api/races
```

### 2. Testar Frontend
- Acesse: `https://arcane-registry.vercel.app`
- Teste login/cadastro
- Teste criação de personagem

## 📝 Comandos Úteis

### Desenvolvimento Local
```bash
# Backend
cd apps/backend
npm run dev

# Frontend
cd apps/frontend
npm run dev
```

### Deploy
```bash
# Commit e push
git add .
git commit -m "Deploy: configuração para produção"
git push origin main
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **MongoDB Connection Error**:
   - Verifique a string de conexão
   - Confirme que o IP está liberado no Atlas

2. **CORS Error**:
   - Verifique se `FRONTEND_URL` está correto no backend

3. **Google OAuth Error**:
   - Confirme que as URLs estão adicionadas no Google Cloud Console

4. **Build Error**:
   - Verifique se todas as dependências estão no `package.json`
   - Confirme se os scripts de build estão corretos

## 📊 Monitoramento

### Render
- Dashboard: https://dashboard.render.com
- Logs em tempo real
- Métricas de performance

### Vercel
- Dashboard: https://vercel.com/dashboard
- Analytics
- Logs de deploy

### MongoDB Atlas
- Dashboard: https://cloud.mongodb.com
- Métricas de cluster
- Logs de conexão

## 🎉 Resultado Final

Após o deploy, você terá:
- **Frontend**: `https://arcane-registry.vercel.app`
- **Backend**: `https://arcane-registry-backend.onrender.com`
- **Database**: MongoDB Atlas (sempre online)
- **Autenticação**: Google OAuth funcionando
- **Dados**: Todas as classes e raças disponíveis

## 🔄 Atualizações Futuras

Para atualizar o projeto:
1. Faça as alterações localmente
2. Teste em desenvolvimento
3. Commit e push para GitHub
4. Render e Vercel farão deploy automático
