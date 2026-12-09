export const CODE_FONT_SIZE_KEY = "python_quest_code_font_size";
export const CODE_FONT_SIZES = [16, 18, 20, 22];

export function getCodeFontSize(): number {
  const saved = typeof window === "undefined" ? 0 : Number(localStorage.getItem(CODE_FONT_SIZE_KEY));
  return CODE_FONT_SIZES.includes(saved) ? saved : CODE_FONT_SIZES[0];
}

export function applyCodeFontSize(size: number): void {
  document.documentElement.style.setProperty("--code-font-size", `${size / 16}rem`);
}
