# 🗄️ Configuração do MongoDB Atlas

## 📋 String de Conexão

Sua string de conexão do MongoDB Atlas:
```
mongodb+srv://arcane-registry-cluster:J3sus1008@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster
```

✅ **CONFIGURADO E FUNCIONANDO!**

## 🔧 Passos para Configurar

### ✅ Configuração Concluída!

**Status**: MongoDB Atlas configurado e funcionando!

**Dados migrados**:
- ✅ 12 classes
- ✅ 14 raças  
- ✅ 27 atributos de raça
- ✅ 14 habilidades de raça

**APIs testadas**:
- ✅ `/api/classes` - Funcionando
- ✅ `/api/races` - Funcionando

## 🚀 Configuração para Deploy

### Render (Backend)
Adicione estas variáveis de ambiente:
```
MONGODB_URI=mongodb+srv://arcane-registry-cluster:J3sus1008@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster
JWT_SECRET=seu_jwt_secret_super_seguro_aqui_2024
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://arcane-registry.vercel.app
GOOGLE_CLIENT_ID=565598324080-fc5ub11udaf50ufpih7483kd2r0epic9.apps.googleusercontent.com
```

### Vercel (Frontend)
Adicione estas variáveis de ambiente:
```
VITE_API_URL=https://arcane-registry-backend.onrender.com
VITE_GOOGLE_CLIENT_ID=565598324080-fc5ub11udaf50ufpih7483kd2r0epic9.apps.googleusercontent.com
```

## 🔒 Segurança

⚠️ **IMPORTANTE**: Nunca commite a senha real no Git!

- Use variáveis de ambiente nos serviços de deploy
- Mantenha a senha local apenas no seu `config.env`
- Use `.env.example` como template

## 📊 Dados Exportados

Os seguintes dados foram exportados e estão prontos para importação:
- ✅ **Classes**: 12 documentos
- ✅ **Raças**: 14 documentos  
- ✅ **Atributos de raça**: 27 documentos
- ✅ **Habilidades de raça**: 14 documentos

Arquivo: `data-export.json`
