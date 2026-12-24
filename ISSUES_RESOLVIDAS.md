# Issues resolvidas

Issues com a solução completa em Pull Request. Situação dos PRs em 2026-12-22.
As que não puderam ser resolvidas, ou só em parte, estão em [ISSUES_NAO_RESOLVIDAS.md](ISSUES_NAO_RESOLVIDAS.md).

Total: 92 (70 por Pull Request e 22 por commit direto na `main`, em 2026-12-24). O projeto não tem suíte de testes; o que foi verificado em cada caso está no próprio PR.

## Ordem de merge

- **Yvel:** #785, depois #786 e #787, depois #788 e #791.
- **Magos:** #792, #793, #794, #795 e #796.
- Nessas pilhas cada PR aponta para a branch do anterior. Troque a base para `main` antes de mesclar, senão o código não chega à `main`.
- **Conflitam com outro PR aberto:** #770, #845 e #846. Cada um está mesclável hoje, mas vai precisar de ajuste depois que os outros entrarem.
- Os outros 28 PRs com base na `main` foram combinados num teste: sem conflitos, TypeScript e ESLint limpos.

## Lista

| Issue | Título | Pull Request |
|---|---|---|
| [#56](https://github.com/yoshtempest/game-development/issues/56) | As cartas dropadas por npcs | commit `197005729` |
| [#73](https://github.com/yoshtempest/game-development/issues/73) | Baal npc ideia | commit `3e7a27a93` |
| [#79](https://github.com/yoshtempest/game-development/issues/79) | Bocaina Almanax map idea | commit `6acf492b3` |
| [#83](https://github.com/yoshtempest/game-development/issues/83) | Dôjo in Bocaina | commit `a77969035` |
| [#138](https://github.com/yoshtempest/game-development/issues/138) | Criar mecânicas de iscas para a pesca | commit `140828c39` |
| [#144](https://github.com/yoshtempest/game-development/issues/144) | Adicionar venda de itens | commit `a8c8dc344` |
| [#247](https://github.com/yoshtempest/game-development/issues/247) | Ematron habilities | commit `538b9f006` |
| [#289](https://github.com/yoshtempest/game-development/issues/289) | Neimito battle | commit `02b5a3d16` |
| [#298](https://github.com/yoshtempest/game-development/issues/298) | As irmãs planetárias | commit `b42f83241` |
| [#417](https://github.com/yoshtempest/game-development/issues/417) | Sala dos prof | commit `ee425759e` |
| [#418](https://github.com/yoshtempest/game-development/issues/418) | Sistema de afinidade | commit `14072aac4` |
| [#444](https://github.com/yoshtempest/game-development/issues/444) | Mahoraga em Shibuya | commit `9da4b7169` |
| [#457](https://github.com/yoshtempest/game-development/issues/457) | Rick tóxico npc lendário | commit `571d3a9f6` |
| [#458](https://github.com/yoshtempest/game-development/issues/458) | Batalha com Rick tóxico | commit `62658708a` |
| [#521](https://github.com/yoshtempest/game-development/issues/521) | SrGuaxinim, habilidades | commit `ae4bc2717` |
| [#868](https://github.com/yoshtempest/game-development/issues/868) | Samurion habilidades para o modo Escanor e modo Diane | commit `0942fcf4f` na `main` |
| [#693](https://github.com/yoshtempest/game-development/issues/693) | O Rei piu deve ficar sentado em um trono emcima de um palanque assistindo os pius imperiais lutarem por ele | commit `57586a745` na `main` |
| [#136](https://github.com/yoshtempest/game-development/issues/136) | Agricultor | commit `fa35ecb9d` na `main` |
| [#71](https://github.com/yoshtempest/game-development/issues/71) | the world devourer npc | commit `57586a745` na `main` |
| [#70](https://github.com/yoshtempest/game-development/issues/70) | the strongest man under the heavens | commit `1d682783d` na `main` |
| [#67](https://github.com/yoshtempest/game-development/issues/67) | the masterpiece npc | commit `57586a745` na `main` |
| [#41](https://github.com/yoshtempest/game-development/issues/41) | Alfas | commit `57586a745` na `main` |
| [#837](https://github.com/yoshtempest/game-development/issues/837) | A cutscene de Neimito e Ematron deve ocorrer assim que o jogador recebe a missão na Brodiclass, o jogador deve visualizar a library com a cutscene | [#844](https://github.com/yoshtempest/game-development/pull/844) (aberto) |
| [#833](https://github.com/yoshtempest/game-development/issues/833) | Adicionar imagens de fundo para as habilidades dos buttons de machineGama | [#843](https://github.com/yoshtempest/game-development/pull/843) (aberto) |
| [#832](https://github.com/yoshtempest/game-development/issues/832) | MachineGama deve utilizar o laser dos olhos, atualmente o laser está saindo das pernas dele | [#842](https://github.com/yoshtempest/game-development/pull/842) (aberto) |
| [#829](https://github.com/yoshtempest/game-development/issues/829) | Os projéteis não estão sendo exibidos no battleHighlights, ajustar isso | [#841](https://github.com/yoshtempest/game-development/pull/841) (aberto) |
| [#828](https://github.com/yoshtempest/game-development/issues/828) | As linhas passando durante a batalha são legais mas ela dificulta ao jogador focar no inimigo e saber o que é um ataque e o que não é | [#840](https://github.com/yoshtempest/game-development/pull/840) (aberto) |
| [#827](https://github.com/yoshtempest/game-development/issues/827) | Quando um npc com battleOutro vence ou perde, ele deve trocar para a sprite correspondente a expression dele, mas ao invés disso está retornando 404 na imagem | [#839](https://github.com/yoshtempest/game-development/pull/839) (aberto) |
| [#826](https://github.com/yoshtempest/game-development/issues/826) | O fallingAttack da forma vastolord está usando a sprite de Marshadow na forma Default ao invés do FallingAttack próprio da forma Vastolord | [#838](https://github.com/yoshtempest/game-development/pull/838) (aberto) |
| [#762](https://github.com/yoshtempest/game-development/issues/762) | Por algum motivo não dá para o jogador usar o PWA pelo celular, analisar a causa | [#784](https://github.com/yoshtempest/game-development/pull/784) (mesclado) |
| [#761](https://github.com/yoshtempest/game-development/issues/761) | Em habilidades que o jogador precisa manter pressionada para utilizar, o TOAST está sendo exibido informando que não pode utilizar a habilidade | [#783](https://github.com/yoshtempest/game-development/pull/783) (mesclado) |
| [#759](https://github.com/yoshtempest/game-development/issues/759) | Montarias de terreno | [#782](https://github.com/yoshtempest/game-development/pull/782) (aberto) |
| [#757](https://github.com/yoshtempest/game-development/issues/757) | Criar animação de craft de ferramentas | [#781](https://github.com/yoshtempest/game-development/pull/781) (aberto) |
| [#753](https://github.com/yoshtempest/game-development/issues/753) | Após o jogador receber a missão "save_ematron" | [#780](https://github.com/yoshtempest/game-development/pull/780) (mesclado) |
| [#750](https://github.com/yoshtempest/game-development/issues/750) | Yvel segurar armas plano | [#786](https://github.com/yoshtempest/game-development/pull/786) (aberto) |
| [#749](https://github.com/yoshtempest/game-development/issues/749) | Observar se o efeito sonoro critical está funcionando para Ematron | [#779](https://github.com/yoshtempest/game-development/pull/779) (aberto) |
| [#747](https://github.com/yoshtempest/game-development/issues/747) | Utilizar o efeito sonoro "fatality.mp3" quando o jogador ou o inimigo principal morre | [#778](https://github.com/yoshtempest/game-development/pull/778) (mesclado) |
| [#746](https://github.com/yoshtempest/game-development/issues/746) | Utilizar efeito sonoro "readyFight.mp3" no começo da luta | [#777](https://github.com/yoshtempest/game-development/pull/777) (mesclado) |
| [#745](https://github.com/yoshtempest/game-development/issues/745) | Quando Laricell pula, a parede está subindo em Y junto a personagem, ajustar para que a wall fique Fixa na mesma posição em Y | [#776](https://github.com/yoshtempest/game-development/pull/776) (mesclado) |
| [#744](https://github.com/yoshtempest/game-development/issues/744) | A habilidade "Brincos" e a "Explosion", são a mesma coisa, remover a habilidade Brincos de Laricell | [#775](https://github.com/yoshtempest/game-development/pull/775) (mesclado) |
| [#741](https://github.com/yoshtempest/game-development/issues/741) | Quando a batalha é pausada, os projéteis devem parar de se mover, eles param até que a batalha seja despausada | [#774](https://github.com/yoshtempest/game-development/pull/774) (mesclado) |
| [#740](https://github.com/yoshtempest/game-development/issues/740) | Sprites dos personagens durante o carregamento de energia | [#773](https://github.com/yoshtempest/game-development/pull/773) (mesclado), [#836](https://github.com/yoshtempest/game-development/pull/836) (mesclado) |
| [#738](https://github.com/yoshtempest/game-development/issues/738) | Adicionar ao combatTutorial o ensinamento sobre como carregar energia, como se agachar e como bloquear golpes. | [#772](https://github.com/yoshtempest/game-development/pull/772) (mesclado) |
| [#737](https://github.com/yoshtempest/game-development/issues/737) | Ataques carregados | [#763](https://github.com/yoshtempest/game-development/pull/763) (mesclado) |
| [#735](https://github.com/yoshtempest/game-development/issues/735) | Criar animação de cura usando os 2 novos sprites de Heal para a batalha e que também pode servir no modo Explore | [#789](https://github.com/yoshtempest/game-development/pull/789) (aberto) |
| [#734](https://github.com/yoshtempest/game-development/issues/734) | Criar animação para o LevelUp do personagem durante a batalha, irei usar as 2 novas sprites de levelUp para essa animação | [#790](https://github.com/yoshtempest/game-development/pull/790) (mesclado) |
| [#733](https://github.com/yoshtempest/game-development/issues/733) | O background da habilidade bitesTheDust de SrGuaxinim não está sendo exibida no <SpecialIntro>, ajustar isso | [#771](https://github.com/yoshtempest/game-development/pull/771) (mesclado) |
| [#732](https://github.com/yoshtempest/game-development/issues/732) | As animações que o jogador usa como por exemplo "sitting" não estão sendo exibidas no modo multiplayer, ajustar para que seja visível para todos os jogadores | [#770](https://github.com/yoshtempest/game-development/pull/770) (aberto) |
| [#731](https://github.com/yoshtempest/game-development/issues/731) | No modo multiplayer, o pet que o jogador está usando deve ser visível para todos os jogadores, isso se aplica tanto no modo Explore quanto na batalha | [#769](https://github.com/yoshtempest/game-development/pull/769) (aberto) |
| [#730](https://github.com/yoshtempest/game-development/issues/730) | Caso o personagem utilize a habilidade ThrowArm e fique sem nenhuma arma | [#787](https://github.com/yoshtempest/game-development/pull/787) (aberto) |
| [#728](https://github.com/yoshtempest/game-development/issues/728) | Kit de magias proporcionado por cada elemento | [#793](https://github.com/yoshtempest/game-development/pull/793) (aberto) |
| [#727](https://github.com/yoshtempest/game-development/issues/727) | Magias dos magos: | [#793](https://github.com/yoshtempest/game-development/pull/793) (aberto) |
| [#726](https://github.com/yoshtempest/game-development/issues/726) | Os magos irão possuir um button de habilidade que irá servir para selecionar o tipo elemental que será usado, visto que elementos diferentes possuem propriedades e habilidades diferentes | [#792](https://github.com/yoshtempest/game-development/pull/792) (aberto) |
| [#725](https://github.com/yoshtempest/game-development/issues/725) | Ao fundir magias para criar uma magia com ambas as propriedades, a magia custa 1.75x o custo padrão da mana | [#796](https://github.com/yoshtempest/game-development/pull/796) (aberto) |
| [#724](https://github.com/yoshtempest/game-development/issues/724) | Os magos usam magia elemental e combinam elementos entre si, os elementos usados pelos magos são | [#794](https://github.com/yoshtempest/game-development/pull/794) (aberto) |
| [#723](https://github.com/yoshtempest/game-development/issues/723) | As habilidades dos magos precisam de tempo, conforme o tempo passa a habilidade vai aumentando em barrinhas que ficam ao redor da habilidade | [#795](https://github.com/yoshtempest/game-development/pull/795) (aberto) |
| [#722](https://github.com/yoshtempest/game-development/issues/722) | Criar habilidade do carrinho de bomba para SrGuaxinim | [#768](https://github.com/yoshtempest/game-development/pull/768) (aberto) |
| [#717](https://github.com/yoshtempest/game-development/issues/717) | Apesar de possuir as sprites idleCrounched, walkCrounched e jump, a forma Vastolord de Marshadow não está as utilizando | [#767](https://github.com/yoshtempest/game-development/pull/767) (mesclado) |
| [#716](https://github.com/yoshtempest/game-development/issues/716) | Laricell smokeBomb habilitie | [#766](https://github.com/yoshtempest/game-development/pull/766) (mesclado), [#834](https://github.com/yoshtempest/game-development/pull/834) (mesclado) |
| [#713](https://github.com/yoshtempest/game-development/issues/713) | Adicionar habilidade de sair raios lasers pelos olhos de MachineGama, já tem a habilidade mas tá faltando as sprites | [#765](https://github.com/yoshtempest/game-development/pull/765) (mesclado) |
| [#712](https://github.com/yoshtempest/game-development/issues/712) | O jogador só está conseguindo fazer MachineGama subir uma vez em Y | [#764](https://github.com/yoshtempest/game-development/pull/764) (mesclado), [#831](https://github.com/yoshtempest/game-development/pull/831) (mesclado) |
| [#711](https://github.com/yoshtempest/game-development/issues/711) | Durante a explosão de MachineGama (fechada) | [#803](https://github.com/yoshtempest/game-development/pull/803) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#710](https://github.com/yoshtempest/game-development/issues/710) | MachineGama explosion (fechada) | [#804](https://github.com/yoshtempest/game-development/pull/804) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#709](https://github.com/yoshtempest/game-development/issues/709) | MachineGama HpBar (fechada) | [#802](https://github.com/yoshtempest/game-development/pull/802) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#708](https://github.com/yoshtempest/game-development/issues/708) | Enquanto Babidi faz a animação de pular em direção a MachineGama (fechada) | [#801](https://github.com/yoshtempest/game-development/pull/801) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#707](https://github.com/yoshtempest/game-development/issues/707) | Quando Babidi ativa sua expansão de domínio (fechada) | [#800](https://github.com/yoshtempest/game-development/pull/800) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#706](https://github.com/yoshtempest/game-development/issues/706) | Quando o personagem passa a usar o sprite de machineGama/ | [#798](https://github.com/yoshtempest/game-development/pull/798) (mesclado) |
| [#705](https://github.com/yoshtempest/game-development/issues/705) | Quando MachineGama ataca, ela não deve gerar um portal para que o míssel saía desse portal (fechada) | [#799](https://github.com/yoshtempest/game-development/pull/799) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#704](https://github.com/yoshtempest/game-development/issues/704) | A rede de pesca de Babidi só deve conceder 5 cargas, mas devido aos ataques de mísseis que ela gera, ela está carregando mais do que 5 cargas (fechada) | [#797](https://github.com/yoshtempest/game-development/pull/797) (mesclado) |
| [#703](https://github.com/yoshtempest/game-development/issues/703) | Adicionar tratamento de imagem no BattleHighlights para ser igual ao tratamento de imagem que o player e o npc tem na batalha (fechada) | [#808](https://github.com/yoshtempest/game-development/pull/808) (mesclado) |
| [#699](https://github.com/yoshtempest/game-development/issues/699) | No PVP, a imageFace do outro jogador está exibindo o personagemDefault ao invés da face.webp | [#806](https://github.com/yoshtempest/game-development/pull/806) (aberto) |
| [#694](https://github.com/yoshtempest/game-development/issues/694) | Ajustar visual para o domainClash parecer com essa imagem | [#811](https://github.com/yoshtempest/game-development/pull/811) (aberto) |
| [#685](https://github.com/yoshtempest/game-development/issues/685) | Ajustar backgrounds de batalha para que ao invés de ficarem estáticos, tenha alguma coisa sempre acontecendo no background (fechada) | [#812](https://github.com/yoshtempest/game-development/pull/812) (mesclado) |
| [#660](https://github.com/yoshtempest/game-development/issues/660) | Durante a expansão de domínio de Yvel, ficarão caindo várias armas do "céu" topo do mapa, | [#791](https://github.com/yoshtempest/game-development/pull/791) (aberto) |
| [#658](https://github.com/yoshtempest/game-development/issues/658) | Ajustar Yvel para que ele de fato possa usar todas as armas | [#785](https://github.com/yoshtempest/game-development/pull/785) (aberto) |
| [#646](https://github.com/yoshtempest/game-development/issues/646) | Melhorar a consistência visual do menu de equipamentos e do inventário com base nas cores do containerOfNavbar (fechada) | [#814](https://github.com/yoshtempest/game-development/pull/814) (mesclado) |
| [#645](https://github.com/yoshtempest/game-development/issues/645) | Acho que posso aproveitar essas animações do modo Explore e colocar na batalha também para que caso o jogador queira brincar, ele possa fazer alguma animação como sitting durante a batalha (fechada) | [#810](https://github.com/yoshtempest/game-development/pull/810) (mesclado) |
| [#638](https://github.com/yoshtempest/game-development/issues/638) | Adicionar icones como "!" ou "?" Para indicar que existem diálogos para os npcs | [#813](https://github.com/yoshtempest/game-development/pull/813) (aberto) |
| [#624](https://github.com/yoshtempest/game-development/issues/624) | No modo multiplayer nenhuma entidade poderá ser congelada ao abrir a navbar ou utilizar uma habilidade que não seja uma expansão de domínio | [#821](https://github.com/yoshtempest/game-development/pull/821) (aberto) |
| [#617](https://github.com/yoshtempest/game-development/issues/617) | O jogador poderá clicar no icone de outro jogador dentro do menu de multiplayer, para ver informações da conta do outro jogador | [#824](https://github.com/yoshtempest/game-development/pull/824) (aberto) |
| [#608](https://github.com/yoshtempest/game-development/issues/608) | Melhorar visual da batalha | [#817](https://github.com/yoshtempest/game-development/pull/817) (aberto) |
| [#601](https://github.com/yoshtempest/game-development/issues/601) | No começo de toda batalha, o cooldown das habilidades deve resetar | [#807](https://github.com/yoshtempest/game-development/pull/807) (aberto) |
| [#550](https://github.com/yoshtempest/game-development/issues/550) | A câmera do jogador caído deve focar o seu companheiro de guilda que ainda está vivo e ficar seguindo ele. | [#809](https://github.com/yoshtempest/game-development/pull/809) (aberto) |
| [#519](https://github.com/yoshtempest/game-development/issues/519) | Poção de cura | [#848](https://github.com/yoshtempest/game-development/pull/848) (aberto) |
| [#518](https://github.com/yoshtempest/game-development/issues/518) | Habilidades da expansão de domínio de Babidi (fechada) | [#805](https://github.com/yoshtempest/game-development/pull/805) (mesclado), [#830](https://github.com/yoshtempest/game-development/pull/830) (mesclado) |
| [#515](https://github.com/yoshtempest/game-development/issues/515) | Adicionar animação de Motion para os npcs também | [#816](https://github.com/yoshtempest/game-development/pull/816) (aberto) |
| [#413](https://github.com/yoshtempest/game-development/issues/413) | Criar animação de raios azuis ao redor do personagem Yvel enquanto ele troca de arma | [#788](https://github.com/yoshtempest/game-development/pull/788) (aberto) |
| [#385](https://github.com/yoshtempest/game-development/issues/385) | Adicionar habilidade para Samuel equipado com a espada do Guts ativar o modo da armadura de berserker (fechada) | [#818](https://github.com/yoshtempest/game-development/pull/818) (mesclado), [#820](https://github.com/yoshtempest/game-development/pull/820) (mesclado) |
| [#341](https://github.com/yoshtempest/game-development/issues/341) | Samuel deve ter uma animação com cada arma para a invocação do grimório (fechada) | [#818](https://github.com/yoshtempest/game-development/pull/818) (mesclado), [#819](https://github.com/yoshtempest/game-development/pull/819) (mesclado) |
| [#325](https://github.com/yoshtempest/game-development/issues/325) | Os personagens precisarão de uma animação para que não fiquem estáticos quando colidam com uma parede durante a batalha | [#823](https://github.com/yoshtempest/game-development/pull/823) (aberto) |
| [#323](https://github.com/yoshtempest/game-development/issues/323) | Todo personagem deve ter uma animação durante a BattleIntro ao invés de ser apenas uma imagem estática (fechada) | [#815](https://github.com/yoshtempest/game-development/pull/815) (mesclado) |
| [#314](https://github.com/yoshtempest/game-development/issues/314) | O Escudo de Babidi bem que poderia ter um encantamento para refletir projéteis (fechada) | [#822](https://github.com/yoshtempest/game-development/pull/822) (mesclado) |

## Detalhes do primeiro lote

Texto escrito quando os PRs foram abertos.

### #762 — Por algum motivo não dá para o jogador usar o PWA pelo celular, analisar a causa

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O PWA não abria no celular.
- **Solução:** O manifest apontava para o caminho antigo; agora usa `/game-development/`.
- **Testes:** TypeScript sem erros. Não testada no jogo.
- **Observações:** Só dá para confirmar no celular depois do deploy. Quem já instalou pode precisar reinstalar.
- **Pull Request:** [#784](https://github.com/yoshtempest/game-development/pull/784) · branch `fix/issue-762-pwa-manifest-path`
- **Arquivos modificados (1):**
  - `public/manifest.webmanifest`

### #761 — Em habilidades que o jogador precisa manter pressionada para utilizar, o TOAST está sendo exibido informando que não pode utilizar a habilidade

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O toast de "não pode usar" aparecia ao segurar uma habilidade.
- **Solução:** A repetição da tecla é ignorada antes de checar o bloqueio.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#783](https://github.com/yoshtempest/game-development/pull/783) · branch `fix/issue-761-hold-ability-toast`
- **Arquivos modificados (1):**
  - `src/hooks/battle/useAbilityShortcuts.ts`

### #759 — Montarias de terreno

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Lupita e Duque também devem ser montarias.
- **Solução:** As duas viraram montarias de terreno. O Duque foi espelhado, porque a arte dele olha para a esquerda.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: montado no Duque com Marshadow e na Lupita com Natsuki.
- **Observações:** Só o Marshadow tem sprites `withMount`; os outros montam com o sprite a pé (antes apontava para uma imagem inexistente).
- **Pull Request:** [#782](https://github.com/yoshtempest/game-development/pull/782) · branch `feat/issue-759-land-mounts`
- **Arquivos modificados (6):**
  - `src/components/Game/Entities/PetFollower/index.tsx`
  - `src/components/Game/Entities/Player/index.tsx`
  - `src/data/characters/pets/mountLayers.ts`
  - `src/data/characters/pets/petSkills/pets/duque.ts`
  - `src/data/characters/pets/petSkills/pets/lupita.ts`
  - `src/utils/character/petVisuals.ts`

### #757 — Criar animação de craft de ferramentas

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava animação ao craftar ferramentas.
- **Solução:** Martelo com faíscas e brilho na cor do ranque; o item é entregue no fim (1,5 s). Sair da tela cancela sem gastar material.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: animação tocou e a ferramenta foi entregue.
- **Observações:** A issue não descreve a animação: o visual é proposta minha, sem imagem nova.
- **Pull Request:** [#781](https://github.com/yoshtempest/game-development/pull/781) · branch `feat/issue-757-craft-animation`
- **Arquivos modificados (6):**
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/CraftAnimation/index.tsx`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/CraftAnimation/styles.module.css`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/index.tsx`
  - `src/components/Game/Navbar/ExploreNavbar/Professions/ProfessionDetail/styles.module.css`
  - `src/data/professions/craftAnimation.ts`
  - `src/hooks/menu/professions/useProfessionDetail.ts`

### #753 — Após o jogador receber a missão "save_ematron"

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava a cutscene da livraria após receber "save_ematron".
- **Solução:** Neimito diz "Abra kadabra!", as estantes abrem e os dois entram na passagem. Roda uma vez por save.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: cutscene do início ao fim, e não repete após recarregar. O teste pegou um travamento na primeira versão, já corrigido.
- **Observações:** Na primeira visita à livraria, a fala de memória da cena aparece junto com a cutscene.
- **Pull Request:** [#780](https://github.com/yoshtempest/game-development/pull/780) · branch `feat/issue-753-library-cutscene`
- **Arquivos modificados (6):**
  - `src/data/dialogues/library/passageCutscene.ts`
  - `src/data/flags/index.ts`
  - `src/data/scene/libraryPassage.ts`
  - `src/features/library/index.tsx`
  - `src/hooks/scene/libraryPassage/types.ts`
  - `src/hooks/scene/libraryPassage/useLibraryPassageCutscene.ts`

### #749 — Observar se o efeito sonoro critical está funcionando para Ematron

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O som de crítico não tocava para o Ematron.
- **Solução:** O som de crítico passa a ser escolhido quando o golpe é crítico.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#779](https://github.com/yoshtempest/game-development/pull/779) · branch `fix/issue-749-ematron-critical-sound`
- **Arquivos modificados (3):**
  - `src/data/player/attackSounds.ts`
  - `src/gameRules/battle/applyHit/applyBasicHit.ts`
  - `src/utils/audio/playAttackSound.ts`

### #747 — Utilizar o efeito sonoro "fatality.mp3" quando o jogador ou o inimigo principal morre

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Usar `fatality.mp3` na morte do jogador ou do inimigo principal.
- **Solução:** Som tocado só na morte definitiva (ressurreição não dispara).
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#778](https://github.com/yoshtempest/game-development/pull/778) · branch `feat/issue-747-fatality-sound`
- **Arquivos modificados (1):**
  - `src/hooks/battle/main/battleScene/useScene.ts`

### #746 — Utilizar efeito sonoro "readyFight.mp3" no começo da luta

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Usar `readyFight.mp3` no começo da luta.
- **Solução:** Som tocado na introdução da batalha.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#777](https://github.com/yoshtempest/game-development/pull/777) · branch `feat/issue-746-ready-fight-sound`
- **Arquivos modificados (1):**
  - `src/components/Game/Battle/Modal/Intro/index.tsx`

### #745 — Quando Laricell pula, a parede está subindo em Y junto a personagem, ajustar para que a wall fique Fixa na mesma posição em Y

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A parede de gelo subia junto com o pulo da Laricell.
- **Solução:** A parede guarda a altura do chão em que foi criada.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#776](https://github.com/yoshtempest/game-development/pull/776) · branch `fix/issue-745-ice-wall-fixed-y`
- **Arquivos modificados (3):**
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/hooks/battle/player/characters/laricell/useIceWall.ts`
  - `src/utils/types/battle/npcControl.ts`

### #744 — A habilidade "Brincos" e a "Explosion", são a mesma coisa, remover a habilidade Brincos de Laricell

- **Classificação:** Resolúvel (resolvida)
- **Problema:** "Brincos" e "Explosion" eram a mesma coisa.
- **Solução:** Habilidade Brincos removida; a Explosão de Stacks ficou.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** As habilidades seguintes sobem um slot e podem liberar em nível menor. Conflita com a #716.
- **Pull Request:** [#775](https://github.com/yoshtempest/game-development/pull/775) · branch `fix/issue-744-remove-laricell-earrings`
- **Arquivos modificados (18):**
  - `IMAGENS_FALTANDO.md`
  - `src/components/Game/Battle/Buttons/Laricell/ExplodingEarrings/index.tsx`
  - `src/components/Game/Battle/Buttons/Laricell/styles.module.css`
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/components/Game/Battle/Entities/Laricell/styles.module.css`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/laricell.tsx`
  - `src/data/characters/abilityFactories/groups/abilities1.ts`
  - `src/data/characters/abilityFactories/index.ts`
  - `src/data/characters/laricell/abilities.ts`
  - `src/data/characters/laricell/laricell.ts`
  - `src/hooks/battle/player/characters/laricell/types.ts`
  - `src/hooks/battle/player/characters/laricell/useExplodingEarrings.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellAbilities.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellCooldown.ts`
  - `src/hooks/battle/player/characters/laricell/useVampireForm.ts`
  - `src/scenes/shared/types/battleScene.ts`
  - `src/utils/paths/player/playerAbilityBackgroundPath.ts`

### #741 — Quando a batalha é pausada, os projéteis devem parar de se mover, eles param até que a batalha seja despausada

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Projéteis continuavam andando com a batalha pausada.
- **Solução:** Projéteis do NPC e do jogador congelam com o menu aberto e retomam de onde pararam.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#774](https://github.com/yoshtempest/game-development/pull/774) · branch `fix/issue-741-pause-projectiles`
- **Arquivos modificados (7):**
  - `src/gameRules/npc/projectile/shiftProjectileClock.ts`
  - `src/hooks/battle/npc/useProjectile.ts`
  - `src/hooks/battle/player/characters/babidi/energyAttack/useEnergyAttack.ts`
  - `src/hooks/battle/player/characters/babidi/missile/useMissile.ts`
  - `src/hooks/battle/player/characters/ematron/genkiDama/useGenkiDama.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/oraPunch/useOraPunch.ts`
  - `src/hooks/battle/player/playerSpecialProjectile/usePlayerSpecialProjectile.ts`

### #740 — Sprites dos personagens durante o carregamento de energia

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Cada personagem precisa de um sprite ao carregar energia.
- **Solução:** Marshadow usa `idle3`, SrGuaxinim `idle2` e Ematron `chargingKi` com o efeito. O botão próprio de carga do Ematron saiu, já que segurar o ataque faz o mesmo.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: sprites do Marshadow e do Ematron corretos ao segurar e ao soltar.
- **Observações:** Depende da #737: mesclar a #737 antes. O sprite do SrGuaxinim ainda não aparece, porque ele não carrega energia (ver #737). Sem o botão antigo, Genki Dama e Kamehameha sobem um slot e podem liberar em nível menor.
- **Pull Request:** [#773](https://github.com/yoshtempest/game-development/pull/773) · branch `feat/issue-740-charge-energy-sprites`
- **Arquivos modificados (19):**
  - `src/components/Game/Battle/Buttons/Ematron/KiCharge/index.tsx`
  - `src/components/Game/Battle/Buttons/Ematron/KiCharge/styles.module.css`
  - `src/components/Game/Battle/Replay/PlayerSprite/index.tsx`
  - `src/components/Game/Entities/Player/Battle/hooks/useBattleSprite.ts`
  - `src/components/Game/Entities/Player/Battle/index.tsx`
  - `src/components/Game/Entities/Player/Battle/utils/resolvePlayerSprite.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/ematron.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/battle/animationFlow.ts`
  - `src/data/characters/ematron/abilities.ts`
  - `src/data/characters/ematron/index.ts`
  - `src/gameRules/battle/playerStates/resolveSpriteState.ts`
  - `src/hooks/battle/charge/useChargeEnergy.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/ematron/kiCharge/types.ts`
  - `src/hooks/battle/player/characters/ematron/kiCharge/useKiCharge.ts`
  - `src/scenes/shared/types/battleScene.ts`

### #738 — Adicionar ao combatTutorial o ensinamento sobre como carregar energia, como se agachar e como bloquear golpes.

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O tutorial não ensinava a carregar energia.
- **Solução:** Nova etapa "Segure L para carregar sua energia". Agachar e bloquear já eram ensinados.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Depende da #737: mesclar a #737 antes.
- **Pull Request:** [#772](https://github.com/yoshtempest/game-development/pull/772) · branch `feat/issue-738-tutorial-charge-energy`
- **Arquivos modificados (3):**
  - `src/gameRules/tutorial/combatTasks.ts`
  - `src/hooks/tutorial/useCombatTasks.ts`
  - `src/pages/CombatTutorial/index.tsx`

### #737 — Ataques carregados

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O ataque carregado deve virar "Carregar energia".
- **Solução:** Segurar o ataque recupera energia (+1 a cada 100 ms) desde o nível 1, sem dano ao soltar. A investida antiga (`useDash`) foi removida.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: segurando 2,2 s, o Ki do Ematron foi de 11 para 33; parado, sobe 1 por segundo.
- **Observações:** O SrGuaxinim fica de fora, porque segurar o ataque dele já é o ORA ORA. A forja de arma do Yvel foi mantida.
- **Pull Request:** [#763](https://github.com/yoshtempest/game-development/pull/763) · branch `feat/issue-737-charge-energy`
- **Arquivos modificados (17):**
  - `AGENTS.md`
  - `src/data/battle/animationFlow.ts`
  - `src/data/battle/charge.ts`
  - `src/data/characters/unlockLevels.ts`
  - `src/data/characters/yvel/yvelWeapons.ts`
  - `src/gameRules/battle/damage/berserk.ts`
  - `src/hooks/battle/charge/attack/types.ts`
  - `src/hooks/battle/charge/attack/useAttack.ts`
  - `src/hooks/battle/charge/dash/types.ts`
  - `src/hooks/battle/charge/dash/useDash.ts`
  - `src/hooks/battle/charge/types.ts`
  - `src/hooks/battle/charge/useChargeEnergy.ts`
  - `src/hooks/battle/defeat/types.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleCombatActions/types.ts`
  - `src/hooks/battle/main/battleCombatActions/useBattleCombatActions.ts`
  - `src/scenes/shared/types/battleScene.ts`

### #733 — O background da habilidade bitesTheDust de SrGuaxinim não está sendo exibida no <SpecialIntro>, ajustar isso

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O fundo do bitesTheDust não aparecia na introdução da Killer Queen.
- **Solução:** A introdução passa a pedir o fundo correto.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#771](https://github.com/yoshtempest/game-development/pull/771) · branch `fix/issue-733-killer-queen-intro-background`
- **Arquivos modificados (1):**
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`

### #732 — As animações que o jogador usa como por exemplo "sitting" não estão sendo exibidas no modo multiplayer, ajustar para que seja visível para todos os jogadores

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Animações como "sitting" não apareciam para os outros jogadores.
- **Solução:** A animação em curso entra no estado enviado à sala e é desenhada no avatar remoto.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Falta testar com dois jogadores reais. Conflita com a #731.
- **Pull Request:** [#770](https://github.com/yoshtempest/game-development/pull/770) · branch `fix/issue-732-remote-player-emotes`
- **Arquivos modificados (4):**
  - `src/components/Game/GameApp/useOnlineGameSync.ts`
  - `src/components/Game/RemotePlayers/index.tsx`
  - `src/contexts/onlineHelpers.ts`
  - `src/contexts/onlineTypes.ts`

### #731 — No modo multiplayer, o pet que o jogador está usando deve ser visível para todos os jogadores, isso se aplica tanto no modo Explore quanto na batalha

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O pet de cada jogador não aparecia para os outros.
- **Solução:** O pet equipado (e a montaria) passa a ser anunciado e desenhado na exploração, um tile atrás do dono.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Na batalha o pet já era transmitido, pela leitura do código. Falta testar com dois jogadores reais. Conflita com a #732.
- **Pull Request:** [#769](https://github.com/yoshtempest/game-development/pull/769) · branch `feat/issue-731-remote-player-pet`
- **Arquivos modificados (8):**
  - `src/components/Game/GameApp.tsx`
  - `src/components/Game/GameApp/useOnlineGameSync.ts`
  - `src/components/Game/RemotePlayers/index.tsx`
  - `src/components/Game/Scenes/Explore/components/PlayerLayer/index.tsx`
  - `src/contexts/onlineHelpers.ts`
  - `src/contexts/onlineTypes.ts`
  - `src/hooks/scene/pet/useExplorePet.ts`
  - `src/utils/character/explorePet.ts`

### #722 — Criar habilidade do carrinho de bomba para SrGuaxinim

- **Classificação:** Resolúvel (resolvida)
- **Problema:** SrGuaxinim não tinha a habilidade do carrinho-bomba.
- **Solução:** Nova habilidade: o carrinho corre pelo chão, explode no primeiro inimigo e toca `carExplosion.mp3`.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: carrinho andou, bateu, explodiu e carregou o som.
- **Observações:** A issue só define o som. Dano (2x), recarga (12 s) e raio (160 px) são padrões meus para você revisar.
- **Pull Request:** [#768](https://github.com/yoshtempest/game-development/pull/768) · branch `feat/issue-722-bomb-kart`
- **Arquivos modificados (18):**
  - `src/components/Game/Battle/Buttons/SrGuaxinim/BombKart/index.tsx`
  - `src/components/Game/Battle/Entities/CharacterEffects.tsx`
  - `src/components/Game/Battle/Entities/srGuaxinim/BombKart/index.tsx`
  - `src/components/Game/Battle/Entities/srGuaxinim/BombKart/styles.module.css`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/srGuaxinim.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/hooks/useBattleEntitiesProps.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/srGuaxinim/abilities.ts`
  - `src/data/characters/srGuaxinim/bombKart.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/bombKart/types.ts`
  - `src/hooks/battle/player/characters/srGuaxinim/bombKart/useBombKart.ts`
  - `src/scenes/shared/types/battleScene.ts`
  - `src/utils/soundEffects.ts`
  - `src/utils/types/global.d.ts`

### #717 — Apesar de possuir as sprites idleCrounched, walkCrounched e jump, a forma Vastolord de Marshadow não está as utilizando

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A Forma Vastolord não usava os sprites de agachar e pular.
- **Solução:** Mapeamento dos sprites `idleCrounched`, `walkCrounched` e `jump` da forma.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Pull Request:** [#767](https://github.com/yoshtempest/game-development/pull/767) · branch `fix/issue-717-vastolord-crouch-jump-sprites`
- **Arquivos modificados (1):**
  - `src/utils/paths/player/constants.ts`

### #716 — Laricell smokeBomb habilitie

- **Classificação:** Resolúvel (resolvida)
- **Problema:** A bomba cegava o inimigo na hora, sem arremesso.
- **Solução:** Sequência preThrow → throw → idle. A granada aparece em duas posições de mão, voa até os pés do inimigo e abre a fumaça. Só erra golpes quem está dentro dela, inclusive summons.
- **Testes:** TypeScript e ESLint sem erros. Testado no navegador: arremesso, voo e fumaça na ordem certa. O efeito de cegueira em si não foi medido.
- **Observações:** A cegueira agora vale por zona (170 px para cada lado): quem sai da fumaça volta a acertar. Conflita com a #744.
- **Pull Request:** [#766](https://github.com/yoshtempest/game-development/pull/766) · branch `feat/issue-716-laricell-smoke-bomb`
- **Arquivos modificados (23):**
  - `src/components/Game/Battle/Entities/BabidiEntities.tsx`
  - `src/components/Game/Battle/Entities/Laricell/SmokeBombSprite.tsx`
  - `src/components/Game/Battle/Entities/Laricell/index.tsx`
  - `src/components/Game/Battle/Entities/Laricell/styles.module.css`
  - `src/data/battle/animationFlow.ts`
  - `src/data/characters/abilityFactories/groups/abilities1.ts`
  - `src/data/characters/laricell/laricell.ts`
  - `src/gameRules/battle/laricell/npcControl.ts`
  - `src/gameRules/battle/playerStates/constants/defense.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleEntities/types.ts`
  - `src/hooks/battle/main/battleEntities/useBattleEntities.ts`
  - `src/hooks/battle/npc/ai/useAi.ts`
  - `src/hooks/battle/player/characters/laricell/types.ts`
  - `src/hooks/battle/player/characters/laricell/useLaricellAbilities.ts`
  - `src/hooks/battle/player/characters/laricell/useSmokeBomb.ts`
  - `src/hooks/battle/summon/ai/types.ts`
  - `src/hooks/battle/summon/ai/useAi.ts`
  - `src/utils/paths/resolve/characterSprites/index.ts`
  - `src/utils/paths/resolve/characterSprites/laricell.ts`
  - `src/utils/paths/resolve/resolveBattleSprite.ts`
  - `src/utils/types/battle/npcControl.ts`
  - `src/utils/types/global.d.ts`

### #713 — Adicionar habilidade de sair raios lasers pelos olhos de MachineGama, já tem a habilidade mas tá faltando as sprites

- **Classificação:** Resolúvel (resolvida)
- **Problema:** Faltava o laser dos olhos do Machine Gama.
- **Solução:** Novo laser seguindo as três regras do AGENTS.md: nasce na entidade, causa dano e empurra por tick, é revelado até o alvo.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Os números são padrões meus e precisam da sua revisão: 2 s de duração, 0,25x de dano a cada 100 ms, recuo de 8 px, recarga de 10 s. Conflita com a #712.
- **Pull Request:** [#765](https://github.com/yoshtempest/game-development/pull/765) · branch `feat/issue-713-machine-gama-eye-laser`
- **Arquivos modificados (16):**
  - `src/components/Game/Battle/Entities/Babidi/MachineGamaLaser/index.tsx`
  - `src/components/Game/Battle/Entities/Babidi/MachineGamaLaser/styles.module.css`
  - `src/components/Game/Battle/Entities/CharacterEffects.tsx`
  - `src/components/Game/Battle/Entities/types.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/babidi.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/hooks/useBattleEntitiesProps.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/babidi/abilities.ts`
  - `src/data/characters/babidi/index.ts`
  - `src/gameRules/battle/characters/babidi/machineGamaLaser.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/babidi/machineGamaLaser/types.ts`
  - `src/hooks/battle/player/characters/babidi/machineGamaLaser/useMachineGamaLaser.ts`
  - `src/hooks/battle/useAbilityShortcuts.ts`

### #712 — O jogador só está conseguindo fazer MachineGama subir uma vez em Y

- **Classificação:** Resolúvel (resolvida)
- **Problema:** O voo do Machine Gama dependia de cliques para cima e só subia uma vez.
- **Solução:** Botão "Ativar propulsores": liga e desliga a flutuação, ignorando a gravidade. Dois toques para baixo também desligam.
- **Testes:** TypeScript e ESLint sem erros. Não testada no jogo.
- **Observações:** Conflita com a #713 (mesmos arquivos).
- **Pull Request:** [#764](https://github.com/yoshtempest/game-development/pull/764) · branch `feat/issue-712-machine-gama-thrusters`
- **Arquivos modificados (13):**
  - `src/components/Game/Entities/Player/Battle/hooks/battleSpriteHelpers.ts`
  - `src/components/Game/Scenes/Battle/components/Abilities/groups/babidi.tsx`
  - `src/components/Game/Scenes/Battle/components/Abilities/types.ts`
  - `src/components/Game/Scenes/Battle/index.tsx`
  - `src/data/characters/babidi/abilities.ts`
  - `src/data/characters/babidi/index.ts`
  - `src/hooks/battle/main/battleCombat/useBattleCombat.ts`
  - `src/hooks/battle/main/battleScene/useScene.ts`
  - `src/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion.ts`
  - `src/hooks/battle/player/useMovement.ts`
  - `src/hooks/battle/useAbilityShortcuts.ts`
  - `src/hooks/battle/utilities/useGravity.ts`
  - `src/utils/types/global.d.ts`
