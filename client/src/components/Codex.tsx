import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Code2, Copy, Play, X, History, LayoutList, Split, Info, Terminal, Package, ListChecks
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSendToEditor?: (code: string) => void;
};

type TabId = "why_python" | "basics" | "control_flow" | "collections" | "functions" | "cyber_tools" | "history" | "clean_code";

const TABS_DATA = {
  pt: [
    { id: "why_python", title: "Por que Python", icon: Info },
    { id: "basics", title: "Básico", icon: Terminal },
    { id: "control_flow", title: "Condições e loops", icon: Split },
    { id: "collections", title: "Listas e dicionários", icon: LayoutList },
    { id: "functions", title: "Funções", icon: Code2 },
    { id: "cyber_tools", title: "Módulos", icon: Package },
    { id: "history", title: "História", icon: History },
    { id: "clean_code", title: "Boas práticas", icon: ListChecks },
  ],
  en: [
    { id: "why_python", title: "Why Python", icon: Info },
    { id: "basics", title: "Basics", icon: Terminal },
    { id: "control_flow", title: "Conditions and loops", icon: Split },
    { id: "collections", title: "Lists and dictionaries", icon: LayoutList },
    { id: "functions", title: "Functions", icon: Code2 },
    { id: "cyber_tools", title: "Modules", icon: Package },
    { id: "history", title: "History", icon: History },
    { id: "clean_code", title: "Best practices", icon: ListChecks },
  ],
} as const;

const INLINE_CODE = "rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sm text-sky-200";

const RITUALS_DATA = {
  pt: {
    basics: [
      { title: "print()", desc: "Mostra um valor na saída (o console).", code: "print('Conexão estabelecida.')" },
      { title: "input()", desc: "Pausa o programa e lê o que o usuário digitar. O resultado sempre chega como texto (str).", code: "alvo = input('Digite o IP: ')\nprint('Escaneando', alvo)" },
      { title: "Variáveis", desc: "Um nome que guarda um valor para você usar depois.", code: "operador = 'Lia'\nprint(operador)" },
      { title: "Tipos básicos", desc: "int (números inteiros), float (decimais), str (texto) e bool (True ou False).", code: "nivel = 5        # int\npeso = 72.5      # float\nnome = 'Alice'   # str\nativo = True     # bool" },
      { title: "Operadores", desc: "Contas com +, -, * e /. Use // para a divisão inteira e % para o resto.", code: "total = 10 + 5\nresto = 10 % 3\nprint(total, resto)" },
      { title: "f-strings", desc: "Coloca o valor de variáveis dentro de um texto, entre chaves.", code: "porta = 8080\nprint(f'Escaneando a porta {porta}')" }
    ],
    control_flow: [
      { title: "if / elif / else", desc: "Testa as condições em ordem e executa o bloco da primeira que for verdadeira.", code: "acesso = 2\nif acesso == 1:\n    print('Nível 1')\nelif acesso == 2:\n    print('Nível 2')\nelse:\n    print('Negado')" },
      { title: "for", desc: "Repete um bloco para cada item de uma sequência, como uma lista ou um range().", code: "for i in range(3):\n    print('Tentativa', i)" },
      { title: "while", desc: "Repete um bloco enquanto a condição for verdadeira. Mude algo dentro do loop, ou ele nunca para.", code: "tentativas = 0\nwhile tentativas < 3:\n    print('Testando senha...')\n    tentativas += 1" },
      { title: "break / continue", desc: "break sai do loop na hora; continue pula para a próxima volta.", code: "for p in range(5):\n    if p == 2:\n        continue\n    print(f'Porta {p} aberta')" },
      { title: "try / except", desc: "Trata um erro em vez de deixar o script parar. Diga qual erro você espera.", code: "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print('Não dá para dividir por zero.')" }
    ],
    collections: [
      { title: "Listas", desc: "Guardam vários valores em ordem. A primeira posição é 0.", code: "modulos = ['Stealth', 'Scanner']\nmodulos.append('Rootkit')\nprint(modulos[0])" },
      { title: "Dicionários", desc: "Guardam pares chave: valor. Você busca pelo nome da chave, não pela posição.", code: "alvo = {'ip': '192.168.1.1', 'status': 'ativo'}\nprint(alvo['ip'])" },
      { title: "Tuplas", desc: "Parecidas com listas, mas não podem ser alteradas depois de criadas.", code: "coordenadas = (45.5, -22.3)\nprint(coordenadas[1])" },
      { title: "Sets", desc: "Coleção sem ordem e sem itens repetidos. Útil para remover duplicatas.", code: "ips = {'10.0.0.1', '10.0.0.2', '10.0.0.1'}\nprint(ips) # O duplicado some" },
      { title: "Fatiamento (slicing)", desc: "Pega um pedaço de uma lista ou de um texto com [início:fim]. O fim não entra.", code: "codigo = 'a3f9c1b7'\nprint(codigo[0:4]) # a3f9" },
      { title: "List comprehension", desc: "Cria uma lista nova a partir de outra em uma única linha.", code: "alvos = [f'10.0.0.{i}' for i in range(5)]\nprint(alvos)" }
    ],
    functions: [
      { title: "def", desc: "Cria uma função: um bloco de código com nome, que você chama quando precisar.", code: "def hackear():\n    print('Iniciando invasão...')\n\nhackear()" },
      { title: "Parâmetros", desc: "Valores que a função recebe quando é chamada.", code: "def atacar(ip):\n    print(f'Atacando {ip}')\n\natacar('192.168.1.1')" },
      { title: "return", desc: "Devolve um resultado para quem chamou a função.", code: "def descriptografar(dado):\n    return dado + '_decrypted'\n\nresultado = descriptografar('senha')\nprint(resultado)" }
    ],
    cyber_tools: [
      { title: "import os", desc: "Conversa com o sistema operacional: listar pastas, criar diretórios, ler variáveis de ambiente.", code: "import os\n# Lista os arquivos da pasta atual\nprint(os.listdir('.'))" },
      { title: "import hashlib", desc: "Gera hashes (ex.: SHA-256), usados para conferir senhas e a integridade de arquivos.", code: "import hashlib\nalvo = hashlib.sha256(b'admin123').hexdigest()\nprint(f'Hash gerado: {alvo}')" },
      { title: "import base64", desc: "Transforma bytes em texto simples para transmitir, e volta. Não é criptografia: qualquer um decodifica.", code: "import base64\nmensagem = b'Acesso Root'\ncodificada = base64.b64encode(mensagem)\nprint(codificada)" },
      { title: "import socket", desc: "Abre conexões de rede TCP ou UDP. Scanners de porta e outras ferramentas de rede são feitos com ele.", code: "import socket\nrede = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\nprint('Socket TCP pronto.')" },
      { title: "import random", desc: "Gera números aleatórios para sorteios, simulações e testes. Não use para senhas: para isso existe o módulo secrets.", code: "import random\nporta = random.randint(1024, 65535)\nprint(f'Porta: {porta}')" },
      { title: "with open", desc: "Abre um arquivo e o fecha sozinho quando o bloco termina, mesmo se der erro.", code: "with open('logs.txt', 'w') as f:\n    f.write('Acesso: Admin')\nprint('Logs salvos.')" },
      { title: "import json", desc: "Converte texto JSON em dicionários e listas do Python (json.loads) e faz o caminho inverso (json.dumps).", code: "import json\ndado_raw = '{\"status\": \"ok\", \"id\": 1}'\ndata = json.loads(dado_raw)\nprint(f'ID: {data[\"id\"]}')" },
      { title: "import sys", desc: "Lê os argumentos passados na linha de comando e outras informações do interpretador.", code: "import sys\n# Uso: script.py <ip>\nif len(sys.argv) > 1:\n    print(f'Alvo: {sys.argv[1]}')" }
    ]
  },
  en: {
    basics: [
      { title: "print()", desc: "Shows a value in the output (the console).", code: "print('Connection established.')" },
      { title: "input()", desc: "Pauses the program and reads what the user types. The result is always text (str).", code: "target = input('Enter IP: ')\nprint('Scanning', target)" },
      { title: "Variables", desc: "A name that holds a value so you can use it later.", code: "operator = 'Lia'\nprint(operator)" },
      { title: "Basic types", desc: "int (whole numbers), float (decimals), str (text) and bool (True or False).", code: "level = 5        # int\nweight = 72.5    # float\nname = 'Alice'   # str\nactive = True    # bool" },
      { title: "Operators", desc: "Math with +, -, * and /. Use // for integer division and % for the remainder.", code: "total = 10 + 5\nremainder = 10 % 3\nprint(total, remainder)" },
      { title: "f-strings", desc: "Puts variable values inside a string, between curly braces.", code: "port = 8080\nprint(f'Scanning port {port}')" }
    ],
    control_flow: [
      { title: "if / elif / else", desc: "Checks conditions in order and runs the block of the first one that is true.", code: "access = 2\nif access == 1:\n    print('Level 1')\nelif access == 2:\n    print('Level 2')\nelse:\n    print('Denied')" },
      { title: "for", desc: "Repeats a block for each item in a sequence, like a list or a range().", code: "for i in range(3):\n    print('Attempt', i)" },
      { title: "while", desc: "Repeats a block while the condition is true. Change something inside the loop, or it never stops.", code: "attempts = 0\nwhile attempts < 3:\n    print('Trying password...')\n    attempts += 1" },
      { title: "break / continue", desc: "break leaves the loop right away; continue skips to the next round.", code: "for p in range(5):\n    if p == 2:\n        continue\n    print(f'Port {p} open')" },
      { title: "try / except", desc: "Handles an error instead of letting the script stop. Name the error you expect.", code: "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print(\"Can't divide by zero.\")" }
    ],
    collections: [
      { title: "Lists", desc: "Hold several values in order. The first position is 0.", code: "modules = ['Stealth', 'Scanner']\nmodules.append('Rootkit')\nprint(modules[0])" },
      { title: "Dictionaries", desc: "Hold key: value pairs. You look values up by key, not by position.", code: "target = {'ip': '192.168.1.1', 'status': 'active'}\nprint(target['ip'])" },
      { title: "Tuples", desc: "Like lists, but they can't be changed after they're created.", code: "coords = (45.5, -22.3)\nprint(coords[1])" },
      { title: "Sets", desc: "Unordered collection with no repeated items. Handy for removing duplicates.", code: "ips = {'10.0.0.1', '10.0.0.2', '10.0.0.1'}\nprint(ips) # The duplicate is gone" },
      { title: "Slicing", desc: "Takes a piece of a list or string with [start:end]. The end is not included.", code: "code = 'a3f9c1b7'\nprint(code[0:4]) # a3f9" },
      { title: "List comprehension", desc: "Builds a new list from another one in a single line.", code: "targets = [f'10.0.0.{i}' for i in range(5)]\nprint(targets)" }
    ],
    functions: [
      { title: "def", desc: "Creates a function: a named block of code you can call whenever you need it.", code: "def breach():\n    print('Initiating breach...')\n\nbreach()" },
      { title: "Parameters", desc: "Values the function receives when it is called.", code: "def scan(ip):\n    print(f'Scanning {ip}')\n\nscan('192.168.1.1')" },
      { title: "return", desc: "Sends a result back to whoever called the function.", code: "def decrypt(data):\n    return data + '_decrypted'\n\nresult = decrypt('key')\nprint(result)" }
    ],
    cyber_tools: [
      { title: "import os", desc: "Talks to the operating system: list folders, create directories, read environment variables.", code: "import os\n# Lists the files in the current folder\nprint(os.listdir('.'))" },
      { title: "import hashlib", desc: "Generates hashes (e.g. SHA-256), used to check passwords and file integrity.", code: "import hashlib\ndigest = hashlib.sha256(b'admin123').hexdigest()\nprint(f'Hash: {digest}')" },
      { title: "import base64", desc: "Turns bytes into plain text for sending, and back. It is not encryption: anyone can decode it.", code: "import base64\nmsg = b'Root Access'\nencoded = base64.b64encode(msg)\nprint(encoded)" },
      { title: "import socket", desc: "Opens TCP or UDP network connections. Port scanners and other network tools are built on it.", code: "import socket\nsock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\nprint('TCP socket ready.')" },
      { title: "import random", desc: "Generates random numbers for simulations and tests. Don't use it for passwords; the secrets module is made for that.", code: "import random\nport = random.randint(1024, 65535)\nprint(f'Port: {port}')" },
      { title: "with open", desc: "Opens a file and closes it for you when the block ends, even if something goes wrong.", code: "with open('logs.txt', 'w') as f:\n    f.write('Access: Admin')\nprint('Logs saved.')" },
      { title: "import json", desc: "Turns JSON text into Python dictionaries and lists (json.loads), and back again (json.dumps).", code: "import json\nraw = '{\"status\": \"ok\", \"id\": 1}'\ndata = json.loads(raw)\nprint(f'ID: {data[\"id\"]}')" },
      { title: "import sys", desc: "Reads command-line arguments and other details about the interpreter.", code: "import sys\nif len(sys.argv) > 1:\n    print(f'Target: {sys.argv[1]}')" }
    ]
  }
} as const;

export function Codex({ isOpen, onClose, onSendToEditor }: Props) {
  const { lang, t } = useLanguage();
  const TABS = TABS_DATA[lang];
  const RITUALS = RITUALS_DATA[lang];
  const [activeTab, setActiveTab] = useState<TabId>("why_python");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab("why_python");
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
    
    if (!isOpen) return;
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, [isOpen]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(t("codexCopiedToast"));
  };

  const renderContent = () => {
    switch (activeTab) {
      case "why_python":
        return lang === "en" ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-lg leading-relaxed text-slate-300">
              The city's systems were locked down overnight, and the terminals that still answer run Python. That is how you get them back.
            </p>
            <p className="leading-relaxed text-slate-300">
              Python reads almost like plain English, so you spend your time on the problem instead of the syntax. People use it for small automation scripts, data analysis, web servers and AI.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="mb-4 text-sm font-semibold text-slate-200">Three lines are enough to go through a whole list:</p>
              <pre className="overflow-x-auto rounded-lg border border-white/5 bg-slate-950 p-5 font-mono text-sm text-sky-100">
                {"passwords = ['1234', 'admin', 'dragon']\nfor password in passwords:\n    print('Trying', password)"}
              </pre>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              The other sections are a quick reference. You can copy any example, and during a mission the Use button sends it straight to the editor.
            </p>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-lg leading-relaxed text-slate-300">
              Os sistemas da cidade foram bloqueados durante a madrugada, e os terminais que ainda respondem rodam Python. É por eles que você vai reabrir a cidade.
            </p>
            <p className="leading-relaxed text-slate-300">
              Python se lê quase como inglês, então você gasta seu tempo no problema, e não na sintaxe. Ele é usado em scripts de automação, análise de dados, servidores web e IA.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="mb-4 text-sm font-semibold text-slate-200">Três linhas bastam para percorrer uma lista inteira:</p>
              <pre className="overflow-x-auto rounded-lg border border-white/5 bg-slate-950 p-5 font-mono text-sm text-sky-100">
                {"senhas = ['1234', 'admin', 'dragon']\nfor senha in senhas:\n    print('Testando', senha)"}
              </pre>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              As outras seções são uma consulta rápida. Você pode copiar qualquer exemplo e, durante uma missão, o botão Usar manda o código direto para o editor.
            </p>
          </div>
        );

      case "history":
        return lang === "en" ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-lg leading-relaxed text-slate-300">
            <p>
              Python was created by <strong className="font-semibold text-white">Guido van Rossum</strong>. He started it in late 1989 at CWI, a research institute in Amsterdam, and released the first version in 1991. Python 3, the version you use here, came out in 2008.
            </p>
            <p>
              The name has nothing to do with the snake. While he was building the language, Guido was reading the scripts of <strong className="font-semibold text-white">Monty Python's Flying Circus</strong>, a British comedy show from the 1970s, and wanted a name that was short and a little mysterious.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-base">
              <h4 className="mb-2 font-semibold text-white">The Zen of Python</h4>
              <p className="mb-4 text-slate-300">A list of 19 short principles for writing Python, written by Tim Peters (PEP 20). A few of them:</p>
              <ul className="space-y-2 border-l-2 border-slate-700 pl-4 text-slate-400">
                <li>Beautiful is better than ugly.</li>
                <li>Explicit is better than implicit.</li>
                <li>Simple is better than complex.</li>
              </ul>
              <p className="mt-4 text-sm text-slate-400">
                To see the full list, run <code className={INLINE_CODE}>import this</code> in any Python.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-lg leading-relaxed text-slate-300">
            <p>
              Python foi criado por <strong className="font-semibold text-white">Guido van Rossum</strong>. Ele começou o projeto no fim de 1989, no CWI, um instituto de pesquisa em Amsterdã, e lançou a primeira versão em 1991. O Python 3, que é o que você usa aqui, saiu em 2008.
            </p>
            <p>
              O nome não tem nada a ver com a cobra. Enquanto criava a linguagem, Guido lia os roteiros de <strong className="font-semibold text-white">Monty Python's Flying Circus</strong>, série de comédia britânica dos anos 1970, e queria um nome curto e um pouco misterioso.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-base">
              <h4 className="mb-2 font-semibold text-white">O Zen do Python</h4>
              <p className="mb-4 text-slate-300">Uma lista de 19 princípios curtos sobre como escrever Python, escrita por Tim Peters (PEP 20). Alguns deles:</p>
              <ul className="space-y-2 border-l-2 border-slate-700 pl-4 text-slate-400">
                <li>Bonito é melhor que feio.</li>
                <li>Explícito é melhor que implícito.</li>
                <li>Simples é melhor que complexo.</li>
              </ul>
              <p className="mt-4 text-sm text-slate-400">
                Para ver a lista inteira (em inglês), rode <code className={INLINE_CODE}>import this</code> em qualquer Python.
              </p>
            </div>
          </div>
        );

      case "clean_code":
        return lang === "en" ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-lg leading-relaxed text-slate-300">
              Code that is hard to read is also hard to fix.
            </p>
            <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60">
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Names that say what they hold</h4>
                <p className="leading-relaxed text-slate-300">
                  Prefer <code className={INLINE_CODE}>firewall_active</code> to <code className={INLINE_CODE}>f</code>. Short names don't cause errors, but they make the code hard to follow later.
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Indent with 4 spaces</h4>
                <p className="leading-relaxed text-slate-300">
                  In Python, indentation defines the blocks. Use 4 spaces per level, as PEP 8 recommends. Wrong indentation inside a <code className={INLINE_CODE}>for</code> stops the script with an IndentationError.
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Comments explain why</h4>
                <p className="leading-relaxed text-slate-300">
                  Write why the code is there (<code className={INLINE_CODE}># the API allows only 3 attempts</code>), not what it already shows (<code className={INLINE_CODE}># loop 3 times</code>).
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Don't trust outside input</h4>
                <p className="leading-relaxed text-slate-300">
                  Everything that comes from <code className={INLINE_CODE}>input()</code> is text. Convert it with <code className={INLINE_CODE}>int()</code> or <code className={INLINE_CODE}>float()</code>, and use try/except for values that may be invalid.
                </p>
              </li>
            </ul>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-lg leading-relaxed text-slate-300">
              Código difícil de ler também é difícil de consertar.
            </p>
            <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60">
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Nomes que dizem o que guardam</h4>
                <p className="leading-relaxed text-slate-300">
                  Prefira <code className={INLINE_CODE}>firewall_ativo</code> a <code className={INLINE_CODE}>f</code>. Nomes curtos não dão erro, mas deixam o código difícil de entender depois.
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Indentação de 4 espaços</h4>
                <p className="leading-relaxed text-slate-300">
                  Em Python, a indentação define os blocos. Use 4 espaços por nível, como recomenda o PEP 8. Errar a indentação dentro de um <code className={INLINE_CODE}>for</code> faz o script parar com IndentationError.
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Comentários explicam o motivo</h4>
                <p className="leading-relaxed text-slate-300">
                  Escreva por que o código está ali (<code className={INLINE_CODE}># a API aceita só 3 tentativas</code>), e não o que ele já mostra (<code className={INLINE_CODE}># loop de 3</code>).
                </p>
              </li>
              <li className="p-6">
                <h4 className="mb-2 font-semibold text-white">Não confie no que vem de fora</h4>
                <p className="leading-relaxed text-slate-300">
                  Tudo que chega por <code className={INLINE_CODE}>input()</code> é texto. Converta com <code className={INLINE_CODE}>int()</code> ou <code className={INLINE_CODE}>float()</code> e use try/except para valores que podem ser inválidos.
                </p>
              </li>
            </ul>
          </div>
        );

      case "basics":
      case "control_flow":
      case "collections":
      case "functions":
      case "cyber_tools":
        const rituals = RITUALS[activeTab as keyof typeof RITUALS];
        
        const tabDesc = (lang === "en"
          ? {
              basics: "Showing and reading data, storing values in variables and doing math.",
              control_flow: "How a program makes decisions (if) and repeats work (for, while).",
              collections: "Ways to keep many values in one variable: lists, dictionaries, tuples and sets.",
              functions: "Give a block of code a name so you can reuse it whenever you need it.",
              cyber_tools: "Modules that come with Python. One import and they are ready to use."
            }
          : {
              basics: "Mostrar e ler dados, guardar valores em variáveis e fazer contas.",
              control_flow: "Como o programa decide o que fazer (if) e repete tarefas (for, while).",
              collections: "Formas de guardar vários valores numa variável só: listas, dicionários, tuplas e sets.",
              functions: "Dê um nome a um bloco de código para reutilizá-lo sempre que precisar.",
              cyber_tools: "Módulos que já vêm com o Python. Basta um import para usar."
            })[activeTab as keyof typeof RITUALS];

        return (
          <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-slate-300 leading-relaxed font-medium text-lg mb-2">
              {tabDesc}
            </p>
            {rituals.map((r, i) => (
              <div key={i} className="border border-white/10 rounded-2xl bg-slate-900/60 overflow-hidden hover:border-sky-500/30 transition-all group">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-slate-100">{r.title}</h3>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => copyCode(r.code)} className="h-8 w-8 text-slate-500 hover:text-white bg-white/5 rounded-lg">
                        <Copy size={14} />
                      </Button>
                      {onSendToEditor && (
                        <Button onClick={() => onSendToEditor(r.code)} className="h-8 rounded-lg bg-slate-100 px-3 text-xs font-semibold text-slate-950 hover:bg-white">
                          <Play size={12} className="mr-1.5" /> {t("codexInjectBtn")}
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 font-medium mb-5">{r.desc}</p>
                  <pre className="bg-slate-950 border border-white/5 text-sky-100 rounded-xl p-5 text-sm font-mono overflow-x-auto selection:bg-sky-500/30">
                    {r.code}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 md:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.98, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="codex-title"
            className="w-full max-w-[1200px] h-[85vh] bg-[#0d1117] border border-slate-700 rounded-xl shadow-2xl flex flex-col md:flex-row overflow-hidden"
          >
            {/* Sidebar */}
            <div className="w-full md:w-80 bg-[#080b0f] border-b md:border-b-0 md:border-r border-white/5 flex flex-col shrink-0">
              <div className="px-6 pt-6 pb-4">
                <h2 id="codex-title" className="text-xl font-semibold text-white">
                  {lang === "en" ? "Python guide" : "Guia Python"}
                </h2>
              </div>
              
              <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-sky-300" : "text-slate-500"} aria-hidden="true" />
                      <span className="text-sm font-medium">{tab.title}</span>
                    </button>
                  );
                })}
              </div>
              
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col relative bg-[#0f172a]/20">
              <div className="px-8 py-5 flex justify-between items-center border-b border-white/5 shrink-0">
                <h3 className="text-2xl font-semibold text-white">
                  {TABS.find(t => t.id === activeTab)?.title}
                </h3>
                <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("codexCloseWindow")} className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div 
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto p-8 lg:p-12 scrollbar-thin scrollbar-thumb-white/10"
              >

                <div className="max-w-3xl mx-auto">
                  {renderContent()}
                </div>
              </div>
              
              <div className="px-8 py-4 border-t border-white/5 flex justify-end shrink-0 bg-[#080b0f]">
                <Button 
                  onClick={onClose}
                  className="h-10 rounded-lg bg-slate-100 px-5 font-semibold text-slate-950 hover:bg-white"
                >
                  {t("codexCloseWindow")}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
