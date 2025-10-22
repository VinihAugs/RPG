# 🎲 Character Forge - RPG Character Manager

Um sistema completo de gerenciamento de fichas de personagens para D&D 5ª edição, com interface moderna e backend robusto.

## ✨ Funcionalidades

- 🎭 **Sistema de Autenticação** - Registro e login seguro
- 👤 **Gerenciamento de Personagens** - CRUD completo de fichas
- ⚔️ **Fichas D&D 5e** - Status, atributos, equipamentos e magias
- 🎲 **Rolador de Dados** - Sistema integrado para sessões
- 📱 **Interface Responsiva** - Design moderno e intuitivo
- 🔒 **Segurança Robusta** - JWT, validação e rate limiting

## 🏗️ Arquitetura

### Frontend
- **React 18** + **TypeScript**
- **Vite** para build e desenvolvimento
- **Tailwind CSS** + **shadcn/ui** para interface
- **React Router** para navegação
- **React Query** para gerenciamento de estado

### Backend
- **Node.js** + **Express**
- **MongoDB** com **Mongoose**
- **JWT** para autenticação
- **Bcrypt** para hash de senhas
- **Express Validator** para validação

## 🚀 Instalação e Execução

### Pré-requisitos
- Node.js 16+ 
- MongoDB (local ou Atlas)
- npm ou yarn

### 1. Clone o repositório
```bash
git clone <SEU_REPOSITORIO>
cd RPG
```

### 2. Configure o Backend

```bash
# Navegue para a pasta do backend
cd backend

# Instale as dependências
npm install

# Configure as variáveis de ambiente
# Copie config.env para .env e configure:
# - MONGODB_URI (sua string de conexão MongoDB)
# - JWT_SECRET (chave secreta para JWT)
# - PORT (porta do servidor, padrão: 3001)

# Inicie o servidor
npm run dev
```

### 3. Configure o Frontend

```bash
# Volte para a pasta raiz
cd ..

# Instale as dependências
npm install

# Inicie o frontend
npm run dev
```

## 🌐 URLs de Acesso

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## 📊 Estrutura do Banco

### Collections MongoDB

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

## 🔧 Tecnologias Utilizadas

### Frontend
- **React 18** - Biblioteca de interface
- **TypeScript** - Tipagem estática
- **Vite** - Build tool moderna
- **Tailwind CSS** - Framework CSS
- **shadcn/ui** - Componentes de interface
- **React Router** - Roteamento
- **React Query** - Gerenciamento de estado
- **Lucide React** - Ícones

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **MongoDB** - Banco de dados NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT** - Autenticação stateless
- **Bcrypt** - Hash de senhas
- **Express Validator** - Validação de dados
- **Helmet** - Segurança HTTP
- **CORS** - Controle de origem

## 🛡️ Segurança

- **JWT Tokens** para autenticação
- **Bcrypt** para hash de senhas
- **Rate Limiting** contra spam
- **CORS** configurado
- **Helmet** para headers de segurança
- **Validação** de dados de entrada

## 📝 Scripts Disponíveis

### Frontend
```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build para produção
npm run preview  # Preview do build
npm run lint     # Linting do código
```

### Backend
```bash
npm run dev      # Servidor de desenvolvimento
npm start        # Servidor de produção
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🎯 Roadmap

- [ ] Sistema de campanhas
- [ ] Compartilhamento de personagens
- [ ] Integração com APIs de D&D
- [ ] Sistema de combate
- [ ] Aplicativo mobile
- [ ] Modo offline

---

**Desenvolvido com ❤️ para a comunidade RPG** 🎲✨
