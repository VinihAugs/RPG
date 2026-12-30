# Publicação do Arcane Registry

Não há URL pública confirmada. Na referência 73095e1, o repositório tinha CI, Vite, servidor Node e exemplos de ambiente. Não havia configuração de hospedagem versionada para a SPA ou para a API. Os painéis privados não foram alterados. Se algum serviço já estiver ativo, confira primeiro branch, domínios, comandos e variáveis nele. Evite duplicar serviços.

## Topologia

Vercel serve arquivos estáticos. O navegador chama diretamente a API HTTPS no Render. A API conecta ao Atlas. Não há proxy da API no Vercel. O domínio do frontend e o domínio do backend têm funções diferentes. Para uma demonstração pessoal, avalie Hobby, Web Service Free e Atlas Free conforme disponibilidade e elegibilidade. Confira os valores exibidos antes de confirmar. Não aceite upgrade automático. O [Render Free](https://render.com/docs/free) pode suspender após 15 minutos sem tráfego, então a primeira chamada pode demorar. Não guarde arquivos persistentes na instância.

**Antes de começar** use somente uma base de demonstração, uma credencial nova de banco e outra chave JWT por ambiente. Não reutilize valores dos históricos antigos. Revise [direitos dos conteúdos](THIRD_PARTY_NOTICES.md). Os arquivos abaixo precisam estar em uma revisão publicada por você para serem importados do GitHub.

## 1. Vercel

1. Em Add New → Project, importe o repositório e selecione a branch desejada. Escolha Framework Preset Vite, Root Directory **apps/frontend**, Node.js 22.x. Em Settings → Build and Deployment, habilite a inclusão de fontes externas ao diretório raiz para acessar packages/domain e o lockfile do [monorepo](https://vercel.com/docs/monorepos).
2. Em Install Command use **cd ../.. && npm ci --include=dev**. Build Command **npm run build** no diretório do frontend. Output Directory **dist**. Não copie o .env do servidor.
3. Reserve o domínio de produção ou faça o primeiro build apenas para obter o domínio. Sem VITE_API_URL o cliente tenta /api na própria origem, que não atende à API nesta topologia. Não divulgue essa primeira revisão. Em Settings → Domains copie a origem HTTPS definitiva sem barra final.
4. [apps/frontend/vercel.json](apps/frontend/vercel.json) direciona acessos diretos de SPA a index.html e define cabeçalhos de segurança. Consulte [Vite no Vercel](https://vercel.com/docs/frameworks/frontend/vite). Na publicação final restrinja connect-src da CSP à origem HTTPS real da API e a https://accounts.google.com/gsi/ em vez do curinga de protocolo https:. Preserve self. Verifique a política em homologação se habilitar ferramentas de observabilidade.

## 2. Render e Atlas

1. No Render, New → Web Service → Git Provider, escolha o repositório e a branch. Root Directory **em branco** (raiz do monorepo), Runtime **Node**, plano **Free**, região próxima do Atlas, Build Command **npm ci --omit=dev**, Start Command **npm start**, Health Check Path **/api/health**, Auto-Deploy **Off** até validar. O processo usa PORT fornecida pela plataforma e escuta em todas as interfaces. Consulte [Web Services](https://render.com/docs/web-services) e [versões Node](https://render.com/docs/node-version). Como alternativa ao formulário, importe [render.yaml](render.yaml) conforme a [especificação do Render](https://render.com/docs/blueprint-spec) em New → Blueprint, confira o plano e preencha os campos sync:false. Escolha apenas um método.
2. Crie no Atlas um projeto isolado e um cluster Free se disponível. Em Security → Database Access → Add New Database User, crie um [usuário de banco](https://www.mongodb.com/docs/atlas/tutorial/create-mongodb-user-for-cluster/) com senha aleatória e papel readWrite **somente em arcane_demo**. O formulário de criação usa o módulo compartilhado. Para habilitar também os catálogos públicos legados, conceda leitura apenas às coleções necessárias de person depois de verificar dados e direitos. Não execute os scripts de importação na demonstração.
3. No Render, serviço → Connect → Outbound, copie todos os [intervalos de saída](https://render.com/docs/outbound-ip-addresses). No Atlas, Security → Network Access → IP Access List → Add IP Address, cadastre cada CIDR. Nunca abra 0.0.0.0/0. Se a região não oferecer IPs previsíveis, escolha outra região ou hospedagem. A primeira inicialização pode falhar até a liberação da rede. Refaça o deploy depois.
4. Atlas → Connect → Drivers → Node.js. Copie a URI com TLS, codifique caracteres reservados da senha e indique /arcane_demo antes de ?. Em Render → Environment configure os valores abaixo. Gere a chave pelo gerenciador de segredos ou pelo botão Generate. Não envie os valores ao Git, ao navegador ou aos logs.

| Campo | Local | Valor |
|---|---|---|
| MONGODB_URI | Render, secreto | URI Atlas da base de demonstração |
| JWT_SECRET | Render, secreto | 48 bytes aleatórios em hexadecimal ou valor gerado pelo Blueprint, mínimo 32 bytes |
| NODE_ENV | Render | production |
| NODE_VERSION | Render | 22.24.0 |
| FRONTEND_URL | Render | Origem HTTPS exata do Vercel, sem caminho ou barra final |
| TRUST_PROXY_HOPS | Render | 0 por padrão. Confira a seção de proxy antes de mudar |
| GOOGLE_CLIENT_ID | Render, identificador público | Opcional. Mesmo cliente web do navegador |
| VITE_API_URL | Vercel, público | Origem HTTPS do Render seguida de /api, sem barra final |
| VITE_GOOGLE_CLIENT_ID | Vercel, público | Opcional. [Configuração Google](GOOGLE_OAUTH_SETUP.md) |

Em Render → Manual Deploy, publique o commit escolhido. Verifique o health antes de prosseguir. Em Vercel → Settings → Environment Variables, selecione Production e inclua apenas as duas variáveis VITE_ aplicáveis. Faça Redeploy porque as variáveis são incorporadas ao build. Previews precisam de uma API separada com a origem exata de homologação. Não use curingas no CORS.

## 3. Proxy e validação

A aplicação aceita de 0 a 3 saltos explícitos. Com 0, ignora cabeçalhos encaminhados e clientes atrás do proxy podem compartilhar o limite. Em homologação confirme com o provedor quantos proxies há até o Node, se a rota é única e se o último proxy sobrescreve ou acrescenta corretamente o IP de origem. Use **1 somente para um salto confiável confirmado**. Não use true. Rotas de tamanhos diferentes exigem configuração por redes confiáveis antes da publicação. Veja [Express atrás de proxies](https://expressjs.com/en/guide/behind-proxies.html). Valide em dois clientes independentes. A API limita 150 requisições por minuto por IP e 12 falhas por minuto nas rotas de autenticação. Health não consome a quota. O estado em memória não é compartilhado entre réplicas.

- Abra https://SEU_HOST_API/api/health e confirme 200 com ok verdadeiro. Mongo desconectado após a partida deve resultar em 503. Erro de configuração ou conexão inicial encerra o processo com código 1. Em caso de falha confira credenciais, CIDRs e DNS sem imprimir a URI.
- Em DevTools → Network confirme HTTPS, /api/auth/register e /api/characters no host correto, OPTIONS 204 e Access-Control-Allow-Origin igual à origem da SPA. Outra origem deve receber 403. Verifique se logs e respostas omitem tokens e credenciais. Não capture HAR com credenciais.
- Cadastre duas contas fictícias, crie e edite uma ficha, recarregue /character/ID diretamente e confirme persistência. Abra a mesma URL como segundo usuário e confirme 404 da API. Verifique os três idiomas e o [login Google](GOOGLE_OAUTH_SETUP.md) se habilitado. Nunca use dados reais nesse roteiro.
- Se um teste falhar, interrompa a divulgação, volte à última revisão conhecida em ambos os provedores e mantenha os segredos novos. Evite restaurar dados ou arquivos de ambiente antigos.
