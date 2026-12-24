/** Devolve `prev` quando nenhum item mudou, para o estado não re-renderizar. */
export function keepIfUnchanged<T>(prev: T[], next: T[]): T[] {
  return next.length === prev.length &&
    next.every((item, i) => item === prev[i])
    ? prev
    : next;
}

/**
 * Aplica o resultado de um tick de IA sobre a lista atual.
 *
 * O tick calcula `next` a partir do que estava na tela (`base`). Outro tick do
 * mesmo passo pode ter ferido, empurrado ou criado alguém nesse meio tempo:
 * gravar `next` inteiro apagaria isso. Quem não mudou recebe o resultado
 * direto; quem mudou fica com o HP novo e soma só o passo que a IA deu.
 */
export function mergeSummonTick(
  prev: SummonedNpc[],
  base: SummonedNpc[],
  next: SummonedNpc[],
): SummonedNpc[] {
  if (prev === base) return next;

  const stepById = new Map(
    base.map((before, i) => [before.id, { before, after: next[i] }]),
  );

  return keepIfUnchanged(
    prev,
    prev.map((current) => {
      const step = stepById.get(current.id);
      if (!step?.after || step.after === step.before) return current;
      if (current === step.before) return step.after;
      if (current.isDying || current.hp <= 0) return current;
      return {
        ...current,
        x: current.x + (step.after.x - step.before.x),
        direction: step.after.direction,
        state: step.after.state,
      };
    }),
  );
}

/**
 * Aplica os golpes de um feixe (`base` → `hit`) sobre a lista atual: desconta
 * o HP e soma o empurrão de cada alvo. Quem saiu de `hit` morreu no feixe.
 */
export function mergeSummonHits(
  prev: SummonedNpc[],
  base: SummonedNpc[],
  hit: SummonedNpc[],
): SummonedNpc[] {
  if (prev === base) return hit;

  const beforeById = new Map(base.map((s) => [s.id, s]));
  const afterById = new Map(hit.map((s) => [s.id, s]));

  return prev.flatMap((current) => {
    const before = beforeById.get(current.id);
    if (!before) return [current];
    const after = afterById.get(current.id);
    if (!after) return [];
    if (after === before) return [current];
    return [
      {
        ...current,
        hp: Math.max(0, current.hp - (before.hp - after.hp)),
        x: current.x + (after.x - before.x),
      },
    ];
  });
}
