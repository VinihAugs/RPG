# Escape na confirmação de exclusão

## Reprodução

Base `afab5fe6a52bab3fa614d9625bad47ea5afecf4a`, dependências do lockfile instaladas com `npm ci`. A [execução 53204362673](https://github.com/VinihAugs/RPG/actions/runs/53204362673) falhou em quatro dos seis projetos. Em `tests/flow.spec.cjs:230` o Playwright procurou o botão de exclusão durante dez segundos após Escape. O log remoto registra a ausência do botão na consulta por papel e nome. Não contém o DOM daquela execução.

Reproduzimos localmente com Chromium headless 1260, Node 22, Windows, movimento reduzido, um worker, dados fictícios e MongoDB descartável. O Ubuntu local não tinha as ferramentas de teste instaladas. A verificação remota usa Ubuntu.

Para estressar o fluxo, uma cópia temporária do teste repetiu até 12 vezes a sequência abrir, verificar foco em Cancelar, pressionar Escape e verificar foco no acionador. A primeira falha interrompia o projeto. Registramos eventos de teclado, foco, animação e mutações do diálogo, estado do acionador e um recorte da árvore acessível. Sem gravar requisições, armazenamento da sessão ou credenciais.

| Projeto isolado antes da correção | Primeira falha |
|---|---:|
| pt-BR mobile | 3ª abertura |
| en desktop | 3ª abertura |
| ja desktop | 2ª abertura |
| ja mobile | 2ª abertura |

Na rodada conjunta anterior, os seis projetos falharam na segunda abertura. Após a correção, todos completaram as 12 aberturas, totalizando 72 retornos de foco. A instrumentação temporária foi removida.

## Diagnóstico

No caso isolado pt-BR mobile, o registro relativo à página mostrou a seguinte sequência.

| Tempo | Evento | Diálogo | Foco |
|---|---|---|---|
| 1486 ms | Atualização da camada | aberto | Excluir Lyra da Lua |
| 1488 ms | Foco inicial | aberto | Cancelar |
| 1495 ms | Escape pressionado e solto | aberto | Cancelar |
| 1512 ms | Animação de entrada concluída | aberto | Cancelar |
| 11507 ms | Falha da asserção | aberto | Cancelar |

O botão original continuava conectado e visualmente renderizado, com `tabIndex=0` e `aria-label="Excluir Lyra da Lua"`. Seu ancestral tinha `aria-hidden=true`. O recorte acessível continha o diálogo “Excluir Personagem” e a pergunta de confirmação. A galeria permanecia oculta para tecnologia assistiva, como esperado enquanto o modal está aberto. Não houve perda do modo de gerenciamento nem desmontagem do botão.

O foco inicial de AlertDialog pode ocorrer antes de a camada estar pronta para Escape. Em `@radix-ui/react-dismissable-layer@1.1.11`, a camada é registrada em um efeito e o tratador de Escape verifica se seu índice é o da camada superior. Nas falhas reproduzidas, Escape chegou antes de o conteúdo receber o estilo inline `pointer-events: auto` da camada ativa. Não houve transição para fechado. Nos fechamentos bem-sucedidos observamos estado fechado, desmontagem, retirada de `aria-hidden` e foco no acionador. A janela de abertura foi reproduzida localmente. O índice interno do Radix e os eventos da execução remota original não foram medidos diretamente.

## Correção e regressão

- Em `Characters.tsx`, o conteúdo trata Escape se o evento chegar sem ter sido consumido, fora de composição IME. Apenas fecha o diálogo controlado. O Radix continua responsável pela modalidade, pelo foco inicial e pelo fechamento normal. Nenhum listener global foi adicionado.
- Escape e Cancelar devolvem o foco ao acionador conectado. Se ele não existir, o destino é o botão de gerenciamento. Ao confirmar, usamos esse destino estável desde o fechamento, pois a atualização assíncrona pode remover o botão da linha depois da restauração. A exclusão continua dependendo de confirmação explícita.
- Em `tests/flow.spec.cjs`, o teste envia Escape assim que Cancelar recebe foco. Aguarda a remoção do diálogo, inclusive se oculto, e verifica visibilidade e foco pelo nome acessível original. Reabre por Enter, navega com Tab e Shift+Tab, cancela pelo botão, reabre, executa axe, confirma a exclusão e verifica o foco e a persistência após recarga. Sem atrasos fixos, tentativas extras ou mudança nos limites de tempo.

## Resultados locais


Três execuções independentes completas de `npm run e2e` passaram com 6/6 projetos cada (18/18). Entre a segunda e a última, uma tentativa foi interrompida antes dos testes por `fassert()` ao iniciar o MongoDB descartável. Havia cerca de 236 MB livres. Após remover apenas os diretórios temporários desta investigação, a nova execução passou. O log não identifica de forma conclusiva o motivo do erro do processo.

`npm ci`, typecheck, lint (sete avisos preexistentes), `npm test` (11/11), build, audit (zero vulnerabilidades) e `git diff --check` passaram. Nenhum teste usou produção.
