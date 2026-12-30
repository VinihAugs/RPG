# 🎲 Arcane Registry - Character Manager

Um sistema completo de gerenciamento de fichas de personagens para D&D 5ª edição, com interface moderna e backend robusto.

## 📁 Estrutura do Monorepo

```
rpg-monorepo/
├── apps/
│   ├── frontend/          # Aplicação React (Frontend)
│   └── backend/           # API Node.js (Backend)
├── packages/              # Pacotes compartilhados (futuro)
├── package.json           # Configuração do workspace
└── README.md
```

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
cd rpg-monorepo
```

### 2. Instalação Completa (Recomendado)

```bash
# Instala todas as dependências do monorepo
npm run install:all
```

### 3. Configuração do Backend

```bash
# Configure as variáveis de ambiente
# Copie apps/backend/config.env para apps/backend/.env e configure:
# - MONGODB_URI (sua string de conexão MongoDB)
# - JWT_SECRET (chave secreta para JWT)
# - PORT (porta do servidor, padrão: 3001)
```

### 4. Execução

#### Opção 1: Executar tudo junto (Recomendado)
```bash
# Inicia frontend e backend simultaneamente
npm run dev
```

#### Opção 2: Executar separadamente
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend  
npm run dev:frontend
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

### Monorepo (Raiz)
```bash
npm run dev              # Inicia frontend e backend juntos
npm run dev:frontend     # Inicia apenas o frontend
npm run dev:backend      # Inicia apenas o backend
npm run build            # Build do frontend
npm run build:frontend   # Build do frontend
npm run build:backend    # Build do backend
npm run start            # Inicia frontend e backend em produção
npm run start:frontend   # Inicia frontend em produção
npm run start:backend    # Inicia backend em produção
npm run lint             # Linting do frontend
npm run install:all      # Instala todas as dependências
npm run clean            # Limpa builds
npm run test             # Executa todos os testes
```

### Frontend (apps/frontend)
```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build para produção
npm run preview  # Preview do build
npm run lint     # Linting do código
```

### Backend (apps/backend)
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

**Desenvolvido com ❤️ para a comunidade de aventuras épicas** 🎲✨
