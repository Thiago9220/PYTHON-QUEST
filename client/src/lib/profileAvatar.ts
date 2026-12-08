export function normalizeProfileAvatar(avatar: string | null | undefined): string | null {
  const value = typeof avatar === "string" ? avatar.trim() : "";
  // A seleção antiga ainda pode estar salva no Supabase ou no perfil Steam.
  if (!value || /(?:^|\/)avatars\/galadriel\.webp(?:[?#]|$)/i.test(value)) return null;
  return value;
}
