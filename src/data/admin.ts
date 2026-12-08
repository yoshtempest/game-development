/**
 * Senha do painel administrativo de testes.
 *
 * O jogo roda inteiro no cliente (não existe backend para autenticar), então
 * esta senha é uma trava contra acesso acidental, não uma barreira de
 * segurança: quem abrir o bundle consegue lê-la. Ela serve para manter o
 * painel de depuração fora do caminho durante uma partida normal.
 */
export const ADMIN_PASSWORD = "cansei desse hospicio";

/**
 * Marca a aba como destravada. Vive no `sessionStorage` (não no save) porque
 * é permissão de sessão, não progresso: fechar a aba volta a exigir a senha.
 */
export const ADMIN_SESSION_KEY = "admin_unlocked";
