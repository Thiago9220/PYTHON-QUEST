/**
 * Leitura das evidências guardadas no setupCode. Arquivos de dados e de log
 * são escritos com `_qa.write_file('nome', '''conteúdo''')`, e a interface lê
 * o mesmo texto que o código do jogador abre: uma única fonte por idioma.
 */

const WRITE_FILE = /_qa\.write_file\(\s*(['"])([^'"]+)\1\s*,\s*'''([\s\S]*?)'''\s*\)/g;

export function extractSetupFiles(setupCode: string): Record<string, string> {
  const files: Record<string, string> = {};
  for (const match of setupCode.matchAll(WRITE_FILE)) {
    files[match[2]] = match[3];
  }
  return files;
}

/**
 * Código do setup sem as escritas de arquivo nem as chamadas ao harness
 * (`_qa.keep(...)`): é o "código sob teste" mostrado ao jogador.
 */
export function setupSourceWithoutFiles(setupCode: string): string {
  return setupCode
    .replace(WRITE_FILE, "")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("_qa."))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Monta a linha de setup que grava um arquivo; o conteúdo não pode ter ''' nem barra invertida. */
export function pyWriteFile(name: string, content: string): string {
  if (content.includes("'''") || content.includes("\\")) {
    throw new Error(`Conteúdo de ${name} não pode ter ''' nem barra invertida.`);
  }
  return `_qa.write_file('${name}', '''${content}''')`;
}

export type CsvTable = { columns: string[]; rows: (string | null)[][] };

/** CSV simples (sem aspas), como os arquivos do jogo. Campo vazio vira null. */
export function parseCsv(text: string): CsvTable {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  const [header = "", ...body] = lines;
  const columns = header.split(",").map((c) => c.trim());
  const rows = body.map((line) => {
    const cells = line.split(",").map((c) => c.trim());
    return columns.map((_, i) => (cells[i] === undefined || cells[i] === "" ? null : cells[i]));
  });
  return { columns, rows };
}

export const LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export type LogLine = { number: number; raw: string; time?: string; level?: LogLevel; message: string };

/** "06:00:02 ERROR dispatch req=R-302 failed" → hora, nível e mensagem. */
export function parseLogLine(raw: string, number: number): LogLine {
  const match = raw.match(/^(\d{2}:\d{2}:\d{2})\s+(DEBUG|INFO|WARN|ERROR)\s+(.*)$/);
  if (!match) return { number, raw, message: raw };
  return { number, raw, time: match[1], level: match[2] as LogLevel, message: match[3] };
}

export function parseLog(text: string): LogLine[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line, i) => parseLogLine(line, i + 1));
}
