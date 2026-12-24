# Online: previsão e rollback (#668)

## Feito

- **Previsão de posição** (`gameRules/battle/net/prediction.ts`): entre dois pacotes, o outro jogador e o NPC (na tela do convidado) seguem a velocidade medida por até 100 ms. O pacote seguinte corrige aos poucos, ou de uma vez se o erro for grande. Sem pacote por 250 ms, voltam ao último ponto real.
- Vida, dano, fase e projéteis vêm sempre do pacote: não são previstos.
- A posição prevista do NPC também é a que o golpe do convidado usa para saber se alcançou, como já era com a posição suavizada.

## Rollback: por que não

Rollback guarda os estados passados, recebe o comando atrasado do outro e refaz os passos. Isso exige que a mesma entrada gere sempre o mesmo resultado nos dois aparelhos, e hoje não é assim:

- cada cliente decide os próprios golpes, e não há uma simulação comum para refazer;
- a simulação vive dentro de hooks do React, então não dá para rodar dez passos num instante;
- dano, IA e projéteis usam `Math.random()` e `Date.now()`.

## O que falta para chegar lá

1. Tirar a simulação do React: uma função `passo(estado, comandos)` pura.
2. Sorteio com semente compartilhada e tempo contado em passos.
3. Enviar comandos numerados em vez de posições.
4. Só então guardar os últimos estados e refazer quando chegar comando atrasado.
