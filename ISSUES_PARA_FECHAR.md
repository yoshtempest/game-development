# Issues que você pode fechar

Situação em 2026-12-24. Comparei o texto de cada issue aberta citada aqui com o código. Isso não é o mesmo que jogar cada uma do início ao fim: se quiser garantia, teste antes de fechar.

## Pode fechar (15)

| Issue | Título | O que foi feito | Commit |
|---|---|---|---|
| [#40](https://github.com/yoshtempest/game-development/issues/40) | Pesca | Barragem com pesca de 2 a 7 s, varas por ranque, 0,5% de Leviathan e o dobro de chance de pet no fim de semana. | `7a9e834de` |
| [#41](https://github.com/yoshtempest/game-development/issues/41) | Alfas | Aura vermelha, fala da issue, ataques próprios e o título Caçador de Alfas. | `57586a745` |
| [#67](https://github.com/yoshtempest/game-development/issues/67) | the masterpiece npc | A Obra-prima apara tudo, com 1 s entre um parry e outro, e a vida do jogador cai 1% por segundo. | `57586a745` |
| [#70](https://github.com/yoshtempest/game-development/issues/70) | the strongest man under the heavens | Só socos e chutes, esquiva constante, 100 de vida e 99,9% de redução de dano. | `57586a745`, `1d682783d` |
| [#71](https://github.com/yoshtempest/game-development/issues/71) | the world devourer npc | Dorme, acorda e fica mais forte, rápido e maior quanto mais tempo vive. | `57586a745` |
| [#74](https://github.com/yoshtempest/game-development/issues/74) | New pet interaction | Carinho e vitórias aumentam a afinidade, que chega a dobrar o efeito do pet; comida dá XP. | `a378084f3`, `88567077c` |
| [#136](https://github.com/yoshtempest/game-development/issues/136) | Agricultor | Plantações por nível, com colheita e forma rara. As imagens que faltam estão em `IMAGENS_FALTANDO.md`. | `fa35ecb9d` |
| [#146](https://github.com/yoshtempest/game-development/issues/146) | Iscas | Iscas de batalha sempre trazem monstro; a de recurso nunca traz. Saem da terra fofa da barragem. | `7a9e834de` |
| [#182](https://github.com/yoshtempest/game-development/issues/182) | Character passive habilities | Os 12 personagens têm passiva em `data/characters/passives`. | `e88b21c1d` |
| [#301](https://github.com/yoshtempest/game-development/issues/301) | Denis Battle | Incêndio com 1% da vida por segundo, pistola com chumbo explosivo, toque que carboniza e o domínio cancelado pelo Sistema. | `9c676a39e` |
| [#477](https://github.com/yoshtempest/game-development/issues/477) | A habilidade de Rapariga vai ser invocar um gato para batalha, esse gato pode ser | Os 9 gatos da lista, cada um com o próprio efeito. | `34c59afdd` |
| [#542](https://github.com/yoshtempest/game-development/issues/542) | Melhorias para o OnBoarding | Dicas por aparelho e menu Continuar, Novo jogo, Configurações e Créditos, com o progresso do slot. | `beba8aec5`, `5c16858fb` |
| [#669](https://github.com/yoshtempest/game-development/issues/669) | Adicionar evento aleatório de interferência nos portais do Doofus Rick | O "Eu" aparece nos portais e usa as habilidades do personagem do jogador. | `ab65aad41` |
| [#693](https://github.com/yoshtempest/game-development/issues/693) | O Rei piu deve ficar sentado em um trono emcima de um palanque assistindo os pius imperiais… | Trono, pius imperiais, chute de entrada, voo com penas e o ovo de fênix. | `57586a745` |
| [#868](https://github.com/yoshtempest/game-development/issues/868) | Samurion habilidades para o modo Escanor e modo Diane | Corte profundo e tenacidade do Escanor; Punhal Gladius e Avalanche da Diane. | `0942fcf4f` |

## Olhe antes de fechar (4)

O pedido principal está pronto, mas resta uma dúvida que só você resolve.

| Issue | Título | O que foi feito | O que conferir |
|---|---|---|---|
| [#536](https://github.com/yoshtempest/game-development/issues/536) | Plano de refatoração para o useBattleCombat | O `useBattleCombat` caiu de 2053 para 945 linhas, dividido em 9 ganchos, sem trocar a ordem (`771b0a8e3`). | Se 945 linhas já bastam para você. |
| [#546](https://github.com/yoshtempest/game-development/issues/546) | Melhorias na interface | Troca de teclas, tamanho do texto, contraste, reduzir efeitos e resposta ao toque (`2357f392b`, `fda4c67ee`). | A organização dos menus e da HUD é questão de gosto. |
| [#751](https://github.com/yoshtempest/game-development/issues/751) | Yra poderá utilizar habilidades diferentes com base na sequência de selos. | A sequência de selos decide a magia (`data/characters/yra/seals.ts`). | A issue não tem descrição: veja se os combos são os que você queria. |
| [#292](https://github.com/yoshtempest/game-development/issues/292) | Manim battle | Átomo, chutes, poções, cálculos, "tá bom?" e as bombas de 1 minuto (`4507cf2f2`). | Não achei a silhueta do jogador no fim, e falta a imagem da poção. |

## Ainda não feche (19)

Têm trabalho feito, mas falta uma parte do que a issue pede.

| Issue | Título | O que falta |
|---|---|---|
| [#56](https://github.com/yoshtempest/game-development/issues/56) | As cartas dropadas por npcs devem ter | A carta gira em 3D, mas ainda não encanta equipamentos. |
| [#57](https://github.com/yoshtempest/game-development/issues/57) | Ajustar isso para melhorar a retenção inicial do jogo | Faltam a cutscene de abertura e algo a descobrir no primeiro mapa. |
| [#138](https://github.com/yoshtempest/game-development/issues/138) | Criar mecânicas de iscas para a pesca | As iscas funcionam, mas não existe a loja do Jax, o Pescador. |
| [#247](https://github.com/yoshtempest/game-development/issues/247) | Ematron habilities | Faltam a transformação SSJ e o Kaioken. |
| [#289](https://github.com/yoshtempest/game-development/issues/289) | Neimito battle | Só a fase 1. Faltam molas, pedras flutuantes, pisão e a fase 2. |
| [#298](https://github.com/yoshtempest/game-development/issues/298) | As irmãs planetárias seram duas npcs juntas na mesma batalha, Netali e Marquesa | Falta a luta da fusão Maria Maria: a fase 2 usa o ataque padrão. |
| [#418](https://github.com/yoshtempest/game-development/issues/418) | Sistema de afinidade | Há afinidade, mas não os diálogos com escolha. |
| [#444](https://github.com/yoshtempest/game-development/issues/444) | Mahoraga, boss super tank em shibuya, boss de evento, 1 vez por dai, o mahoraga aparece (de… | Evento, aviso e esferas prontos. Falta o Megumi, que vende a técnica do pet. |
| [#445](https://github.com/yoshtempest/game-development/issues/445) | Doofus Rick anda pela bocaina e pode ser encontrado em qualquer lugar | Conversa e sala de portais prontas, mas ele fica só na entrada do Jomasio e os mundos levam direto ao chefe. |
| [#454](https://github.com/yoshtempest/game-development/issues/454) | Caso o jogador esteja com o pet "rapariga" equipado, o npc gato falante possui uma interação… | Diálogos prontos, mas o Gato Falante não está em nenhuma cena. |
| [#457](https://github.com/yoshtempest/game-development/issues/457) | Rick tóxico npc lendário | Faltam a missão das cápsulas e o pântano explorável. |
| [#458](https://github.com/yoshtempest/game-development/issues/458) | Batalha com Rick tóxico | Faltam os 5 bichos, o laser do Morty e a expansão de domínio. |
| [#521](https://github.com/yoshtempest/game-development/issues/521) | SrGuaxinim, habilidades | Não encontrei a bolha explosiva. |
| [#663](https://github.com/yoshtempest/game-development/issues/663) | Animações para personagens no modo explore | Faltam sprites de espera e a animação especial de cada personagem. |
| [#664](https://github.com/yoshtempest/game-development/issues/664) | Melhorar desempenho do jogo pois está muito pesado em celulares, estudar abordagens para res… | Falta medir em celular real (`docs/melhorias/medir-no-celular.md`). |
| [#668](https://github.com/yoshtempest/game-development/issues/668) | Plano de otimização para o modo online | Falta o rollback (`docs/melhorias/online.md`). |
| [#674](https://github.com/yoshtempest/game-development/issues/674) | Percebi que no Otpokemon, tudo tem uma animação para parecer que o mundo está vivo, apesar d… | Faltam chuva, neblina e vegetação que se mexe. |
| [#675](https://github.com/yoshtempest/game-development/issues/675) | O npc Alfa, Edson possui a habilidade "smell" em que ele troca para o sprite smell e depois… | Faltam os sprites `smell` e `yelling`, o escudo e a espada. |
| [#739](https://github.com/yoshtempest/game-development/issues/739) | O carregamento de energia para cada personagem irá consistir em | Só a Yra tem a pasta `energy/`. |

As outras issues abertas não entraram: dependem de arte, de áudio ou de conteúdo novo. Veja `ISSUES_NAO_RESOLVIDAS.md`.

## Fechar todas de uma vez

Fecha só as da primeira tabela:

```bash
for n in 40 41 67 70 71 74 136 146 182 301 477 542 669 693 868; do gh issue close $n; done
```
