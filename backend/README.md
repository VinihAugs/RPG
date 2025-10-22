# RPG Backend - MongoDB

Backend para o sistema de gerenciamento de fichas de RPG usando Node.js, Express e MongoDB.

## 🚀 Funcionalidades

- **Autenticação JWT**: Sistema completo de login/registro
- **Gerenciamento de Personagens**: CRUD completo para fichas de D&D 5e
- **Validação de Dados**: Validação robusta com express-validator
- **Segurança**: Helmet, CORS, Rate Limiting
- **MongoDB**: Banco de dados NoSQL com Mongoose

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- MongoDB (local ou Atlas)
- npm ou yarn

## 🛠️ Instalação

1. **Navegue para o diretório do backend:**
```bash
cd backend
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure as variáveis de ambiente:**
   - Copie o arquivo `config.env` e renomeie para `.env`
   - Configure sua string de conexão MongoDB
   - Configure o JWT_SECRET

4. **Inicie o servidor:**
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 🔧 Configuração

### Variáveis de Ambiente

```env
# MongoDB Connection
MONGODB_URI=mongodb://vinicius:J3sus1%40%408@127.0.0.1:27017/admin?authMechanism=SCRAM-SHA-256

# JWT Secret
JWT_SECRET=seu_jwt_secret_super_seguro_aqui_2024

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:8080
```

## 📚 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/me` - Obter dados do usuário
- `PUT /api/auth/profile` - Atualizar perfil
- `POST /api/auth/change-password` - Alterar senha

### Personagens
- `GET /api/characters` - Listar personagens
- `GET /api/characters/:id` - Obter personagem específico
- `POST /api/characters` - Criar personagem
- `PUT /api/characters/:id` - Atualizar personagem
- `DELETE /api/characters/:id` - Deletar personagem
- `POST /api/characters/:id/heal` - Curar personagem
- `POST /api/characters/:id/damage` - Causar dano

### Usuários
- `GET /api/users/stats` - Estatísticas do usuário
- `GET /api/users/export` - Exportar dados

## 🗄️ Estrutura do Banco

### Collections

#### users
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  avatar: String,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### characters
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  name: String,
  race: String,
  class: String,
  level: Number,
  experience: Number,
  attributes: {
    strength: Number,
    dexterity: Number,
    constitution: Number,
    intelligence: Number,
    wisdom: Number,
    charisma: Number
  },
  combat: {
    maxHp: Number,
    currentHp: Number,
    armorClass: Number
  },
  avatarUrl: String,
  background: String,
  alignment: String,
  equipment: Array,
  spells: Array,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Segurança

- **JWT Tokens**: Autenticação stateless
- **Bcrypt**: Hash de senhas
- **Helmet**: Headers de segurança
- **CORS**: Controle de origem
- **Rate Limiting**: Proteção contra spam
- **Validação**: Sanitização de dados

## 🧪 Testando a API

### Health Check
```bash
curl http://localhost:3001/api/health
```

### Registrar usuário
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Teste","email":"teste@email.com","password":"123456"}'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@email.com","password":"123456"}'
```

## 🚀 Deploy

### Variáveis de Produção
- Configure `NODE_ENV=production`
- Use uma string de conexão MongoDB segura
- Configure um JWT_SECRET forte
- Configure CORS para o domínio de produção

### PM2 (Recomendado)
```bash
npm install -g pm2
pm2 start server.js --name "rpg-backend"
pm2 startup
pm2 save
```

## 📝 Logs

O servidor registra:
- Conexões com MongoDB
- Erros de autenticação
- Erros de validação
- Erros gerais da aplicação

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.
