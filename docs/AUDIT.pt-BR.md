# Auditoria do Arcane Registry

## Encerramento da segunda etapa

Referência remota [73095e1](https://github.com/VinihAugs/RPG/commit/73095e1a77b429016ed8d81ab3147c0b61ce8895). A consulta à integração GitHub encontrou o [workflow Verify nº 52656902824](https://github.com/VinihAugs/RPG/actions/runs/52656902824), disparado por push, concluído com sucesso nesse commit. A presente etapa foi validada localmente. Não houve push, alteração de hospedagem ou execução remota das mudanças novas.

Este arquivo recupera o relatório local originalmente ignorado pelo Git. As notas antigas e o diagnóstico foram preservados a partir desse registro. O histórico Git foi reorganizado após a primeira revisão, portanto não é possível reconstruir todos os resultados originais apenas a partir da main atual. Não foram reexecutadas versões antigas nem recalculadas notas passadas.

| Pendência | Estado | Mudanças e evidências | Limite e próxima ação |
|---|---|---|---|
| Relatório | Resolvida | .gitignore, docs/AUDIT.pt-BR.md e links nos três READMEs. Diagnóstico, avaliações e execuções separados por etapa. | Incluir o arquivo novo na próxima publicação. |
| Deploy | Bloqueada por configuração externa | [DEPLOY_GUIDE.md](../DEPLOY_GUIDE.md), [render.yaml](../render.yaml), [vercel.json](../apps/frontend/vercel.json), apps/backend/app.js e .env.example, tests/deploy.test.cjs. Inicialização real em modo de produção, health, falha de conexão e preview local. | Criar ou conferir os serviços, definir URLs, renovar segredos, limitar rede no Atlas, verificar os saltos de proxy e testar TLS nos domínios reais. |
| Google | Parcialmente resolvida | [GOOGLE_OAUTH_SETUP.md](../GOOGLE_OAUTH_SETUP.md), routes/auth.js, hooks/useGoogleAuth.ts, lib/api.ts, tests/api.test.cjs. Assinatura RSA e verificação pela biblioteca com distribuição de chaves simulada. | Configurar o cliente web, validar consentimento, popup, cancelamento, login repetido e logout no provedor. |
| Licenças | Parcialmente resolvida | [Inventário](../THIRD_PARTY_NOTICES.md), public/notices.txt, public/crest.svg, src/assets/citadel.svg e traveler.svg. Removidas as antigas imagens sem cadeia de origem e refeitas as capturas. | O seed legado inclui descrições de origem incerta. Obter autorização ou substituir esse conjunto antes de redistribuí-lo. Não publicar catálogos externos sem triagem. |
| Internacionalização | Resolvida para os fluxos implementados | apps/frontend/src/locales, i18n.ts, LanguageBar.tsx, App, páginas e componentes, packages/domain/index.mjs, playwright.config.cjs, tests/flow.spec.cjs, tests/languages.test.cjs, tests/messages.cjs, capturas e README.ja.md. Seis fluxos aprovados. | Revisão linguística humana e dispositivos físicos recomendados. A única configuração de interface atual é o idioma. Não há tela separada de preferências. |

### Validações finais

Windows, Node 22.24.0, npm 10.9.9, MongoDB 7.0.24 descartável e Edge headless. Os testes de navegador executaram a SPA e uma API local. A checagem do build de produção foi feita separadamente. Não foram usados Atlas, contas Google ou credenciais de usuários reais.

| Verificação | Resultado observado |
|---|---|
| npm ci | Aprovada. 554 pacotes instalados e 557 auditados. Aviso transitivo de depreciação de node-domexception. |
| npm run typecheck | Aprovada. Aplicação TypeScript e configuração do Vite. |
| npm run lint | Aprovada com os sete avisos preexistentes de Fast Refresh e zero erros. |
| npm test | 11 testes aprovados, incluindo o subteste Google. Cobertura de CRUD, isolamento, credenciais, domínio, paridade das traduções e comportamento do servidor. |
| npm run build | Aprovada. Vite 7.3.8, 1.795 módulos transformados. |
| npm run e2e | Seis combinações aprovadas. pt-BR, en e ja em 1366×860 e 390×844 com toque emulado. |
| Acessibilidade | Sem violações detectadas com as tags wcag2a, wcag2aa e wcag21aa no login, ficha e lista das seis combinações. Não equivale a uma avaliação integral. |
| npm audit | Zero vulnerabilidades conhecidas na consulta final. A primeira tentativa com i18next 25 foi substituída por 26.7.2 após alerta moderado. |
| git diff --check | Aprovada. Os novos documentos e catálogos também passaram por verificação local de links e espaços finais. |
| Produção local | API em NODE_ENV=production com base descartável retornou 200. API sem conexão retornou 503 no health. URI de teste inacessível levou a encerramento com código 1, sem expor URI, senha de teste ou JWT_SECRET nos logs capturados. |
| CORS e proxy | Origem permitida e preflight 204, origem divergente 403, exigência de origem HTTPS na configuração de produção e HSTS. Sob um proxy simulado, a 13ª tentativa inválida do mesmo IP recebeu 429 e outro IP manteve quota. |
| Preview | Abertura direta de /character/new no preview de produção com os cabeçalhos definidos para Vercel. Sem sessão, redirecionou ao login em japonês e carregou a ilustração. A busca textual no JS não encontrou os padrões de segredos e SDKs de servidor verificados. notices.txt presente em dist. |
| Externos | Não testados nesta etapa. Provisionamento, HTTPS real, configuração de proxy do host, acesso ao Atlas, login Google real e CI das alterações locais. |

O fluxo automatizado percorre início, cadastro, logout, login, criação com nome japonês e latino, edição, inventário, magias, notas, recarga, mudança de idioma, rolagem, segunda conta, acesso direto negado e exclusão. Mede largura do documento em etapas selecionadas e confirma o idioma do HTML. Uma verificação adicional decodifica o SVG de fundo porque o primeiro build passava nos testes de interação mesmo com essa imagem invisível. As 15 capturas estão em [pt-BR](screens/), [en](screens/en/) e [ja](screens/ja/).

### Decisões e evolução

- O projeto inicial usava Node mínimo 16, Vite 5, Express 4, Mongoose 8, bcryptjs 2, Helmet 7, express-rate-limit 7, React Router 6 e Zod 3 no cliente. A primeira etapa adotou Node mínimo 22.14, Vite 7, Express 5, Mongoose 9, bcryptjs 3, Helmet 8, express-rate-limit 8, Router 7 e Zod 4 na API. React 18, Query 5 e Tailwind 3 foram mantidos. Nesta etapa foram adicionados i18next 26.7.2 e react-i18next 16.6.6.
- Cada idioma possui 148 chaves em sete grupos. O teste compara nomes, valores obrigatórios, parâmetros de interpolação e opções de domínio. A preferência de idioma é a única informação nova em localStorage. O token continua por aba em sessionStorage. Os IDs das opções apontam para os valores históricos do MongoDB. A troca de idioma não grava na ficha. Intl formata números e a data de atualização no editor. O contrato de erro HTTP é apresentado por status e contexto, com menos detalhe que uma lista de erros por campo.
- A API valida o formato do Client ID configurado, sem aceitar dados de perfil enviados separadamente. O teste usa um par de chaves temporário com o método verifyIdToken real e substitui a busca dos certificados. Confere assinatura divergente, audiência, emissor, expiração, sub, e-mail verificado, usuário local preexistente, retorno pelo mesmo sub e outra identidade com e-mail já registrado. Cadastro por senha continua disponível. Ver [guia de verificação do Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).
- O limite global de 150 por minuto exclui health. A quota adicional de 12 por minuto desconta operações de autenticação bem-sucedidas. TRUST_PROXY_HOPS aceita 0 a 3, com 0 por padrão. O armazenamento continua local ao processo. Uma topologia não confirmada pode agrupar usuários ou permitir falsificação do IP se configurada incorretamente.
- O build final estimou gzip de 127,85 kB no maior JS de entrada, 12,78 kB na ficha, 5,63 kB na lista e 1,51 kB no login. O JS principal cresceu 18,53 kB gzip em relação ao registro anterior. O carregamento imediato dos três catálogos evita chamadas de tradução em runtime. A paisagem SVG externa ocupa 2,67 kB em disco. Esses valores não medem velocidade percebida ou latência de produção.

### Avaliação atual

A avaliação geral de **8,4/10** é a média simples das dez notas atuais. São julgamentos técnicos, não resultados de benchmark. A primeira coluna histórica vem do documento local anterior.

| Critério | Antes da auditoria | Primeira etapa | Atual | Justificativa atual |
|---|---:|---:|---:|---|
| Qualidade de código | 5 | 8 | 8 | Módulos tipados e catálogos por domínio. Há avisos de Fast Refresh e o backend ainda não tem typecheck integral. |
| Arquitetura | 5 | 8 | 8 | Uma API, uma SPA e regras compartilhadas sem migração destrutiva. Catálogos antigos continuam separados. |
| Domínio técnico | 6 | 8 | 9 | Integração de persistência, validação de assinatura, internacionalização e testes de deploy. |
| Segurança | 3 | 7 | 8 | Negativos de identidade e limites por IP. Rotação de credenciais anteriores, XSS e proxy real continuam pontos de atenção. |
| Performance | 5 | 7 | 7 | SVG menor e divisão de rotas, com aumento do JS inicial e sem medição de carga. |
| Testes | 1 | 8 | 9 | Banco real descartável, chaves locais, falhas de partida e seis combinações de navegador. Falta provedor real. |
| Acessibilidade | 4 | 7 | 8 | Idioma do documento, nomes acessíveis, testes de largura e axe. Falta leitor de tela. |
| Documentação | 4 | 8 | 9 | Três READMEs, guias operacionais e inventário de direitos. Falta validar os painéis. |
| Diferencial competitivo | 5 | 7 | 9 | Ficha multilíngue com conteúdo persistido independente do idioma e rolador integrado. |
| Valor para portfólio | 5 | 8 | 9 | Demonstração reproduzível em três idiomas e documentação de decisões. Ainda sem URL pública verificada. |

## Registro da primeira auditoria

As seções seguintes descrevem a situação observada **antes desta segunda etapa**. As referências a linguagem única, assets antigos, mocks integrais e CI não verificado são históricas. Para o estado corrente, use as seções acima.

Revisão local em 30/12/2026. Escopo de código, configuração, fluxos HTTP e interface. As notas são uma leitura qualitativa para discussão técnica. Não representam certificação nem teste de intrusão. O trabalho preserva a autoria do projeto e inclui manutenção assistida por IA.

## Diagnóstico e prioridade

| Gravidade | Evidência inicial | Intervenção e risco restante |
|---|---|---|
| Crítica | apps/backend/config.env rastreado com URI de conexão e JWT_SECRET. Mesmo nome sob backend no histórico. Scripts switchToAtlas e switchToLocal continham configuração Atlas. | Retirados do estado atual. Trate os valores como comprometidos. Troque ou revogue o usuário do Atlas, revise logs de acesso, gere outro segredo de assinatura, reinicie instâncias e invalide sessões antigas antes de publicar. Revise cópias e forks. Nenhuma rotação externa ou reescrita de histórico foi feita. |
| Alta | routes/auth.js verificava token Google e depois buscava por e-mail, preenchendo googleId ausente. O cliente decodificava a credencial e enviava atributos. | O servidor usa somente credencial validada e procura por sub. Recusa colisão com conta local. Revisar vínculos anteriores separadamente. |
| Alta | server.js aceitava JSON de 10 MB e expunha /api/test-mongodb. scripts/testAtlasConnection.js imprimia a URI. routes/characters.js copiava chaves internas de attributes e combat. | Retirada do diagnóstico público e do logger. Limite de 128 KiB, objetos estritos, parâmetros validados, proteção de chaves reservadas e teste de proprietário. O filtro de usuário já existia nas consultas principais. Não foi confirmado acesso cruzado na versão inicial. |
| Alta | Alertas em cadeia do driver MongoDB, Mongoose e banco de testes, além de Router e Zod durante a atualização. | Atualizados com testes de regressão. A severidade do registro npm não demonstra exploração na aplicação. |
| Média | Character.pre(save) usava !currentHp e restaurava a vida em zero. equipment.type fazia o Mongoose interpretar a lista como strings. users/stats somava só os cinco personagens recentes. | Cálculo antes da validação, zero preservado, subdocumentos explícitos e soma agregada por usuário. Verificar dados antigos gravados como strings antes de editar inventários reais. |
| Média | lib/api.ts tinha localhost fixo e localStorage. App montava QueryClient sem consultas privadas. Ficha não persistia as três abas complementares. | Configuração por ambiente, caches privados limpos na troca de sessão, consultas canceláveis, edição com versão e telas sob demanda. |
| Média | Dois lockfiles, scripts clean/build/test inexistentes ou fictícios, Node 16, documentação divergente e SDKs de servidor declarados no cliente. | Uma instalação na raiz, testes de integração e navegador, workflow, SDK Google somente na API. |
| Média | Cards clicáveis sem teclado, controles sem nome, baixo contraste, abas estreitas e animações sem preferência de movimento. | Teclado, controles nomeados, contraste da ficha, grade adaptável e movimento reduzido. A cobertura automatizada é parcial. |

### Histórico e licenças

Foram percorridas as 19 revisões locais disponíveis com busca por nomes e padrões de URI autenticada, atribuições de JWT, tokens e cabeçalhos de chaves privadas. Ocorrências também em guias, env.example e env.txt. Um padrão pode representar exemplo ou configuração pública. A chave publicável Supabase e identificadores OAuth não equivalem a segredos de servidor. Conferir permissões e RLS do projeto antigo caso ainda esteja ativo. Os SQL em supabase são legados, fora do fluxo MongoDB. Foi removido um caminho pessoal do importador de ícones. O levantamento por padrões não descarta dados pessoais ou segredos fora desses formatos. Nenhuma credencial foi usada para conectar a serviços reais.

O LICENSE MIT identifica Arcane Registry RPG. Os três JPGs em apps/frontend/src/assets, favicon e placeholder não têm cadeia de autoria comprovada. Conferir originais, autorização e atribuições antes de distribuir. Ícones da interface vêm de [Lucide](https://lucide.dev/license). A pilha tipográfica usa CSS e fontes de sistema. Os textos legados de seed e traduções de raças exigem conferência individual com uma edição identificada do [SRD](https://www.dndbeyond.com/srd). Não há declaração de que todo o repositório seja SRD. Manter o aviso e a atribuição da edição correspondente se houver material reutilizado e substituir conteúdos não autorizados.

## Arquitetura e decisões

- [app.js](../apps/backend/app.js) monta a API com injeção do ambiente. [server.js](../apps/backend/server.js) conecta, inicializa modelos, escuta e encerra HTTP antes do banco. Express 5 encaminha rejeições assíncronas. O backend segue em JavaScript com JSDoc pontual, ESLint, Zod e testes HTTP. O typecheck cobre o cliente e a configuração Vite. Uma migração integral da API não trouxe benefício necessário para testar permissões.
- [Domínio compartilhado](../packages/domain/index.mjs) elimina tabelas divergentes entre prévia e modelo. A criação usa as opções admitidas pelo schema, inclusive sem catálogos no banco person. O catálogo legado permanece consultável via API. Os importadores que substituem coleções ficaram restritos a arcane_local em loopback com autorização explícita ALLOW_LOCAL_IMPORT=yes e não fazem parte da instalação. Não foram executados.
- O frontend segue com componentes shadcn/ui e primitivas Radix usadas pelos fontes. Mantidos React 18.3.1, Tailwind 3.4, TypeScript 5.9 e Query 5. A biblioteca de formulário ainda é referenciada pelo componente form. Os fluxos ativos usam controles HTML e validação do servidor. Removidos o resolver sem uso, dependências Google do frontend, tagger, plugin de tipografia sem uso e nodemon. Não houve remoção indiscriminada do kit de componentes.
- Vite 7.3, Express 5, Router 7, Mongoose 9 e Zod 4 foram avaliados no fluxo integrado. O hook bcrypt passou a async sem next conforme o [guia Mongoose](https://mongoosejs.com/docs/migrating_to_9.html). Consulte também a [política de versões do Vite](https://vite.dev/releases) e o [ciclo Node](https://nodejs.org/en/about/previous-releases). O lockfile fixa a instalação testada. Reavaliar atualizações de suporte de ESLint, React e Tailwind em ciclo próprio.
- A interface permanece pt-BR. Para uma segunda língua, extrair mensagens de rotas e componentes, dar IDs estáveis às opções hoje persistidas em português e mapear rótulos por locale. Preservar nomes e notas dos jogadores. Não há alternador ou traduções parciais.

### Sessão e autorização

- [Autenticação](../apps/backend/routes/auth.js) usa e-mail aparado e em minúsculas. Senhas novas exigem dez caracteres e no máximo [72 bytes no bcrypt](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Custo 12. Senhas antigas curtas continuam verificáveis. A consulta omite o hash por padrão e o contrato de perfil lista campos públicos. Login inválido tem mensagem comum e comparação substituta para e-mail ausente. Cadastro duplicado ainda revela conflito por 409.
- JWT HS256 com algoritmo fixado, emissor, audiência, expiração de uma hora, subject e versão da sessão. Configuração obrigatória sem chave substituta. Na versão original não foi encontrado fallback literal na assinatura ou verificação. O risco identificado foi a chave versionada. A versão muda com a senha. Bearer enviado explicitamente permite hospedar SPA e API separadamente sem credenciais ambientes em cookies. sessionStorage restringe persistência à aba mas não resiste a XSS. Logout limpa cache e token local. Uma cópia continua válida até expiração ou troca de senha. Avaliar cookie HttpOnly, Secure, SameSite e proteção CSRF caso o deploy seja consolidado numa origem.
- [Google Identity](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) valida assinatura e audiência pela biblioteca no servidor, com verificação de emissor, expiração, e-mail verificado e subject. ID público opcional no cliente. Falhas de script preservam login local. Cancelar o seletor não autentica. Revisar contas antigas que já foram vinculadas.
- [Personagens](../apps/backend/routes/characters.js) derivam dono da sessão e filtram por _id e userId em leitura, atualização, exclusão e combate. Outra conta recebe 404. O cliente não define userId, metadados, vida máxima ou CA. A API distingue 400, 401, 403, 404, 409, 413, 415, 429, 500 e 503. CORS para uma origem, trust proxy desativado, 150 requisições/minuto/IP e 12 nas operações de credenciais. Armazenamento em memória reinicia com o processo. Atrás de proxy sem ajuste, usuários podem dividir o limite.
- A projeção da lista limita 30 fichas por página, ordenadas por criação e ID com índice de proprietário. O editor envia versão. Concorrência entre leitura e save também usa optimisticConcurrency. A versão de cliente ainda é opcional na API para compatibilidade. Offset e exportação completa em memória merecem revisão em grande escala.

### Regras e experiência

Atributos inteiros 1–30, níveis 1–20, XP 0–1 bilhão, vida atual entre zero e o máximo. Vida máxima deriva da classe e Constituição, CA da Destreza. Não há progressão automática, cálculo de perícias ou efeitos automáticos de itens. Até cem itens e cem magias, quantidades 1–999, círculos 0–9 e notas com até cinco mil caracteres. Essas são escolhas da aplicação. O rolador suporta d4, d6, d8, d10, d12, d20 e d100, até vinte por vez. A fonte pseudoaleatória é injetável. Os testes determinísticos cobrem extremos, soma e limites, sem afirmar distribuição verificada. Não há histórico persistido.

## Validação local

Windows, Node 22.24.0, npm 10.9.9, MongoDB 7.0.24 em processos temporários, Edge headless via Playwright. As referências são ao estado local. Ações externas de hospedagem e CI não foram executadas.

| Verificação | Situação | Evidência |
|---|---|---|
| npm ci | Aprovada | 550 pacotes instalados pela raiz. Aviso de depreciação transitiva de node-domexception. |
| npm run typecheck | Aprovada | Aplicação React em modo estrito e Vite sem erros. |
| npm run lint | Aprovada com avisos | 0 erros e 7 avisos Fast Refresh em badge, button, form, navigation-menu, sidebar, sonner e toggle. |
| npm test | Aprovada | 5 testes pelo executor Node, incluindo um subteste. Cálculos, configuração e integração Supertest com persistência real. Duas contas e tentativas de leitura, alteração, exclusão, dano e cura de terceiros. Credenciais, expiração, troca de senha, conflitos, limites e operadores. |
| Google | Validada com mock | OAuth2Client simulado para colisão, e-mail não verificado e criação. Assinatura e login real não exercitados. |
| npm run e2e | Aprovada | Dois fluxos completos em 1366×860 e 390×844 com toque emulado. Cadastro, login, criação, edição, abas, recarga, rolagem, troca de conta, acesso direto negado, exclusão e logout. |
| axe | Aprovada no recorte | Sem violações encontradas nas tags wcag2a, wcag2aa e wcag21aa em login, ficha e lista nos dois tamanhos. Não comprova conformidade WCAG. |
| npm run dev | Aprovada | Frontend na porta 8080 e health da API na 3001 responderam com banco isolado. Processos de teste encerrados. Desligamento gracioso sob tráfego não testado. |
| npm run build | Aprovada | Vite 7.3.8, 1.745 módulos. Arquivos de produção inspecionados por padrões sem ocorrência de URI MongoDB, JWT_SECRET, chaves privadas, nomes de SDKs Google de servidor ou endereço local da API. Busca textual não é prova de ausência de segredos. |
| npm audit | Aprovada | 0 vulnerabilidades conhecidas no registro na execução final. |
| git diff --check | Aprovada | Sem erros de whitespace. |
| CI remoto, deploy, Atlas, dispositivo físico e carga | Não testados | Sem push ou alterações externas. |

Tamanhos gzip estimados pelo build Vite na máquina acima, em uma execução. Maior JS de entrada 109,32 kB, ficha 13,19 kB, lista 5,17 kB, autenticação 1,50 kB e CSS 10,69 kB. JPGs de fundo de 169,01 e 181,96 kB em disco. Não foram medidos Web Vitals, latência em produção ou uma linha de base comparável. A divisão de rotas é observável no build, sem alegação de ganho percentual.

Regressões encontradas durante a execução e corrigidas antes da repetição incluem a conversão de equipamentos em strings no primeiro PUT, contraste do controle de edição e ausência de nome e valor acessíveis na barra de vida. As [capturas](screens/) usam apenas uma personagem fictícia.

## Avaliação qualitativa

| Critério | Antes | Depois | Evidência e limite |
|---|---:|---:|---|
| Qualidade de código | 5 | 8 | TypeScript estrito na aplicação, contratos e cálculos centralizados. Ainda há rotas extensas. |
| Arquitetura | 5 | 8 | Aplicação testável sem abrir porta, domínio compartilhado e um lockfile. |
| Domínio técnico da stack | 6 | 8 | Integração de cache, persistência e testes. Backend sem checagem estática integral. |
| Segurança | 3 | 7 | Proteção de campos e validação de sessão. Rotação externa pendente. |
| Performance | 5 | 7 | Projeções, paginação e carregamento por rota. Faltam testes de carga. |
| Testes | 1 | 8 | Antes havia script fictício. Agora há persistência descartável e navegador. Google real pendente. |
| Acessibilidade | 4 | 7 | Teclado, foco nativo, movimento e axe. Falta leitor de tela. |
| Documentação | 4 | 8 | Dois READMEs, capturas, execução e limites. Direitos de imagens por confirmar. |
| Diferencial competitivo | 5 | 7 | Fluxo completo de ficha e regras testáveis. Progressão manual. |
| Valor de portfólio | 5 | 8 | Demonstração com contas separadas, persistência e evidências reproduzíveis. Sem deploy verificado. |
| Modelagem de domínio | 4 | 7 | Combate consistente e limites explícitos. Sem motor completo de regras. |
| Arquitetura full-stack | 5 | 8 | Contrato de versão, invalidação e integração real. Catálogos ainda legados. |
| Autenticação | 3 | 7 | Identidade Google por subject e JWT com expiração. Risco residual de XSS. |
| Autorização | 6 | 8 | Filtro existente agora coberto por duas contas e campos permitidos. |

## Próximos passos e testes manuais

1. **Antes de publicar**, revogar credenciais, conferir logs, permissões e vínculos antigos, validar procedência de imagens e textos e testar restauração em uma cópia isolada. Não publicar dados de jogadores.
2. Testar Google com cliente próprio em homologação, incluindo cancelamento, conta local coincidente e audiência inválida. Validar TLS, limites por IP, CSP do host, domínio autorizado e deep links. Repetir cadastro em rede instável.
3. Fazer um percurso só com teclado e leitores de tela, ampliar a 200%, testar Safari e Android reais e nomes longos. Verificar alterações não salvas ao trocar abas e conflitos em duas janelas.
4. Medir latência e memória com carga sintética, paginar catálogos grandes, avaliar exportação em fluxo, ampliar testes de acessibilidade e preparar traduções. Priorizar regras adicionais somente após definir edição, fonte e licença.
