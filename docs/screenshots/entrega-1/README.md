# Validação da Entrega 1 em navegador real

Feita em 14/12/2026 sobre a `main` (`c764518`), com o Chrome instalado, depois do fechamento do código da Entrega 1. As imagens estão em `docs/screenshots/entrega-1/`. O resultado bruto está em `resultado-navegador.json`.

## Como foi feito
- O `dist/` foi servido localmente com os **mesmos cabeçalhos do `netlify.toml`** (CSP, `X-Robots-Tag` etc.) e o mesmo fallback de rotas. Não é o Netlify de verdade: o site não foi publicado.
- 19 páginas × celular (360 px) e computador (1440 px) × tema claro e escuro = **76 combinações**. Em cada uma: print da página inteira, axe-core completo (WCAG 2.0 a 2.2 AA, **inclusive contraste**, que o jsdom não mede), erros de console e de CSP, requisições com falha e rolagem horizontal.
- Rolagem horizontal também em 320, 360, 768, 1440 e 1920 px nas 19 páginas.
- Teclado (Tab, Enter e Esc), persistência do tema e árvore de acessibilidade.
- Não há capturas de categoria nem de profissional dos Serviços do Bosque, por mostrarem dados reais (regra do README).

## Resultado
| Verificação | Resultado |
|---|---|
| Erros de console, CSP, exceções e requisições com falha | **0** nas 76 combinações |
| Rolagem horizontal (320, 360, 768, 1440 e 1920 px) | **nenhuma** nas 19 páginas |
| Contraste (axe, navegador real) | **medido nas 76 combinações; sem falhas** |
| `noindex` | presente nas 19 páginas |
| Tema: preferência do sistema, botão, persistência e "piscar" | **ok**: o tema certo já está aplicado no `DOMContentLoaded`; o botão troca o texto; a escolha vale em outra página |
| Teclado: link "Pular para o conteúdo" | primeiro item do Tab |
| Teclado: foco visível | presente nos 9 primeiros itens do Tab |
| Menu pelo teclado | Enter abre, o foco vai para "Fechar menu", Tab fica dentro do painel e Esc fecha devolvendo o foco ao botão "Menu" |
| Formulário de Ocorrências vazio | resumo de erros recebe o foco e lista os 4 campos obrigatórios |
| **axe: violações** | **1 regra, em todas as páginas** (achado 1, corrigido depois na AB-058) |

## Achados
1. **Logo do cabeçalho (axe `label-content-name-mismatch`, "serious", WCAG 2.5.3).** O link `.header__brand` tem `aria-label` ("Parque Residencial Bosque da Mata, Associação de Moradores"), mas o axe não encontra o texto visível dentro do nome acessível. Aparece em **todas as páginas**. Efeito: quem comanda o site por voz pode não conseguir acionar o logo dizendo o que vê. **Corrigido na AB-058 (PR #114).**
2. **`main` sem proteção.** A API do GitHub informa `protected: false` e nenhum ruleset, mas o `docs/status/AB-037.md` registra um ruleset "informado pela responsável". Conferir em *Settings → Rules*. Hoje o único freio é o merge ser manual.
3. **Configurações do repositório (AB-002).** Token do Actions só de leitura e sem poder aprovar PRs: **ok**. Aprovação de workflows de colaboradores externos: está em "somente primeiros colaboradores"; o guia pede aprovação para externos. Secret scanning e push protection: **ativos**. Dependabot (atualizações de segurança): **desativado**, sem `dependabot.yml`.
4. **Natal do Bosque já passou.** Em 14/12 a página Eventos ainda o mostra sem aviso de que foi ontem (o botão de presença já some). O calendário marca o dia 14 como "hoje".
5. **Cosmético, 320 px:** o logo quebra em três linhas ("BOSQUE da / MATA"), sem rolagem horizontal.
6. **Cosmético, 360 px:** na lista de erros do formulário, o marcador da lista fica na segunda linha de cada mensagem.
7. **Não conclusivo:** em 1 de 18 toques de Tab com o menu aberto, o foco não ficou em nenhum elemento (pode ser a passagem pela barra do navegador, que o modo sem janela não mostra). Vale repetir à mão.

## Validação em 14/12/2026 nos sites publicados
Depois da publicação, a mesma validação foi repetida no Chrome real, no **site de teste (staging)** e no **site público no Netlify**. Detalhes no comentário do PR #108.

| Verificação | Resultado |
|---|---|
| Combinações | 19 páginas × celular e computador × claro e escuro = **76 combinações** |
| axe (contraste medido) | **0 violações** |
| Rolagem horizontal | **nenhuma**, de 320 a 1920 px |
| Tema | claro por padrão com o sistema em modo escuro |
| Cabeçalhos de segurança e `noindex` | presentes |
| Aviso `browsing-topics` no console | achado no site real e **corrigido na AB-061 (PR #120)** |
| Avisos de CSP (só no site público) | vêm de um script que o Netlify injeta na produção (`/.netlify/scripts/hud`), **não** do código do projeto |

## Conteúdo conferido em fontes oficiais (14/12/2026)
| Item | Resultado |
|---|---|
| SAMAE: (48) 3263-4065 (atendimento, seg. a sex., 8h às 17h), (48) 3220-0713 (plantão de água e esgoto, sáb., dom. e feriados) e 115 | **Confirmados no site do SAMAE.** O site não informa horário do plantão além de "sáb, dom e feriados" nem a finalidade do 115 |
| Feriados municipais 20/01 (São Sebastião) e 13/06 (Dia do Município) | **Confirmados** na página da Comarca de Tijucas (TJSC); a Câmara cita a Lei 2.662/2016 para o 20/01 |
| Nomes dos códigos 100, 180, 181, 188, 191, 197, 198 e 199 | **Conferem** com a lista da Anatel. A página só traz o nome do serviço: não diz que cada um é atendido em Tijucas |
| Celesc 0800 048 0196 (emergência) e 0800 048 0120 (comercial) | Confirmados em reportagens e comunicados, **não** no site da Celesc |
| Data Magna: 16/08/2026 e 15/08/2027 | A regra "domingo seguinte a 11/08" aparece num decreto reproduzido por site secundário; as datas conferem com o cálculo. **Texto da Lei 18.531/2022 não lido** |
| 188 | O rótulo do site é o da Anatel ("Linha da Vida - Ministério da Saúde"). Na prática o 188 é o CVV; esse ponto veio de busca, não de página oficial |

**Segue sem conferência:** texto da Lei municipal 2.662/2016, a base legal do 13/06, Celesc no site oficial, cobertura dos códigos da Anatel em Tijucas, calendário do TRE-SC, 25/11 e a Sexta-feira Santa de 2027.

## O que esta validação não cobre
- Publicação real: cabeçalhos, CSP, redirecionamentos e rotas no Netlify só podem ser conferidos depois do deploy (roteiro em `docs/PUBLICACAO.md`).
- Leitor de tela de verdade (VoiceOver, NVDA): foi usada só a árvore de acessibilidade.
- Outros navegadores (Safari, Firefox) e celulares reais.
- Aprovação dos textos, das regras de formulário e das decisões de privacidade: dependem da responsável.

## Prints
Página inteira. "Celular" = 360 px; "computador" = 1440 px.

| Página | Celular claro | Celular escuro | Computador claro | Computador escuro |
|---|---|---|---|---|
| Início | [ver](paginas/inicio/celular-claro.jpg) | [ver](paginas/inicio/celular-escuro.jpg) | [ver](paginas/inicio/computador-claro.jpg) | [ver](paginas/inicio/computador-escuro.jpg) |
| Área do morador (login) | [ver](paginas/area-do-morador/celular-claro.jpg) | [ver](paginas/area-do-morador/celular-escuro.jpg) | [ver](paginas/area-do-morador/computador-claro.jpg) | [ver](paginas/area-do-morador/computador-escuro.jpg) |
| Cadastro | [ver](paginas/cadastro/celular-claro.jpg) | [ver](paginas/cadastro/celular-escuro.jpg) | [ver](paginas/cadastro/computador-claro.jpg) | [ver](paginas/cadastro/computador-escuro.jpg) |
| Quem somos | [ver](paginas/quem-somos/celular-claro.jpg) | [ver](paginas/quem-somos/celular-escuro.jpg) | [ver](paginas/quem-somos/computador-claro.jpg) | [ver](paginas/quem-somos/computador-escuro.jpg) |
| Calendário | [ver](paginas/calendario/celular-claro.jpg) | [ver](paginas/calendario/celular-escuro.jpg) | [ver](paginas/calendario/computador-claro.jpg) | [ver](paginas/calendario/computador-escuro.jpg) |
| Reuniões e atas | [ver](paginas/reunioes-e-atas/celular-claro.jpg) | [ver](paginas/reunioes-e-atas/celular-escuro.jpg) | [ver](paginas/reunioes-e-atas/computador-claro.jpg) | [ver](paginas/reunioes-e-atas/computador-escuro.jpg) |
| Código de conduta | [ver](paginas/codigo-de-conduta/celular-claro.jpg) | [ver](paginas/codigo-de-conduta/celular-escuro.jpg) | [ver](paginas/codigo-de-conduta/computador-claro.jpg) | [ver](paginas/codigo-de-conduta/computador-escuro.jpg) |
| Grupos de WhatsApp | [ver](paginas/grupos-de-whatsapp/celular-claro.jpg) | [ver](paginas/grupos-de-whatsapp/celular-escuro.jpg) | [ver](paginas/grupos-de-whatsapp/computador-claro.jpg) | [ver](paginas/grupos-de-whatsapp/computador-escuro.jpg) |
| Ocorrências | [ver](paginas/ocorrencias/celular-claro.jpg) | [ver](paginas/ocorrencias/celular-escuro.jpg) | [ver](paginas/ocorrencias/computador-claro.jpg) | [ver](paginas/ocorrencias/computador-escuro.jpg) |
| Telefones úteis | [ver](paginas/telefones-uteis/celular-claro.jpg) | [ver](paginas/telefones-uteis/celular-escuro.jpg) | [ver](paginas/telefones-uteis/computador-claro.jpg) | [ver](paginas/telefones-uteis/computador-escuro.jpg) |
| Eventos | [ver](paginas/eventos/celular-claro.jpg) | [ver](paginas/eventos/celular-escuro.jpg) | [ver](paginas/eventos/computador-claro.jpg) | [ver](paginas/eventos/computador-escuro.jpg) |
| Fotos | [ver](paginas/fotos/celular-claro.jpg) | [ver](paginas/fotos/celular-escuro.jpg) | [ver](paginas/fotos/computador-claro.jpg) | [ver](paginas/fotos/computador-escuro.jpg) |
| Parceiros | [ver](paginas/parceiros/celular-claro.jpg) | [ver](paginas/parceiros/celular-escuro.jpg) | [ver](paginas/parceiros/computador-claro.jpg) | [ver](paginas/parceiros/computador-escuro.jpg) |
| Espaço Pet | [ver](paginas/espaco-pet/celular-claro.jpg) | [ver](paginas/espaco-pet/celular-escuro.jpg) | [ver](paginas/espaco-pet/computador-claro.jpg) | [ver](paginas/espaco-pet/computador-escuro.jpg) |
| Registrar pet | [ver](paginas/espaco-pet-registrar/celular-claro.jpg) | [ver](paginas/espaco-pet-registrar/celular-escuro.jpg) | [ver](paginas/espaco-pet-registrar/computador-claro.jpg) | [ver](paginas/espaco-pet-registrar/computador-escuro.jpg) |
| Página do pet | [ver](paginas/pet/celular-claro.jpg) | [ver](paginas/pet/celular-escuro.jpg) | [ver](paginas/pet/computador-claro.jpg) | [ver](paginas/pet/computador-escuro.jpg) |
| Faça parte | [ver](paginas/faca-parte/celular-claro.jpg) | [ver](paginas/faca-parte/celular-escuro.jpg) | [ver](paginas/faca-parte/computador-claro.jpg) | [ver](paginas/faca-parte/computador-escuro.jpg) |
| Serviços do Bosque (lista de categorias) | [ver](paginas/servicos-do-bosque/celular-claro.jpg) | [ver](paginas/servicos-do-bosque/celular-escuro.jpg) | [ver](paginas/servicos-do-bosque/computador-claro.jpg) | [ver](paginas/servicos-do-bosque/computador-escuro.jpg) |
| Página não encontrada | [ver](paginas/pagina-nao-encontrada/celular-claro.jpg) | [ver](paginas/pagina-nao-encontrada/celular-escuro.jpg) | [ver](paginas/pagina-nao-encontrada/computador-claro.jpg) | [ver](paginas/pagina-nao-encontrada/computador-escuro.jpg) |

**Outras larguras e interações**
- 320 px, início: [claro](larguras/inicio-320-claro.jpg), [escuro](larguras/inicio-320-escuro.jpg) · 768 px: [início](larguras/inicio-768-claro.jpg)
- 1920 px: [início claro](larguras/inicio-1920-claro.jpg), [início escuro](larguras/inicio-1920-escuro.jpg), [calendário claro](larguras/calendario-1920-claro.jpg), [calendário escuro](larguras/calendario-1920-escuro.jpg), [ocorrências claro](larguras/ocorrencias-1920-claro.jpg), [ocorrências escuro](larguras/ocorrencias-1920-escuro.jpg)
- Menu aberto (360 px): [claro](interacoes/menu-aberto-360-claro.jpg), [escuro](interacoes/menu-aberto-360-escuro.jpg) · menu pelo teclado: [computador](interacoes/menu-teclado-computador.jpg)
- Formulários vazios com erros: [ocorrências, celular](interacoes/ocorrencias-erros-celular.jpg), [ocorrências, computador](interacoes/ocorrencias-erros-computador.jpg), [cadastro, celular](interacoes/cadastro-erros-celular.jpg)
- Foco do teclado: [início](interacoes/foco-teclado-inicio.jpg)

## Correção de 16/12/2026 — tema escuro nas validações posteriores à AB-059
As validações feitas **depois** da AB-059 (14/12/2026, no site de teste e no público) emulavam a preferência de tema do sistema para o "escuro", que o site ignora desde essa mudança; esses casos "escuro" repetiram o claro. A validação de 76 combinações com o escuro de verdade foi refeita em 16/12/2026 (0 violações do axe, contraste medido): ver `docs/screenshots/onda-0/README.md`. Os prints desta pasta, feitos antes da AB-059, não são afetados.
