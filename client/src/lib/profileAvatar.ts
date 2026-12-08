import { AI7_PORTRAIT } from "./campaignStory";

export const DEFAULT_PROFILE_AVATAR = "/avatars/operator-1.webp";
export const PROFILE_AVATARS = [
  DEFAULT_PROFILE_AVATAR,
  "/avatars/operator-2.webp",
  "/avatars/operator-3.webp",
  AI7_PORTRAIT,
];

const OLD_AVATARS = new Map([
  ["avatar_1.png", DEFAULT_PROFILE_AVATAR],
  ["avatar_2.png", PROFILE_AVATARS[1]],
  ["avatar_3.png", PROFILE_AVATARS[2]],
  ["ai7_guide.png", AI7_PORTRAIT],
  ["guido.webp", AI7_PORTRAIT],
  ["wizard.webp", "/avatars/iter-8.webp"],
  ["golem.webp", "/avatars/vault-keeper.webp"],
]);

export function normalizeProfileAvatar(avatar: string | null | undefined): string | null {
  const value = typeof avatar === "string" ? avatar.trim() : "";
  if (!value) return null;
  const filename = value.match(/(?:^|\/)avatars\/([^/?#]+)(?:[?#]|$)/i)?.[1].toLowerCase();
  if (!filename) return value;
  if (filename === "galadriel.webp" || filename === "hacker.webp") return null;
  return OLD_AVATARS.get(filename) ?? value;
}
