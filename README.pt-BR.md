# Arcane Registry

[English](README.md) · [日本語](README.ja.md)

[Auditoria](docs/AUDIT.pt-BR.md) · [Deploy](DEPLOY_GUIDE.md) · [Google](GOOGLE_OAUTH_SETUP.md) · [Licenças](THIRD_PARTY_NOTICES.md)

Guarde as fichas entre sessões de RPG. Crie personagens, atualize vida e atributos, gerencie itens e magias preparadas, salve notas e role dados na ficha. Cada jogador entra com sua conta.

A interface inclui português brasileiro, inglês e japonês. O seletor no topo usa o idioma inicial do navegador, com fallback pt-BR, e salva somente a preferência de idioma em localStorage. i18next e react-i18next carregam os catálogos locais. Identificadores de domínio mapeiam os valores antigos em português sem alterar o banco. Nomes, itens, magias e notas dos jogadores permanecem intactos.

[Arcane Legacy · comparativo visual e testes](docs/redesign/README.md)

![Ficha](docs/screens/sheet.png)

[Login](docs/screens/login.png) · [Personagens](docs/screens/characters.png) · [Dados](docs/screens/dice.png) · [Mobile](docs/screens/mobile.png)

## Execução local

Use Node 22.24, npm 10 e uma instância MongoDB local ativa ou um banco Atlas dedicado. Na raiz, execute

~~~sh
npm ci
node -e "const fs=require('node:fs');for(const app of ['frontend','backend']){const f='apps/'+app+'/.env';fs.writeFileSync(f,fs.readFileSync(f+'.example','utf8').replace('JWT_SECRET=','JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')),{flag:'wx'})}"
npm run dev
~~~

O comando cria os arquivos de ambiente uma vez e recusa sobrescrever arquivos existentes. Abra [a aplicação](http://127.0.0.1:8080/auth), selecione Português (BR) e escolha Cadastro, registre uma conta fictícia e clique em Adicionar Novo. A demonstração dispensa seed e conta Google. Use GERENCIAR PERFIS para excluir uma ficha.

| Variável | Escopo e uso |
|---|---|
| MONGODB_URI | Somente API. O exemplo usa arcane em loopback. No Atlas, restrinja a rede e dê acesso apenas às coleções necessárias. |
| JWT_SECRET | Somente API. Gere um segredo aleatório por ambiente com pelo menos 32 bytes. Troque antes de publicar. |
| FRONTEND_URL | Origem exata do navegador sem barra final. Produção exige HTTPS. |
| PORT, NODE_ENV | Porta padrão da API 3001. Defina production no deploy. |
| VITE_API_URL | Base pública incluindo /api. Omita para produção na mesma origem. |
| GOOGLE_CLIENT_ID, VITE_GOOGLE_CLIENT_ID | IDs públicos opcionais do mesmo cliente web na API e na SPA. Registre a origem JavaScript exata no Google. Nunca coloque segredos no Vite. |

## Arquitetura e dados

~~~mermaid
flowchart LR
  Browser[apps/frontend · React + TypeScript] -->|HTTPS JSON · Bearer| API[apps/backend · Express]
  API -->|Mongoose| DB[(MongoDB)]
  Domain[packages/domain] --> Browser
  Domain --> API
~~~

O npm Workspaces usa um lockfile. Vite separa rotas. Tailwind e shadcn/ui compõem a interface. TanStack Query mantém consultas privadas em memória e limpa o cache na troca de credenciais. Express 5 encaminha erros assíncronos ao handler central. Zod valida entradas. O módulo de domínio é compartilhado diretamente, sem build separado.

Usuários têm e-mail único em minúsculas, hash bcrypt ou identificador Google único e versão de sessão. Personagens referenciam o dono por ObjectId e incorporam atributos, combate, equipamentos, magias e notas. A listagem usa índice de dono e criação. O editor envia a versão do documento para detectar concorrência. Recarregue em caso de conflito. Salve antes de trocar de aba.

As simplificações usam piso de (atributo − 10) / 2, vida base da classe mais modificador de Constituição e CA 10 mais modificador de Destreza. Nível e XP são independentes. Equipamento não altera CA automaticamente. As rolagens usam Math.random com 1 a 20 dados e um bônus único de −100 a +100. Sem verificação pública, histórico ou progressão automática de perícias.

## API

Caminhos relativos a /api. Rotas privadas exigem Authorization com token Bearer.

| HTTP | Caminho | Acesso |
|---|---|---|
| GET | /health | Público |
| POST | /auth/register, /auth/login, /auth/google | Público |
| GET, PUT, POST | /auth/me, /auth/profile, /auth/change-password respectivamente | Privado |
| GET, POST | /characters (GET aceita ?page=1, 30 por página) | Dono |
| GET, PUT, DELETE | /characters/:id | Dono |
| POST | /characters/:id/heal, /characters/:id/damage | Dono |
| GET | /users/stats, /users/export | Dono |
| GET | /classes, /races, /character-icons | Catálogos públicos legados do banco person, opcionais |

O JWT assinado vale uma hora. sessionStorage sobrevive à recarga da aba e permanece acessível a scripts injetados. Sair limpa o estado local. Uma cópia do token funciona até expirar ou até a troca de senha. Não há refresh tokens. O servidor valida o token Google para a audiência configurada. E-mail coincidente não vincula contas. ID de outro dono retorna 404.

## Verificações e deploy

~~~sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm audit
~~~

tests/ usa Node, Supertest, MongoDB descartável, Playwright e axe. A primeira execução baixa MongoDB salvo se MONGOMS_SYSTEM_BINARY indicar um executável instalado. Os testes criam URI e segredos próprios. SCREENSHOTS=1 atualiza docs/screens. GitHub Actions executa as verificações em pushes e pull requests.

Use npm run dev:frontend ou npm run dev:backend separadamente. Publique apps/frontend/dist em hospedagem estática com fallback da SPA. Execute npm start na raiz para a API. Na mesma origem, encaminhe /api antes do fallback, termine TLS, proteja a SPA com CSP e monitore GET /api/health. A API ignora IPs encaminhados por padrão. Configure apenas proxies conhecidos antes de depender dos limites por IP. Os limites são por processo. Múltiplas réplicas precisam de armazenamento compartilhado.

O fluxo Playwright usa três idiomas e dois tamanhos de tela. Os testes Google usam tokens locais e chaves simuladas. A validação com o provedor real depende de credenciais de homologação.

## Publicação e créditos

O cenário documentado usa Vercel para a SPA, Render para a API e Atlas para uma base isolada. Configure VITE_API_URL no frontend. TRUST_PROXY_HOPS no backend começa em 0. Só altere após verificar a topologia. Consulte o [guia completo](DEPLOY_GUIDE.md). Não há URL de produção confirmada.

Próximos passos incluem validação em dispositivos físicos, revisão editorial japonesa e autorização dos dados opcionais de catálogo. Projeto de Vinicius com manutenção assistida por IA. [MIT](LICENSE) para o código do projeto. Veja [atribuições do SRD, ilustrações e componentes](THIRD_PARTY_NOTICES.md).
