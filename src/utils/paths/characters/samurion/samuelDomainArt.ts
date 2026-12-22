import type { DomainExpansionDefinition } from "@/data/characters/domainExpansions";
import { escanorDomainPath } from "./escanorDomainPath";
import { gutsSkillPath } from "./gutsSkillPath";

/**
 * Arte do domínio que o Samuel abre com a arma da mão (serve de fundo e de
 * botão); `null` para os domínios que seguem a pasta padrão do personagem.
 */
export function getSamuelDomainArt(
  kind: DomainExpansionDefinition["kind"],
): string | null {
  if (kind === "eclipse") return gutsSkillPath("domain");
  return kind === "cruelSun" ? escanorDomainPath("background") : null;
}
