import { useRef, useState, useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { modalityStrings } from "@/lib/modalities/strings";

interface Props {
  code: string;
  onChange: (code: string) => void;
  onRun: () => void;
  isRunning: boolean;
  pythonReady: boolean;
  placeholder?: string;
  /** Código só para leitura (desafios de leitura de código): mostra, mas não edita. */
  readOnly?: boolean;
}

const PYTHON_KEYWORDS = new Set([
  "def", "return", "if", "elif", "else", "for", "while", "break", "continue",
  "pass", "import", "from", "as", "class", "try", "except", "finally", "raise",
  "with", "lambda", "yield", "global", "nonlocal", "assert", "del", "in", "is",
  "and", "or", "not", "async", "await"
]);

const PYTHON_CONSTANTS = new Set(["True", "False", "None", "self"]);

const PYTHON_BUILTINS = new Set([
  "print", "input", "len", "range", "int", "float", "str", "bool", "list",
  "dict", "set", "tuple", "type", "isinstance", "sum", "min", "max", "abs",
  "round", "sorted", "enumerate", "zip", "map", "filter", "open", "super",
  "any", "all"
]);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const CODE_TEXT_CLASS = "code-text font-mono";

/**
 * Realce na paleta do Arquivo do Operador: palavras-chave em cobre, textos no
 * verde de sinal, números em sódio, embutidas em aço e constantes em óxido.
 */
const SYNTAX = {
  comment: "text-[#7f8a84]",
  string: "text-[#a7c7b0]",
  number: "text-[#e3a857]",
  keyword: "text-[#d1b076] font-semibold",
  constant: "text-[#e2937a] font-semibold",
  builtin: "text-[#94bfd3]",
  name: "text-[#e5e6da]",
  punct: "text-[#8a918d]",
};

export function highlightPythonLine(line: string): string {
  if (!line) return "";

  // Tokenize a line into strings, comments, numbers, identifiers, operators, or whitespace
  const tokenRegex =
    /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b|([+\-*/%=<>!&|^~]+|[()[\]{}:.,])/g;

  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(line.slice(lastIndex, match.index));
    }

    const [full, comment, strLiteral, numberLiteral, identifier, punct] = match;

    if (comment !== undefined) {
      result += `<span class="${SYNTAX.comment}">${escapeHtml(comment)}</span>`;
    } else if (strLiteral !== undefined) {
      result += `<span class="${SYNTAX.string}">${escapeHtml(strLiteral)}</span>`;
    } else if (numberLiteral !== undefined) {
      result += `<span class="${SYNTAX.number}">${escapeHtml(numberLiteral)}</span>`;
    } else if (identifier !== undefined) {
      if (PYTHON_KEYWORDS.has(identifier)) {
        result += `<span class="${SYNTAX.keyword}">${escapeHtml(identifier)}</span>`;
      } else if (PYTHON_CONSTANTS.has(identifier)) {
        result += `<span class="${SYNTAX.constant}">${escapeHtml(identifier)}</span>`;
      } else if (PYTHON_BUILTINS.has(identifier)) {
        result += `<span class="${SYNTAX.builtin}">${escapeHtml(identifier)}</span>`;
      } else {
        result += `<span class="${SYNTAX.name}">${escapeHtml(identifier)}</span>`;
      }
    } else if (punct !== undefined) {
      result += `<span class="${SYNTAX.punct}">${escapeHtml(punct)}</span>`;
    } else {
      result += escapeHtml(full);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    result += escapeHtml(line.slice(lastIndex));
  }

  return result;
}

export default function PythonEditor({
  code,
  onChange,
  onRun,
  isRunning,
  pythonReady,
  placeholder,
  readOnly = false,
}: Props) {
  const { t, lang } = useLanguage();
  const effectivePlaceholder = placeholder ?? t("editorPlaceholder");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [activeLine, setActiveLine] = useState(0);

  const lines = useMemo(() => (code || "").split("\n"), [code]);
  const highlightedHtml = useMemo(
    () => lines.map((l) => highlightPythonLine(l)).join("\n") + (code.endsWith("\n") ? " " : ""),
    [lines, code]
  );

  const updateActiveLine = (el: HTMLTextAreaElement) => {
    const pos = el.selectionStart ?? 0;
    const lineIdx = el.value.slice(0, pos).split("\n").length - 1;
    setActiveLine(lineIdx);
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const { scrollTop, scrollLeft } = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const updateCodeAndCursor = (newCode: string, cursorStart: number, cursorEnd = cursorStart) => {
    onChange(newCode);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.selectionStart = cursorStart;
        el.selectionEnd = cursorEnd;
        updateActiveLine(el);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    // Ctrl+Enter / Cmd+Enter to execute
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
      return;
    }

    if (readOnly) return;

    // Tab / Shift+Tab indentation
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = code.lastIndexOf("\n", start - 1) + 1;
        const currentLinePrefix = code.slice(lineStart, start);
        const spacesToRemove = currentLinePrefix.startsWith("    ")
          ? 4
          : currentLinePrefix.startsWith("  ")
            ? 2
            : currentLinePrefix.startsWith("\t")
              ? 1
              : 0;
        if (spacesToRemove > 0) {
          const newCode = code.slice(0, lineStart) + code.slice(lineStart + spacesToRemove);
          updateCodeAndCursor(newCode, Math.max(lineStart, start - spacesToRemove));
        }
      } else {
        const newCode = code.substring(0, start) + "    " + code.substring(end);
        updateCodeAndCursor(newCode, start + 4);
      }
      return;
    }

    // Enter with smart auto-indentation after ':'
    if (e.key === "Enter") {
      e.preventDefault();
      const lineStart = code.lastIndexOf("\n", start - 1) + 1;
      const currentLineBeforeCursor = code.slice(lineStart, start);
      const currentIndentMatch = currentLineBeforeCursor.match(/^[ \t]*/);
      const baseIndent = currentIndentMatch ? currentIndentMatch[0] : "";
      const trimmedBefore = currentLineBeforeCursor.trimEnd();
      const extraIndent = trimmedBefore.endsWith(":") ? "    " : "";
      const insertion = "\n" + baseIndent + extraIndent;
      const newCode = code.slice(0, start) + insertion + code.slice(end);
      updateCodeAndCursor(newCode, start + insertion.length);
      return;
    }

    // Backspace smart unindent (4 spaces at once on empty indent)
    if (e.key === "Backspace" && start === end && start > 0) {
      const lineStart = code.lastIndexOf("\n", start - 1) + 1;
      const beforeCursorInLine = code.slice(lineStart, start);
      if (beforeCursorInLine.length > 0 && /^ +$/.test(beforeCursorInLine) && beforeCursorInLine.length % 4 === 0) {
        e.preventDefault();
        const newCode = code.slice(0, start - 4) + code.slice(end);
        updateCodeAndCursor(newCode, start - 4);
        return;
      }
    }

    // Auto-close brackets and quotes
    const pairs: Record<string, string> = {
      "(": ")",
      "[": "]",
      "{": "}",
      '"': '"',
      "'": "'",
    };

    if (pairs[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const closing = pairs[e.key];
      const nextChar = code[end];
      // If user types closing quote when already right before it, skip over
      if ((e.key === '"' || e.key === "'") && nextChar === e.key && start === end) {
        e.preventDefault();
        updateCodeAndCursor(code, start + 1);
        return;
      }
      if (start !== end) {
        e.preventDefault();
        const selected = code.slice(start, end);
        const newCode = code.slice(0, start) + e.key + selected + closing + code.slice(end);
        updateCodeAndCursor(newCode, start + 1, end + 1);
        return;
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0f0e] overflow-hidden focus-within:shadow-[inset_0_0_0_1px_rgba(209,176,118,0.45)]">
      <div className="flex items-center justify-between border-b border-[#262d29] bg-[#0e1312] px-4 py-2">
        <div className="flex items-center gap-2">
          <div
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              pythonReady ? "bg-[#a7c7b0]" : "bg-[#e3a857]"
            }`}
          />
          <span className="text-xs text-[#c9ccc4]" role="status">
            {pythonReady ? (readOnly ? modalityStrings(lang).editorReadOnly : t("editorReady")) : t("editorLoading")}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[#8a918d] sm:inline">
            {t("editorShortcut")}
          </span>
        </div>
      </div>

      <div className="relative flex min-h-[260px] flex-1 overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className={`min-w-[3rem] shrink-0 select-none overflow-hidden border-r border-[#262d29] bg-[#0a0d0d] px-3 py-5 text-right ${CODE_TEXT_CLASS}`}
        >
          {lines.map((_, idx) => (
            <div
              key={idx}
              className={`transition-colors ${
                idx === activeLine ? "text-[#d1b076] font-bold" : "text-[#5f6862]"
              }`}
            >
              {idx + 1}
            </div>
          ))}
        </div>

        {/* Code Highlight Layer + Transparent Textarea */}
        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-5 ${CODE_TEXT_CLASS}`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />

          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {
              if (readOnly) return;
              onChange(e.target.value);
              updateActiveLine(e.target);
            }}
            readOnly={readOnly}
            aria-readonly={readOnly || undefined}
            onClick={(e) => updateActiveLine(e.currentTarget)}
            onKeyUp={(e) => updateActiveLine(e.currentTarget)}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            placeholder={effectivePlaceholder}
            disabled={!pythonReady || isRunning}
            className={`relative z-10 h-full w-full resize-none overflow-auto bg-transparent p-5 text-transparent caret-[#d1b076] placeholder:text-[#8a918d] selection:bg-[#d1b076]/25 focus:outline-none ${CODE_TEXT_CLASS}`}
          />
        </div>
      </div>
    </div>
  );
}
