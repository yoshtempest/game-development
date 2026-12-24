import {
  useCallback,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import { requestRender } from "@/utils/gameTicker";

/**
 * `useState` que aplica a atualização na hora e expõe o valor mais novo em ref.
 *
 * Resolve dois problemas do estado que muda a cada tick da batalha:
 *
 * - **Render à toa**: com outra atualização na fila, o React renderiza mesmo
 *   que o updater devolva o próprio `prev`. Aqui, sem mudança não há `setState`.
 * - **Escrita perdida**: vários ticks rodam na mesma tarefa
 *   (`utils/gameTicker.ts`), antes do render. Quem lê a ref e grava um valor
 *   absoluto enxerga o que o tick anterior já escreveu.
 *
 * Os updaters rodam uma vez, no momento da chamada. Um `set` disparado de
 * dentro de um updater entra na fila e roda em seguida, como no React.
 */
export function useEagerState<T>(
  initial: T | (() => T),
  /**
   * Mudança que não pode esperar o próximo desenho do modo desempenho. Sem a
   * função, toda mudança espera (no modo normal, isso é o fim do passo atual).
   */
  isUrgent?: (shown: T, next: T) => boolean,
): [T, Dispatch<SetStateAction<T>>, RefObject<T>] {
  const [state, setState] = useState<T>(initial);
  const ref = useRef<T>(state);
  const queueRef = useRef<SetStateAction<T>[] | null>(null);
  const shownRef = useRef<T>(state);
  const isUrgentRef = useRef(isUrgent);

  const render = useCallback(() => {
    const next = ref.current;
    if (Object.is(next, shownRef.current)) return;
    shownRef.current = next;
    setState(() => next);
  }, []);

  const set = useCallback(
    (action: SetStateAction<T>) => {
      if (queueRef.current) {
        queueRef.current.push(action);
        return;
      }

      const queue = [action];
      queueRef.current = queue;
      const before = ref.current;

      try {
        // `queue` cresce durante a volta quando um updater chama `set`.
        for (const item of queue) {
          ref.current =
            typeof item === "function"
              ? (item as (prev: T) => T)(ref.current)
              : item;
        }
      } finally {
        queueRef.current = null;
        const next = ref.current;
        if (!Object.is(next, before)) {
          if (isUrgentRef.current?.(shownRef.current, next)) render();
          else requestRender(render);
        }
      }
    },
    [render],
  );

  return [state, set, ref];
}
