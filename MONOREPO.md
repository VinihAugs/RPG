# 📁 Estrutura do Monorepo

Este documento descreve a organização do projeto como um monorepo.

## 🏗️ Arquitetura

```
rpg-monorepo/
├── apps/                    # Aplicações principais
│   ├── frontend/           # Aplicação React (Frontend)
│   │   ├── src/           # Código fonte do frontend
│   │   ├── package.json   # Dependências do frontend
│   │   └── ...            # Configurações do frontend
│   └── backend/           # API Node.js (Backend)
│       ├── models/        # Modelos do banco de dados
│       ├── routes/        # Rotas da API
│       ├── middleware/    # Middlewares
│       ├── package.json   # Dependências do backend
│       └── ...            # Configurações do backend
├── packages/               # Pacotes compartilhados (futuro)
├── supabase/              # Configurações do Supabase
├── package.json           # Configuração do workspace raiz
├── .npmrc                 # Configurações do npm
├── workspace.json         # Configuração do workspace
├── setup.sh              # Script de setup (Linux/Mac)
├── setup.bat             # Script de setup (Windows)
└── README.md             # Documentação principal
```

## 🚀 Comandos Disponíveis

### Desenvolvimento
```bash
# Inicia frontend e backend juntos
npm run dev

# Inicia apenas o frontend
npm run dev:frontend

# Inicia apenas o backend
npm run dev:backend
```

### Build e Produção
```bash
# Build do frontend
npm run build

# Inicia em modo produção
npm run start
```

### Gerenciamento de Dependências
```bash
# Instala todas as dependências
npm run install:all

# Instala dependências de um workspace específico
npm install --workspace=apps/frontend
npm install --workspace=apps/backend
```

## 📦 Workspaces

O projeto utiliza npm workspaces para gerenciar múltiplos pacotes:

- **apps/frontend**: Aplicação React com TypeScript
- **apps/backend**: API Node.js com Express e MongoDB
- **packages/**: Pacotes compartilhados (para uso futuro)

## 🔧 Configuração

### Setup Inicial
```bash
# Execute o script de setup
./setup.sh        # Linux/Mac
setup.bat         # Windows

# Ou manualmente
npm run install:all
```

### Variáveis de Ambiente
- Backend: `apps/backend/.env` (copie de `config.env`)
- Frontend: Configurações no `vite.config.ts`

## 🎯 Vantagens do Monorepo

1. **Gerenciamento Centralizado**: Um único repositório para todo o projeto
2. **Dependências Compartilhadas**: Possibilidade de compartilhar código entre apps
3. **Scripts Unificados**: Comandos para gerenciar todo o projeto
4. **Versionamento Consistente**: Versões sincronizadas entre frontend e backend
5. **CI/CD Simplificado**: Deploy coordenado de todas as aplicações

## 🔄 Fluxo de Desenvolvimento

1. **Clone o repositório**
2. **Execute o setup**: `npm run install:all`
3. **Configure as variáveis de ambiente**
4. **Inicie o desenvolvimento**: `npm run dev`
5. **Desenvolva em paralelo**: Frontend e backend rodando simultaneamente

## 📝 Próximos Passos

- [ ] Criar pacotes compartilhados em `packages/`
- [ ] Configurar CI/CD para o monorepo
- [ ] Adicionar testes integrados
- [ ] Configurar linting unificado
- [ ] Adicionar documentação automática
