# Arcane Legacy

A capa usa a cidadela para contextualizar a entrada. A coleção mostra raça, classe e nível já enviados pela API. Na ficha, o retrato e os indicadores de combate ficam ao lado do caderno em telas largas e acima dele no celular. Os seis atributos têm modificadores em medalhões. A bandeja de dados mantém os controles de quantidade, bônus e total.

## Galeria

Capturas locais em português com dados fictícios. A primeira coluna de cada par mostra o frontend de `b7ff8d9`. Os links abrem imagens de página inteira em janelas de 1366 × 860 e 390 × 844. As rolagens variam entre execuções.

| Tela | Desktop anterior | Desktop atual | Celular anterior | Celular atual |
|---|---|---|---|---|
| Capa | [![Capa desktop antes](before-landing-desktop.png)](before-landing-desktop.png) | [![Capa desktop depois](landing-desktop.png)](landing-desktop.png) | [![Capa mobile antes](before-landing-mobile.png)](before-landing-mobile.png) | [![Capa mobile depois](landing-mobile.png)](landing-mobile.png) |
| Entrada | [![Entrada desktop antes](before-login-desktop.png)](before-login-desktop.png) | [![Entrada desktop depois](login-desktop.png)](login-desktop.png) | [![Entrada mobile antes](before-login-mobile.png)](before-login-mobile.png) | [![Entrada mobile depois](login-mobile.png)](login-mobile.png) |
| Coleção | [![Coleção desktop antes](before-characters-desktop.png)](before-characters-desktop.png) | [![Coleção desktop depois](characters-desktop.png)](characters-desktop.png) | [![Coleção mobile antes](before-characters-mobile.png)](before-characters-mobile.png) | [![Coleção mobile depois](characters-mobile.png)](characters-mobile.png) |
| Ficha | [![Ficha desktop antes](before-sheet-desktop.png)](before-sheet-desktop.png) | [![Ficha desktop depois](sheet-desktop.png)](sheet-desktop.png) | [![Ficha mobile antes](before-sheet-mobile.png)](before-sheet-mobile.png) | [![Ficha mobile depois](sheet-mobile.png)](sheet-mobile.png) |
| Dados | [![Dados desktop antes](before-dice-desktop.png)](before-dice-desktop.png) | [![Dados desktop depois](dice-desktop.png)](dice-desktop.png) | [![Dados mobile antes](before-dice-mobile.png)](before-dice-mobile.png) | [![Dados mobile depois](dice-mobile.png)](dice-mobile.png) |

## Sistema visual

- Fundo `#0D1117`, superfícies `#1B2428` e `#273238`, bordas `#4A4233`, texto `#EDE4CE` e apoio `#A6ADAA`. Os tokens HSL alimentam Tailwind e shadcn/ui.
- Texto escuro `#0D1117` sobre ouro `#C9A66B` tem contraste calculado de 8,25∶1 e sobre esmeralda `#34D399`, 9,84∶1. O caderno usa tinta escura sobre pergaminho. Os controles têm foco visível e respeitam a preferência por movimento reduzido.
- Tipografia do sistema, gradientes CSS e três ilustrações originais do repositório (`citadel.svg`, `traveler.svg` e `crest.svg`). As silhuetas e facetas dos dados foram desenhadas em SVG no componente DiceRoller para esta versão. Ícones Lucide. [Avisos de licença e SRD 5.1](../../THIRD_PARTY_NOTICES.md).

## Validação local

| Verificação | Antes | Depois |
|---|---|---|
| TypeScript, build e npm audit | Aprovados, zero vulnerabilidades | Aprovados, zero vulnerabilidades |
| ESLint | 7 avisos de Fast Refresh | Mesmos 7 avisos, zero erros |
| Testes de domínio e API | 11 aprovados | 11 aprovados |
| Playwright em Chrome | 6 aprovados | 6 aprovados |
| axe nas telas amostradas | 18 análises sem violações | 33 análises sem violações |

Usamos Node 22, dependências instaladas com `npm ci` e MongoDB 7.0.24 descartável. A captura inicial usou o frontend original e instrumentação de captura no Playwright. Para atualizar as imagens atuais, use `SCREENSHOTS=1` em `npm run e2e`. Os arquivos com prefixo `before-` ficam preservados.

Os seis cenários combinam pt-BR, inglês e japonês com desktop e celular emulado. Cobrem cadastro, login, campo obrigatório, criação, edição, itens, magias, notas, salvamento, recarga, troca de idioma, quantidade inválida de dados, rolagem, logout, acesso negado entre contas e exclusão. O teste de cancelamento usa Escape e verifica a devolução do foco. A entrada usa Enter no desktop e toque emulado no celular. Os testes de Google usam credenciais fictícias, assinatura local e chaves simuladas.

O teste de largura verifica rolagem horizontal em 320, 390, 768, 1024 e 1440 px nos três idiomas e com zoom CSS de 200% a 1440 px. A amostra axe cobre login, coleção, ficha, dados e diálogo de exclusão, além da capa em desktop. Para tags WCAG 2 A, AA e 2.1 AA, os resultados representam somente os estados avaliados.

## Build de produção

Soma dos arquivos JS e CSS em `apps/frontend/dist/assets` em bytes, com gzip calculado por arquivo pelo zlib do Node. Inclui os módulos carregados sob demanda.

| Recurso | Antes | Depois | Diferença |
|---|---:|---:|---:|
| JS | 475059 | 475912 | +853 |
| JS gzip | 160919 | 161863 | +944 |
| CSS | 59939 | 68690 | +8751 |
| CSS gzip | 10842 | 14388 | +3546 |

O aumento inclui estilos de layout, superfícies e estados responsivos. Essas medidas não estimam o tempo de carregamento nem os bytes da primeira navegação.

## Limites

Ficam pendentes a revisão visual do proprietário, o uso de leitor de tela, zoom nativo, aparelhos físicos e navegadores de outros motores. O login Google real depende do ambiente autorizado. Os testes locais não acessaram Atlas nem serviços de produção. Consulte [Verify](https://github.com/VinihAugs/RPG/actions/workflows/ci.yml) para a execução remota.
