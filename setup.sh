#!/bin/bash

# Script de setup para o monorepo RPG
echo "🎲 Configurando o monorepo RPG..."

# Instalar dependências do workspace raiz
echo "📦 Instalando dependências do workspace raiz..."
npm install

# Instalar dependências do frontend
echo "⚛️ Instalando dependências do frontend..."
npm install --workspace=apps/frontend

# Instalar dependências do backend
echo "🔧 Instalando dependências do backend..."
npm install --workspace=apps/backend

# Verificar se o arquivo .env existe no backend
if [ ! -f "apps/backend/.env" ]; then
    echo "⚠️ Arquivo .env não encontrado no backend. Copiando config.env..."
    cp apps/backend/config.env apps/backend/.env
    echo "✅ Arquivo .env criado. Configure as variáveis de ambiente antes de executar."
fi

echo "✅ Setup concluído!"
echo ""
echo "Para iniciar o desenvolvimento:"
echo "  npm run dev"
echo ""
echo "Para iniciar apenas o frontend:"
echo "  npm run dev:frontend"
echo ""
echo "Para iniciar apenas o backend:"
echo "  npm run dev:backend"
