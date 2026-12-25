/**
 * Diz se a rota é de luta. O treino mora em `/training`, sem "battle" no
 * caminho: foi assim que ele escapou do filtro da Home e prendeu o jogador
 * entre as duas telas.
 */
export function isBattleRoute(route: string): boolean {
  const path = route.toLowerCase();
  return path.includes("battle") || path.startsWith("/training");
}

/**
 * Diz se "Continuar" pode abrir a rota. Quem sai de luta e replay volta uma
 * tela (`navigate(-1)`): aberto pela Home, o jogador cairia nela de novo.
 */
export function canResumeAt(route: string): boolean {
  const path = route.toLowerCase();
  return (
    path !== "/" &&
    path !== "/home" &&
    path !== "/combattutorial" &&
    !path.startsWith("/replay") &&
    !isBattleRoute(path)
  );
}

/** Lugar que o save guarda: durante a luta, continua o de antes dela. */
export function getRouteToSave(route: string, previous?: string): string {
  return isBattleRoute(route) && previous ? previous : route;
}
