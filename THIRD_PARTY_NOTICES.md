# Third-party notices · Inventário de conteúdo

Escopo da árvore de trabalho da main. Este documento diferencia os arquivos distribuídos pela SPA, os exemplos locais e os dados que só aparecem se alguém os fornecer. A [licença MIT do projeto](LICENSE) cobre o código sob titularidade do projeto. As licenças e condições dos titulares continuam aplicáveis aos demais materiais. Este levantamento técnico não certifica conformidade jurídica.

## Inventário

| Recurso | Classificação | Evidência, uso e decisão |
|---|---|---|
| apps/frontend/src/assets/citadel.svg e traveler.svg | Original desta etapa | Ilustrações vetoriais criadas em código com assistência de IA. A paisagem com castelo atende início, autenticação e lista. O viajante é o avatar padrão. Não incorporam fontes, imagens ou vetores externos. |
| apps/frontend/public/crest.svg | Original desta etapa | Ícone geométrico vetorial referenciado pelo HTML. |
| hero-bg.jpg, dungeon-bg.jpg, character-placeholder.jpg, favicon.ico e placeholder.svg anteriores | Procedência desconhecida | Sem comprovantes na árvore de referência. Substituídos ou retirados da versão atual. O histórico e outras branches podem reter os originais. Não reutilizar sem prova de autorização. |
| docs/screens, incluindo en e ja | Capturas do projeto | Imagens do navegador geradas por tests/flow.spec.cjs com dados fictícios. Incorporam componentes e ícones indicados abaixo. |
| lucide-react e elementos derivados de Feather | Licenças permissivas ISC e MIT | Ícones de navegação, ações, dados e idiomas. [Lucide](https://lucide.dev/license) e [Feather](https://github.com/feathericons/feather/blob/main/LICENSE). Avisos abaixo. |
| Componentes em apps/frontend/src/components/ui, Radix | Licenças permissivas MIT | Código adaptado de [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) e primitivas [Radix](https://github.com/radix-ui/primitives). As adaptações incluem acessibilidade, tema e mensagens. |
| Fontes | Licenciadas pelo ambiente do leitor | CSS usa fontes do sistema, com preferência por Yu Gothic UI, Hiragino ou Noto Sans JP disponíveis. Não há arquivo de fonte embutido ou distribuído. Para incorporar uma fonte futuramente, verificar o arquivo de licença da distribuição escolhida. |
| Botão Google e marca | Uso condicionado às regras do titular | Renderização pelo SDK oficial opcional. [Diretrizes de identidade](https://developers.google.com/identity/branding-guidelines). Não há cópia local do logotipo. |
| Textos de navegação e feedback | Originais do projeto e adaptações desta etapa | Catálogos em apps/frontend/src/locales, escritos para esta interface com assistência de IA. Japonês pendente de revisão editorial por falante nativo. |
| Classes, raças e atributos em packages/domain e locales | Referências ao SRD e adaptações próprias | 12 classes, nove opções de raça e seis atributos. Rótulos traduzidos, sem compêndio de descrições oficiais. Termos japoneses e portugueses são escolhas de localização do projeto. |
| Vida, CA, modificadores, experiência e dados | Implementação própria com referência ao SRD 5.1 | Cálculo simplificado e limites de produto. Não implementa progressão de classe, catálogo de itens, efeitos de magia ou regras oficiais completas. |
| apps/backend/scripts/seedDatabase.js | Procedência desconhecida e reutilização potencialmente restrita | Declara fonte CSV sem licença anexada, inclui sub-raças, habilidades e traduções além do recorte verificado do SRD. Não alimenta a interface nem roda no deploy. Evitar distribuir o seed separadamente e obter permissão ou substituir os registros por exemplos próprios revisados antes de reutilizá-los. |
| Catálogos legados person, arquivos CSV/JSON externos e imagens de personagens | Procedência desconhecida | Dados não fornecidos para auditoria. Não habilitar acesso ao catálogo em produção sem autorização e triagem. Usar o avatar local ou imagens próprias. |
| Equipamentos, magias, descrições, nomes e notas | Conteúdo do usuário | Os formulários guardam entradas livres. A licença do projeto não autoriza redistribuir o conteúdo de jogadores ou de livros. A demonstração usa apenas exemplos simples fictícios. |

Não foi identificado material com evidência suficiente para classificação como domínio público. O lockfile registra as versões das dependências. Preserve também os avisos dos pacotes ao redistribuir software.

## System Reference Document

This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under CC BY 4.0 ([Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/legalcode)).

[PDF oficial SRD 5.1, aviso da primeira página](https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf) · [Edições do SRD](https://www.dndbeyond.com/srd) · [Condições CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Changes include translated labels, a subset of character options and simplified calculations. No endorsement is implied. A disponibilidade do SRD não estende a licença a livros, cenários, marcas, traduções oficiais ou ilustrações externas. Ao distribuir material do SRD, mantenha o aviso da edição aplicável, a indicação de alterações e o link de licença.

## UI license notices

~~~text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

MIT License

Copyright (c) 2013-2022 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

MIT License

Copyright (c) 2022 WorkOS

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
~~~
