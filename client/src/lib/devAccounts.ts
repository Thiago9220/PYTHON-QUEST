// Contas que veem as ferramentas de desenvolvimento (DevPanel e resposta do
// Modo Estudo). Elas só aparecem no `pnpm dev`, nunca no build publicado.
const DEV_EMAILS = ["thiago.ramoss2009@gmail.com", "thiago.ramos356@gmail.com"];

export function isDevAccount(email: string | null | undefined): boolean {
  return !!email && DEV_EMAILS.includes(email.trim().toLowerCase());
}
