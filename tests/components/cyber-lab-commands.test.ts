/**
 * Comandos do laboratório de CyberSec: o terminal aceita o nome em inglês e em
 * português, e o que aparece em inglês volta para o comando que o terminal trata.
 */
import { describe, expect, it } from "vitest";
import { getAttackSteps, getIntroSlides, localizeCommand, toLabCommand } from "@/components/cyber-lab/content";

describe("comandos do laboratório de CyberSec", () => {
  it("converte o nome em inglês para o comando interno, mantendo os argumentos", () => {
    expect(toLabCommand("principles")).toBe("principios");
    expect(toLabCommand("attacks")).toBe("ataques");
    expect(toLabCommand("defenses")).toBe("defesas");
    expect(toLabCommand("inventory")).toBe("inventario");
    expect(toLabCommand("risk portal-web")).toBe("risco portal-web");
    expect(toLabCommand("phishing analyze email-42")).toBe("phishing analisar email-42");
    expect(toLabCommand("isolate ws-17")).toBe("isolar ws-17");
    expect(toLabCommand("block domain evil-login.example")).toBe("bloquear dominio evil-login.example");
    expect(toLabCommand("backup validate")).toBe("backup validar");
    expect(toLabCommand("attack")).toBe("ataque");
    expect(toLabCommand("attack env")).toBe("ambiente ataque");
    expect(toLabCommand("attack report")).toBe("relatorio ataque");
    expect(toLabCommand("simulate-sqli portal-web")).toBe("simular-sqli portal-web");
    expect(toLabCommand("impact-sim db-core")).toBe("impacto-sim db-core");
  });

  it("não mexe em comandos em português nem nos que já são iguais nas duas línguas", () => {
    for (const cmd of ["principios", "isolar ws-17", "ataque", "attack help", "killchain", "patch sqli", "nmap 10.10.10.20", "score", "help"]) {
      expect(toLabCommand(cmd)).toBe(cmd);
    }
  });

  it("mostra o nome em inglês só quando o jogo está em inglês", () => {
    expect(localizeCommand("isolar ws-17", "en")).toBe("isolate ws-17");
    expect(localizeCommand("isolar ws-17", "pt")).toBe("isolar ws-17");
    expect(localizeCommand("ataques", "en")).toBe("attacks");
    expect(localizeCommand("mfa admin", "en")).toBe("mfa admin");
  });

  it("os comandos dos slides e da cadeia de ataque em inglês voltam para o comando em português", () => {
    const pairs = [
      [getIntroSlides("pt"), getIntroSlides("en")],
      [getAttackSteps("pt"), getAttackSteps("en")],
    ] as const;
    for (const [pt, en] of pairs) {
      expect(en).toHaveLength(pt.length);
      pt.forEach((item, idx) => {
        const enCommand = en[idx].command;
        if (!item.command || !enCommand) return;
        expect(enCommand).toBe(localizeCommand(item.command, "en"));
        expect(toLabCommand(enCommand)).toBe(item.command);
      });
    }
  });
});
