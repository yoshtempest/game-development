import { createBestiary } from "@/utils/bestiary/createBestiary";
import { bestiaryGroup1 } from "./bestiaryGroups/group1";
import { bestiaryGroup2 } from "./bestiaryGroups/group2";

/** Bestiário de Jomasio dividido por grupo e remontado aqui. */
export const jomasioData = createBestiary({
  ...bestiaryGroup1,
  ...bestiaryGroup2,
});
