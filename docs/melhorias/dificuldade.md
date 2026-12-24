# Dificuldade das batalhas

Avaliação e plano de 24/12/2026, aplicado por etapas no mesmo dia. O andamento está em "Resultado".

## Veredito

**Sim, está fácil no Médio**, sobretudo comuns, raros e a maioria dos chefes. O **Insano erra para o outro lado**: o chefe mata em 2 golpes e vira esponja de dano. Falta o meio-termo, a luta longa em que errar custa caro mas não encerra tudo.

## Como foi medido

1. **Contas** com as fórmulas do próprio jogo, com o jogador no nível próximo ao do NPC, sem equipamento, metade dos pontos em Força e metade em Resistência.
2. **Lutas reais** com um robô que só anda até o inimigo mais próximo e aperta ataque. Não esquiva, não bloqueia e não usa habilidade.

Limites: uma luta por caso, só com Marshadow (que renasce como Vastolord), sem equipamento. Um jogador de verdade vai melhor que o robô. Em contato, o robô tirou cerca de 30 de vida por segundo.

| Luta no Médio, antes do plano | Resultado do robô |
| --- | --- |
| Morto de Fome, nv. 1 contra 1 | venceu em 6 s, com 90% da vida |
| Maugrelo, nv. 9 contra 10 | venceu as duas fases em 24 s, com 41% da vida |
| Deise, nv. 7 contra 8 | ainda lutava aos 32 s, com 9% da vida: ela ataca de longe |

Deise mostra o caminho: tinha os mesmos números dos outros chefes e era difícil só pelo **comportamento**.

> A primeira medição deste documento estava errada: o robô não enxergava o inimigo e batia parado. Os números acima são da medição refeita, com o balanceamento antigo.

## Causas

1. **Vida quase fixa.** `90 + nível × 1,5 a 6` no Médio: um chefe de nível 9 tem 130 de vida, contra 102 de um comum de nível 2.
2. **Comum e raro não acompanham o jogador.** Cada nível dá pelo menos 10 de vida e 2 de armadura ao jogador, e só 0,4 a 0,9 de dano ao NPC. No mesmo nível, o comum precisa de 21 golpes para matar no nível 1, 35 no 10 e 54 no 20.
3. **Chefes sem nível.** Sem entrada em `NPC_LEVELS`, a batalha usa nível 1. O Maurão da rota do pandemônio cai em 5 golpes de um jogador de nível 10. `rickPrime`, `rickToxico` e `technoblade` também não têm entrada.
4. **Apertar ataque compensa.** O medidor de defesa dos NPCs existe, mas só o Piupiu o usa (`useBattleCore.ts`, `npcType !== "piupiu"`); Evil Morty também se esquiva. Os outros recebem os golpes em sequência, então bloqueio, aparo e esquiva ficam opcionais.
5. **O Insano cresce por armadura e dano.** Denis: 303 golpes para cair, 2 para matar. Verdadeira Vandinha (lendária, nv. 50) mata em 2 golpes já no Médio.
6. **Perder não custa nada.** A derrota devolve vida e energia cheias, e não tira moeda, XP nem fome. Quem paga 5 de fome é a vitória.

## Metas

| | Médio | Difícil | Insano |
| --- | --- | --- | --- |
| Golpes para vencer um comum | 15 a 20 | 20 a 25 | 25 a 30 |
| Golpes por fase de chefe | 27 a 37 | 35 a 50 | 45 a 70 |
| Golpes que o jogador aguenta de um chefe | 8 a 10 | 7 a 8 | 5 a 6 |
| Robô que só ataca contra chefe | perde | perde | perde |
| Robô que só ataca contra comum | vence com 60 a 80% | vence por pouco | perde |

## Plano

### Etapa 1: números (pequena, maior efeito imediato)

- Vida base **por classe**, dano por nível maior nos fracos e armadura menor. Tabela proposta (vida base / vida por nível / dano por nível / armadura por nível):

| Classe | Médio | Insano |
| --- | --- | --- |
| comum | 180 / 6 / 1,0 / 2 | 260 / 10 / 2 / 3 |
| raro | 260 / 9 / 1,6 / 3 | 380 / 16 / 3 / 4 |
| épico | 380 / 14 / 2,4 / 4 | 560 / 24 / 4,4 / 6 |
| chefe | 420 / 20 / 3,4 / 5 | 640 / 34 / 6 / 7 |
| lendário | 700 / 40 / 6 / 6 | 1100 / 65 / 10 / 8 |

Efeito calculado (golpes para matar o NPC / golpes para o NPC matar):

| NPC | Médio hoje | Médio proposto | Insano hoje | Insano proposto |
| --- | --- | --- | --- | --- |
| Morto de Fome | 9 / 17 | 17 / 15 | 11 / 11 | 25 / 12 |
| Vigia Joaquim | 8 / 18 | 20 / 15 | 15 / 7 | 30 / 11 |
| Slimita | 11 / 10 | 33 / 9 | 72 / 2 | 55 / 6 |
| Deise | 10 / 10 | 27 / 9 | 84 / 2 | 46 / 6 |
| Maugrelo | 11 / 9 | 29 / 8 | 112 / 2 | 50 / 5 |
| Neimito | 16 / 10 | 34 / 9 | 209 / 2 | 63 / 5 |
| Denis | 18 / 10 | 37 / 9 | 303 / 2 | 70 / 6 |
| Verdadeira Vandinha | 143 / 2 | 88 / 10 | 3026 / 1 | 177 / 6 |

- Fácil fica como está. Difícil entra entre Médio e Insano. Supremo e ômega ganham tabela própria depois.
- Dar nível a `maurao`, `rickPrime`, `rickToxico` e `technoblade`, **junto** com a tabela nova: na atual, um lendário de nível 20 mataria em 1 golpe.
- Deise já é difícil: reduzir a vida dela em `NPC_STATUS_MULTIPLIERS` se a fase triplicar.

### Etapa 2: Expansão de Domínio (obrigatória junto da 1)

A barra enche com 40 golpes. Hoje a luta acaba antes; com mais vida ela encheria sempre, e a Expansão de Marshadow e a de Escanor zeram a vida do inimigo. Contra chefe ou acima, trocar por **35% da vida máxima**. Contra comum, raro e épico, continua matando.

### Etapa 3: punir quem só aperta ataque (o que mais diverte)

- **Defesa para todos:** liberar o medidor que já existe para raro ou acima, com capacidade própria. A fórmula atual (`20 + 3 × nível + 2 × armadura`) daria a um chefe mais defesa do que vida.
- **Contragolpe:** após 5 golpes seguidos sem pausa, raro ou acima fecha a guarda e revida, com aviso visual de 400 ms. O aparo do jogador vence o contragolpe.
- **Golpe pesado avisado:** cada chefe ganha um ataque de ~25% da vida com 600 ms de preparo. Ficar parado deixa de funcionar.
- **Fúria abaixo de 30% da vida:** chefe ataca 25% mais rápido, sem ganhar dano.
- **Teto de dano:** nenhum golpe avulso tira mais de 35% da vida máxima.

Pode reaproveitar a pose de defesa e de ataque existentes. Se quiser poses novas de preparo, a arte precisa vir do autor.

### Etapa 4: acompanhar o jogador

- Encontro aleatório: nível mínimo de 70% do nível do jogador.
- Revanche de chefe: 90% do nível do jogador. Na primeira vez da história, o nível fixo continua, para quem treinou sentir a vantagem.

### Etapa 5: custo da derrota

- Perder 5 de fome e 5% das moedas do personagem, com teto. Sem tirar XP nem item.
- Vitória sem levar dano, ou com aparos, rende bônus de XP. Premiar quem joga bem vem antes de punir quem perde.

## Ordem e verificação

1. Etapas 1 e 2 juntas, depois a 3, depois 4 e 5.
2. A cada etapa, repetir as mesmas lutas do robô nas 4 dificuldades e comparar com as metas.
3. Medir também um personagem à distância (Babidi ou Laricell) e um jogador com equipamento, que ficaram fora desta avaliação.
4. Conferir o co-op, que já triplica vida, dano e armadura, e os alfas, que dobram.

## Resultado

### Etapa 1: aplicada

- Tabela por classe nas quatro dificuldades, com suprema e ômega já incluídas (`gameRules/npc/npcStats.ts`).
- Níveis: Maurão 15, Rick Prime 20, Rick Tóxico 30, Technoblade 40.
- Ajustes por NPC: Deise com 60% da vida e 80% do dano; Hungry King sem o bônus de vida; Mahoraga com o dobro da vida em vez do triplo.
- Ajudante invocado comum, raro ou épico tem metade da vida.
- Robô no Médio: Morto de Fome em 9 s, com 76% da vida (era 90%); Maugrelo passou a tirar a primeira barra de vida do robô, na 2ª fase, aos 29 s (o Bench ressuscita uma vez por luta, com a Forma Vastolord).
- O menu de Status agora lê as fórmulas da batalha.

### Etapa 2: aplicada

- Mugetsu e Sol Cruel tiram **35% da vida máxima** de chefe para cima; até épico continuam matando na hora (`gameRules/battle/domainExecute.ts`).
- Conferido no navegador contra o Hungry King (640 de vida): os dois tiraram 224, o domínio se quebrou e a luta seguiu normalmente. O Arroz, comum, morreu na hora.

### Etapa 3: aplicada

- **Contra-ataque**, **golpe pesado anunciado**, **fúria** e **teto de 35% por golpe** (`gameRules/battle/npc/npcPressure.ts` e `gameRules/battle/damage/hitCap.ts`). Aura vermelha crescendo = golpe pesado; anel azul = guarda erguida; aura laranja = fúria.
- Ficam de fora Rei Piu, Evil Morty, a Obra-prima, o Homem mais forte e o boneco de treino, que já têm defesa ou roteiro próprio.
- Contra o Maugrelo no Médio, duas estratégias já não dão no mesmo:

| Robô | Resultado |
| --- | --- |
| Só esmaga o ataque | perdeu a primeira barra de vida aos 16 s em uma luta; em outra, chegou à 2ª fase com 18% |
| Recua quando vê o aviso | chegou à 2ª fase com 43 a 50% da vida |
| Parado | cai em 16 s; o golpe pesado tirou exatos 25% |

- A fúria acelera o relógio comum de ataque e também os cronômetros próprios de Deise e Maurão, que leem `BehaviorContext.now`. Outro chefe com cronômetro próprio entra trocando `Date.now()` por ele.
- No co-op, só os golpes do líder contam para a sequência que ergue a guarda.

### Etapa 4: aplicada

- Encontro aleatório: piso de 70% do nível do jogador. Revanche de chefe: 90% do nível do jogador, se for maior que o da história (`gameRules/npc/scaledLevel.ts`).
- Conferido com um jogador nível 50: Maugrelo no nível 9 na primeira vez e no 45 na revanche; o Morto de Fome, comum da história, continua no 1.
- No co-op o nível fica fixo: cada aparelho calcula o próprio, e dois níveis diferentes dariam dois chefes diferentes.

### Etapa 5: aplicada

- Derrota: 5 de fome e 5% das moedas, com teto de 200 (`gameRules/battle/defeatCost.ts`). Conferido: 1000 moedas viraram 950, e a fome foi de 80 para 75.
- Vitória: +50% de XP sem levar golpe, +25% com 3 parries (`gameRules/battle/skillBonus.ts`). A tela de vitória passou a mostrar o XP, que antes não aparecia.

### Medição final, com as cinco etapas

Robô que só esmaga o ataque, sem equipamento, no nível da luta. "Caiu" é perder a primeira barra de vida; o Bench ainda ressuscita uma vez.

| Luta | Resultado |
| --- | --- |
| Maugrelo, Fácil | passou da 1ª fase com 61% da vida e caiu na 2ª, aos 20 s, parado sobre os papéis explosivos |
| Maugrelo, Difícil | caiu por volta dos 16 s |
| Maugrelo, Difícil, recuando no aviso | de pé aos 26 s, com 17% da vida |
| Maugrelo, Insano | caiu aos 20 s, com o chefe a 40% da vida |
| Slimita, Médio | caiu entre 12 e 20 s |
| Deise, Médio | de pé aos 26 s, com 44% da vida |

São lutas únicas e com sorteio no meio: servem para ver a ordem de grandeza, não a casa decimal.

### Longo alcance, equipamento, lendários e co-op

Robô no Médio, lutas únicas de até 28 s. "g7" e "g9" são o conjunto completo do rank.

| Luta | Resultado |
| --- | --- |
| Yra nv. 10 à distância, Maugrelo | caiu aos 28 s, com o chefe na 2ª fase |
| Natsuki nv. 15 à distância, Maurão | com 1 de vida aos 24 s, chefe a 59% |
| Ematron nv. 18 à distância, Denis | caiu aos 17 s, com o chefe quase inteiro |
| Drika nv. 15 g7, Maurão | caiu aos 12 s, com o chefe a 55% |
| Bench nv. 50 sem equipamento, Verdadeira Vandinha | 66% da vida aos 28 s, chefe a 76% |
| Bench nv. 50 g7, Verdadeira Vandinha | 24% da vida aos 28 s, chefe a 63% |
| Drika nv. 60 g9, Devorador de Mundos | caiu aos 22 s, com o chefe a 89% |
| Drika nv. 100 g9, Ouroboros | caiu aos 24 s, com o chefe a 89% |

- Nenhum lendário mata em 1 ou 2 golpes, como antes do plano, e nenhum cai rápido. Os números não foram mexidos: o robô não esquiva bem, então isto não prova que esteja difícil demais para uma pessoa.
- Atacar de longe não é vantagem que quebre a luta.
- **Co-op com dois navegadores** numa sala simulada: a vida dos dois e a do chefe batem nas duas telas, também com 300 a 450 ms de atraso.

Corrigido no caminho: o convidado voltava duas páginas ao vencer, e `/battle/technoblade` abria uma tela vazia por falta de rota.

**Falta sentir jogando:** duas pessoas em dois aparelhos, na rede de verdade.

## Achado no caminho

O menu de Status mostra dano de Força como `6 + Força` e de Técnica como `15 + 2 × Técnica`; a batalha usa `12 + Força` e `18 + 3 × Técnica`. O menu prometia menos do que o jogo entrega. Corrigido na etapa 1.
