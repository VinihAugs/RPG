# 🔐 Configuração do Google OAuth

Este documento explica como configurar o login com Google no projeto RPG.

## 📋 Pré-requisitos

1. Conta Google
2. Acesso ao Google Cloud Console

## 🚀 Passo a Passo

### 1. Criar Projeto no Google Cloud Console

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative a API "Google+ API" ou "Google Identity Services"

### 2. Configurar OAuth 2.0

1. Vá para "APIs & Services" > "Credentials"
2. Clique em "Create Credentials" > "OAuth 2.0 Client IDs"
3. Configure o tipo de aplicação como "Web application"
4. Adicione as URLs autorizadas:
   - **Authorized JavaScript origins**: 
     - `http://localhost:8080`
     - `http://localhost:8081`
     - `http://localhost:8082`
     - `http://localhost:8083`
     - `http://localhost:8084`
     - `http://localhost:8085`
   - **Authorized redirect URIs**: 
     - `http://localhost:8080`
     - `http://localhost:8081`
     - `http://localhost:8082`
     - `http://localhost:8083`
     - `http://localhost:8084`
     - `http://localhost:8085`

### 3. Configurar Variáveis de Ambiente

#### Frontend (apps/frontend/.env)
```env
VITE_GOOGLE_CLIENT_ID=seu_client_id_aqui
```

#### Backend (apps/backend/.env)
```env
GOOGLE_CLIENT_ID=seu_client_id_aqui
```

### 4. Testar a Configuração

1. Inicie o backend: `npm run dev:backend`
2. Inicie o frontend: `npm run dev:frontend`
3. Acesse: http://localhost:8080
4. Clique no botão "Entrar com Google"

## 🔧 Estrutura Implementada

### Frontend
- **Hook**: `useGoogleAuth.ts` - Gerencia a autenticação com Google
- **Componente**: `Auth.tsx` - Interface de login com botão do Google
- **API**: `api.ts` - Método `loginWithGoogle()`

### Backend
- **Rota**: `/api/auth/google` - Endpoint para login com Google
- **Modelo**: `User.js` - Campo `googleId` adicionado
- **Validação**: Verificação do token JWT do Google

## 🛡️ Segurança

- Token JWT do Google é verificado no backend
- Usuários são criados automaticamente se não existirem
- Senha não é obrigatória para usuários do Google
- Campo `googleId` é único e esparso

## 🐛 Troubleshooting

### Erro: "Missing required parameter: client_id"
- **Causa**: A variável de ambiente não está sendo carregada
- **Solução**: 
  1. Verifique se o arquivo `.env` existe em `apps/frontend/.env`
  2. Confirme se a variável `VITE_GOOGLE_CLIENT_ID` está definida
  3. Reinicie o servidor de desenvolvimento
  4. Verifique o console do navegador para ver se a variável está sendo carregada

### Erro: "Google Client ID not configured"
- Verifique se as variáveis de ambiente estão configuradas
- Reinicie os servidores após alterar as variáveis

### Erro: "Invalid token"
- Verifique se o Client ID está correto
- Confirme se as URLs autorizadas estão configuradas no Google Cloud Console

### Botão do Google não aparece
- Verifique se o script do Google está carregando
- Confirme se o Client ID está configurado no frontend
- Verifique se não há erros no console do navegador

### Erro: "Access blocked: authorization error"
- Verifique se as URLs autorizadas no Google Cloud Console incluem a porta correta
- Adicione todas as portas possíveis (8080-8085) nas URLs autorizadas

## 📚 Recursos Adicionais

- [Google Identity Services](https://developers.google.com/identity/gsi/web)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
