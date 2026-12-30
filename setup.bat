@echo off
echo 🎲 Configurando o monorepo RPG...

REM Instalar dependências do workspace raiz
echo 📦 Instalando dependências do workspace raiz...
npm install

REM Instalar dependências do frontend
echo ⚛️ Instalando dependências do frontend...
npm install --workspace=apps/frontend

REM Instalar dependências do backend
echo 🔧 Instalando dependências do backend...
npm install --workspace=apps/backend

REM Verificar se o arquivo .env existe no backend
if not exist "apps\backend\.env" (
    echo ⚠️ Arquivo .env não encontrado no backend. Copiando config.env...
    copy "apps\backend\config.env" "apps\backend\.env"
    echo ✅ Arquivo .env criado. Configure as variáveis de ambiente antes de executar.
)

echo ✅ Setup concluído!
echo.
echo Para iniciar o desenvolvimento:
echo   npm run dev
echo.
echo Para iniciar apenas o frontend:
echo   npm run dev:frontend
echo.
echo Para iniciar apenas o backend:
echo   npm run dev:backend
pause
