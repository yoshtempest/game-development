# Sons faltando — NPCs e Chefes

Caminhos relativos a `public/`.

- **Vozes de fim de luta (`victory.mp3` e `defeat.mp3`)**: lidos por `useBattleOutroNpcSound` (`src/hooks/battle/modals/useOutroSound.ts`, #216) em `/assets/songs/soundEffects/npc/<npcType>/victory.mp3` e `defeat.mp3`. Hoje **nenhum NPC** possui esses dois arquivos (o outro do NPC toca em silêncio).
- **Ataques de NPC**: apenas 16 dos ~60 NPCs chamam `playSound` nos ataques (e vários reutilizam `whooshWind`, `boom`, `slap` ou `explosion`). Todos os demais lutam em silêncio no melee e caem no `whooshWind` genérico (`RANGED_ATTACK_CUE_SOUND`) ao disparar projéteis.

---

## NPCs com som parcial (faltando vozes de outro e/ou sons exclusivos)

| NPC (`id`) | Já tem em `soundEffects/npc/` | Faltando |
|---|---|---|
| Jhowsimar (`jhowsimar`) | `getTheLapada.mp3`, `goHere.mp3`, `throw.mp3` | `victory.mp3`, `defeat.mp3`, som de tapa/melee próprio |
| Morto de Fome (`hungryDeath`) | `bite.mp3`, `giveMeAPlate.mp3` | `victory.mp3`, `defeat.mp3`, som de rugido/corrida do Alfa |
| Rei Faminto (`hungryKing`) | `hulk.mp3`, `smash.mp3`, `summon.mp3` | `victory.mp3`, `defeat.mp3`, som de transição de fase |
| Bode (`goat`) | `jump.mp3` | `victory.mp3`, `defeat.mp3`, som de cabeçada/berro |
| Slimita (`slimita`) | `boom.mp3`, `jump.mp3` | `victory.mp3`, `defeat.mp3`, som de ataque melee e projétil |
| Fragmento de Vandinha (`vandinhaFragment`) | `breakDish.mp3`, `punch.mp3` | `victory.mp3`, `defeat.mp3` |
| Maurão (`maurao`) | `knifeAttack.mp3`, `knifeCut.mp3` | `victory.mp3`, `defeat.mp3`, som do giro (fase 2) e dash |
| Maugrelo (`maugrelo`) | `groundPaperPreExplode.mp3`, `laser.mp3`, `paperPreExplode.mp3`, `shieldStack.mp3`, `slap.mp3`, `stupid.mp3`, `throwPaper.mp3`, `whoosh-wind.mp3`, `writing.mp3` | `victory.mp3`, `defeat.mp3` |

---

## NPCs de batalha sem nenhum arquivo próprio em `soundEffects/npc/<id>/`

Para **cada NPC** abaixo faltam `/assets/songs/soundEffects/npc/<id>/victory.mp3`, `/assets/songs/soundEffects/npc/<id>/defeat.mp3` e efeitos sonoros próprios de ataque:

### Jomásio
- [ ] `vigiaJoao` — Vigia João (`victory.mp3`, `defeat.mp3`, som de empurrão/cassetete — hoje empresta `slap` do Maugrelo)
- [ ] `vigiaJoaquim` — Vigia Joaquim (`victory.mp3`, `defeat.mp3`, som de "shhh!" do silêncio da biblioteca)
- [ ] `vigiaLando` — Vigia Landô (`victory.mp3`, `defeat.mp3`, som de investida/dash)
- [ ] `piupiu` — Piupiu (`victory.mp3`, `defeat.mp3`, som de bicada/ovo/trono)
- [ ] `rice` — Rice (`victory.mp3`, `defeat.mp3`, som de pulo/golpe)
- [ ] `deise` — Deise (`victory.mp3`, `defeat.mp3`, som de invocação e dash da fase 2 — hoje empresta `impact`/`whooshWind`)
- [ ] `necromancer` — Necromante (`victory.mp3`, `defeat.mp3`, som de magia necromântica e invocação)
- [ ] `denis` — Denis (`victory.mp3`, `defeat.mp3`, som de disparo de chumbo e explosão)
- [ ] `srGuaxinim` — Sr. Guaxinim chefe (`victory.mp3`, `defeat.mp3`)
- [ ] `neimito` — Neimito (`victory.mp3`, `defeat.mp3`, som de arremesso de pedra — hoje só usa `explosion`/`boom`)
- [ ] `planetarySisters` — Irmãs Planetárias (`victory.mp3`, `defeat.mp3`, som de fusão/ataques próprios — hoje empresta sons do Ematron e Bode)
- [ ] `netali` — Netali (`victory.mp3`, `defeat.mp3`, som de ataques)
- [ ] `manim` — Manim (`victory.mp3`, `defeat.mp3`, fala "tá bom?", som de poção química e bomba de 1 minuto)
- [ ] `trueVandinha` — Verdadeira Vandinha (`victory.mp3`, `defeat.mp3`, som de transformação/chutes/socos)
- [ ] `dummy` — Boneco de Treino (opcional: som de pancada em madeira/saco de pancada ao apanhar)

### Bocaina e Masmorra
- [ ] `hungryDog` — Cachorro Faminto (`victory.mp3`, `defeat.mp3`, latido, cavar/sair do chão e cuspe do Alfa)
- [ ] `lupita` — Lupita (`victory.mp3`, `defeat.mp3`, som de ataque)
- [ ] `duque` — Cachorro de Natsuki / Duque (`victory.mp3`, `defeat.mp3`, latido/mordida)
- [ ] `baiano` — Baiano (`victory.mp3`, `defeat.mp3`, som de ataque)
- [ ] `spiritMotocycler` — Motoqueiro Fantasma (`victory.mp3`, `defeat.mp3`, ronco de moto/corrente)
- [ ] `tim` — Tim (`victory.mp3`, `defeat.mp3`, corte de facas de sashimi e acrobacia)
- [ ] `muyMacho` — Muy Macho (`victory.mp3`, `defeat.mp3`, som de impacto pesado)

### Lagos, Cachoeiras e Barragem
- [ ] `hungryFish` — Peixe Faminto (`victory.mp3`, `defeat.mp3`, splash/mordida)
- [ ] `hungryCow` — Vaca Faminta (`victory.mp3`, `defeat.mp3`, mugido/investida)
- [ ] `hungryPig` — Porco Faminto (`victory.mp3`, `defeat.mp3`, grunhido/investida)
- [ ] `fischer` — Fischer (`victory.mp3`, `defeat.mp3`, golpe de vara/anzol)
- [ ] `leviathan` — Leviathan (`victory.mp3`, `defeat.mp3`, rugido abissal e tsunami)
- [ ] `crocodile` — Crocodilo (`victory.mp3`, `defeat.mp3`, mordida)
- [ ] `elitCrocodile` — Crocodilo de Elite (`victory.mp3`, `defeat.mp3`, mordida pesada)
- [ ] `mobyDick` — Moby Dick (`victory.mp3`, `defeat.mp3`, canto de baleia e splash gigante)
- [ ] `figurantOfBaalCult` — Figurante do Culto de Baal (`victory.mp3`, `defeat.mp3`)
- [ ] `figurantOfMobyDickCult` — Figurante do Culto de Moby Dick (`victory.mp3`, `defeat.mp3`)
- [ ] `figurantOfDragonKingCult` — Figurante do Culto do Rei Dragão (`victory.mp3`, `defeat.mp3`)
- [ ] `baal` — Baal (`victory.mp3`, `defeat.mp3`, som de ataque demoníaco)
- [ ] `madame` — Madame (`victory.mp3`, `defeat.mp3`, som de aranha/teia)
- [ ] `ains` — Ains (`victory.mp3`, `defeat.mp3`, magia de Overlord)
- [ ] `dragonKing` — Rámon, o Rei Dragão (`victory.mp3`, `defeat.mp3`, rugido/sopro de dragão)
- [ ] `yangKai` — Yang Kai (`victory.mp3`, `defeat.mp3`, golpes marciais)
- [ ] `technoblade` — Technoblade (`victory.mp3`, `defeat.mp3`, golpes de espada)
- [ ] `ouroboros` — Ouroboros (`victory.mp3`, `defeat.mp3`, som cósmico/serpente)

### Cidadela, Shibuya e Mundos dos Portais
- [ ] `mahoraga` — Mahoraga, o General Divino (`victory.mp3`, `defeat.mp3`, giro da roda de adaptação)
- [ ] `rickToxico` — Rick Tóxico (`victory.mp3`, `defeat.mp3`, quebra de frasco ácido e fumaça tóxica)
- [ ] `evilMorty` — Evil Morty (`victory.mp3`, `defeat.mp3`, tiro laser, foguete e troca de fase)
- [ ] `doofusJerry` — Doofus Jerry (`victory.mp3`, `defeat.mp3`, golpe próprio — hoje só usa `openPortal` do Babidi)
- [ ] `rickPrime` — Rick Prime (`victory.mp3`, `defeat.mp3`, som do podcast/armas)
- [ ] `theFirstNightmare` — O primeiro pesadelo (`victory.mp3`, `defeat.mp3`, som de ataque)
- [ ] `theStrongestManUnderTheHeavens` — O homem mais forte abaixo dos céus (`victory.mp3`, `defeat.mp3`, socos/chutes pesados)
- [ ] `theBlackKnight` — O cavaleiro negro (`victory.mp3`, `defeat.mp3`, espada pesada/armadura)
- [ ] `theChaosCreator` — O criador do caos (`victory.mp3`, `defeat.mp3`, distorção/caos)
- [ ] `theDevourerOfWorlds` — O devorador de mundos (`victory.mp3`, `defeat.mp3`, rugido cósmico)
- [ ] `theMasterPiece` — A obra-prima (`victory.mp3`, `defeat.mp3`, som metálico de parry perfeito)
- [ ] `untrackedMonster` — Monstro não encontrado (`victory.mp3`, `defeat.mp3`, som de glitch/erro)

## Pets (exploração e suporte)

- [ ] Som de invocação / troca de pet ativo
- [ ] Som de carinho no pet (#74)
- [ ] Som de montaria (subir/descer do Peru ou pet montável, #475)
- [ ] Som de habilidade passiva/ativa de pet quando dispara em batalha
