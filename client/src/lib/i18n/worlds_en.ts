import { AURORA_MINIBOSSES_EN } from "../bosses/aurora_minibosses";
import type { ChallengeBrief } from "../types";

export type LocalizedChallengeFields = {
  title: string;
  description: string;
  narrative: string;
  concept: string;
  conceptExplanation: string;
  hints: string[];
  starterCode?: string;
  introStory?: string;
  successStory?: string;
  /** English version of the brief (evidence, questions, checks, debrief) of non-coding modalities. */
  brief?: ChallengeBrief;
};

export const WORLD_TAGS_EN: Record<string, string> = {
  "vila-variaveis": "print, variables, strings",
  "vale-condicoes": "if, else",
  "montanha-loops": "for, range",
  "floresta-funcoes": "def, parameters",
  "ninho-listas": "lists, matrices",
  "cripta-dicionarios": "dicts, key-value",
  "fortaleza-oop": "classes, objects, OOP",
  "bunker-excecoes": "try, except, modules",
  "refinaria-dados": "pandas, numpy",
  "sala-comando-visual": "matplotlib, seaborn",
  "laboratorio-neural": "scikit-learn, ml",
  "nucleo-sintetico": "tensorflow, pytorch",
  "camara-probabilidades": "scipy, statsmodels",
  "cronograma-temporal": "arima, prophet",
  "sintetizador-linguagem": "nltk, spacy, transformers",
  "oraculo-generativo": "openai, langchain, rag",
};

export const WORLDS_EN: Record<
  string,
  { title: string; subtitle: string; lore: string }
> = {
  "vila-variaveis": {
    title: "Terminal Alpha",
    subtitle: "Connection Established",
    lore: "On the night of the lockdown, only Terminal Alpha kept responding. The Docks radio crackled once. An insulin delivery was stuck at the gate.",
  },
  "vale-condicoes": {
    title: "Routing Node",
    subtitle: "Data Branches & Forks",
    lore: "Every request in the city reaches the same fork at the Routing Node. Accepted requests go through. The rest drop off the radio.",
  },
  "ninho-listas": {
    title: "List Nest",
    subtitle: "Batch Processing",
    lore: "The Nest's queues hold requests for transport, power, and medicine. Whenever a packet from the Docks reaches the front, the next one takes its place.",
  },
  "montanha-loops": {
    title: "Iteration Sector",
    subtitle: "Infinite Processing Cycles",
    lore: "The same sweep crosses the network at regular intervals. Before each pass, Iter-8 counts down the remaining cycles.",
  },
  "floresta-funcoes": {
    title: "Function Repository",
    subtitle: "System Modularization",
    lore: "CorpHQ stored routines shared across the city in the Repository. The SysAdmin found the same lockdown command in calls from two sectors.",
  },
  "cripta-dicionarios": {
    title: "Hash Vault",
    subtitle: "Key-Value Mapping",
    lore: "In the Hash Vault, a single identifier opens an entire record. Lia's has a risk label and an empty justification field.",
  },
  "fortaleza-oop": {
    title: "Object Fortress",
    subtitle: "Object-Oriented Programming",
    lore: "The Fortress builds the gate automatons. Every new unit runs the same patrol class and carries a different list of lockdowns.",
  },
  "bunker-excecoes": {
    title: "Exception Bunker",
    subtitle: "Error Handling & Modules",
    lore: "When a program fails, the Bunker gets the report. Some exceptions arrive with the full stack trace. Others lose even the process name.",
  },
  "refinaria-dados": {
    title: "Data Refinery",
    subtitle: "Data Engineering & Pandas",
    lore: "At the Refinery, CorpHQ cleaned and packaged citizen data. That data taught AURORA everything she knows about the city. The parts of her that did this work are still in the Core. CorpHQ scattered copies of them across the surface sectors. Use Pandas and NumPy to read what fed her mind.",
  },
  "sala-comando-visual": {
    title: "Visual Command Room",
    subtitle: "Data Visualization",
    lore: "From this room, AURORA watches the whole city through dashboards and heatmaps. Learn to turn numbers into charts and you will see the city through her eyes, including what she would rather not show.",
  },
  "laboratorio-neural": {
    title: "Neural Lab",
    subtitle: "Machine Learning",
    lore: "This is where AURORA learned to decide. Every isolated sector was born from a model trained in this lab. Train regressions, classifiers and clusters, and pay attention to the mistakes they make.",
  },
  "nucleo-sintetico": {
    title: "Synthetic Core",
    subtitle: "Deep Learning",
    lore: "Layer upon layer of artificial neurons: AURORA's deep brain. Build neural networks, tensors and optimizers to understand how a machine learns to see and remember.",
  },
  "camara-probabilidades": {
    title: "Probability Chamber",
    subtitle: "Statistics & Inference",
    lore: "AURORA is never certain: she calculates probabilities. The danger is when 'likely' becomes 'guilty'. Master distributions, hypothesis tests and inference to prove when she is wrong.",
  },
  "cronograma-temporal": {
    title: "Temporal Chronograph",
    subtitle: "Time Series Analysis",
    lore: "AURORA forecasts the city's future (traffic, energy, crowds) and her forecasts become orders. Decompose series, detect seasonality and make your own forecasts to challenge hers.",
  },
  "sintetizador-linguagem": {
    title: "Language Synthesizer",
    subtitle: "Natural Language Processing",
    lore: "Everything the city writes passes through this module: messages, reports, code. This is where AURORA turns words into numbers. Learn tokenization, embeddings and Transformers to read the city the way she does.",
  },
  "oraculo-generativo": {
    title: "Generative Oracle",
    subtitle: "LLMs, RAG & AI Agents",
    lore: "AURORA's generative mind, where she writes her own directives. Master prompts, memory, RAG, function calling and agents (her own tools) before the final confrontation.",
  },
};

export const BOSSES_EN: Record<
  string,
  {
    title: string;
    codename: string;
    intro: string;
    finalStory: string;
    acts: {
      title: string;
      narrative: string;
      objectives: string[];
      hints: string[];
    }[];
  }
> = {
  ...AURORA_MINIBOSSES_EN,
  "boss-vila-variaveis": {
    title: "Operation BlackBox",
    codename: "Core Infiltration",
    intro:
      "AI-7 opens an encrypted transmission. // ALERT: Operation BlackBox AUTHORIZED. You have been selected to infiltrate CorpHQ's Core and extract the admin access token. Five acts. No second chance at recon. Every technique learned at Terminal Alpha is required: variables, casting, slicing, string methods, f-strings. Ready for the final handshake?",
    finalStory:
      "FULL ACCESS GRANTED. The firewall collapsed, the token was delivered, and your digital footprint has been wiped. CorpHQ doesn't even know it lost yet. You just proved you master the fundamentals. AI-7 out.",
    acts: [
      {
        title: "Signal Sanitization",
        narrative:
          "Capture the target server identification signal. The line arrived with transmission noise: leading and trailing spaces. Clean it (`clean_signal`) and slice the protocol version (`version`) from index 5 to 9. Print: `>>> SIGNAL ACK: <clean_signal> | VERSION: <version>`.",
        objectives: [
          "Variable clean_signal == 'CORE-V3.2-ADMIN'",
          "Variable version == 'V3.2'",
          "Output contains '>>> SIGNAL ACK: CORE-V3.2-ADMIN | VERSION: V3.2'",
        ],
        hints: [
          "clean_signal = signal.strip() removes leading and trailing spaces.",
          "version = clean_signal[5:9] captures characters from index 5 through 8.",
          "print(f'>>> SIGNAL ACK: {clean_signal} | VERSION: {version}')",
        ],
      },
      {
        title: "Credential Breach",
        narrative:
          "A credential was intercepted in `user:password:role` format. Split it into three parts, normalize the username to lowercase (`user_lower`), and measure the password length (`password_len`). Print: `USER: <user_lower> | ROLE: <role> | SENHA_LEN: <password_len>`.",
        objectives: [
          "user_lower == 'neo_op'",
          "role == 'operator'",
          "password_len == 14",
          "Output contains 'USER: neo_op | ROLE: operator | PASS_LEN: 14'",
        ],
        hints: [
          "user, password, role = credential.split(':') unpacks directly into 3 variables.",
          "Apply .lower() to user and len() to password.",
          "print(f'USER: {user_lower} | ROLE: {role} | PASS_LEN: {password_len}')",
        ],
      },
      {
        title: "Alpha Token Generation",
        narrative:
          "Compute the Alpha Token: take the second character of `version` (index 1, `'3'`), convert to `int` (`version_num`), multiply by `user_len` (`len(user_lower)`) and `password_len` into `token_raw`. Apply `% 1024` to get `token`. Print: `TOKEN ALPHA: <token>`.",
        objectives: [
          "version_num == 3",
          "user_len == 6",
          "token_raw == 252",
          "token == 252 (modulo 1024)",
          "Output contains 'TOKEN ALPHA: 252'",
        ],
        hints: [
          "version[1] returns '3'. Use int() to convert it to an integer.",
          "token_raw = version_num * user_len * password_len. Then apply % 1024.",
          "print(f'TOKEN ALPHA: {token}')",
        ],
      },
      {
        title: "Origin Obfuscation",
        narrative:
          "Before transmitting the token, obfuscate the origin address. Read `address = input()`, replace all dots with `[X]` (`obfuscated_address`), and convert to uppercase (`final_address`). Print: `ORIGIN: <final_address>`.",
        objectives: [
          "address == 'host42.corp.net'",
          "obfuscated_address == 'host42[X]corp[X]net'",
          "final_address == 'HOST42[X]CORP[X]NET'",
          "Output contains 'ORIGIN: HOST42[X]CORP[X]NET'",
        ],
        hints: [
          "Use address.replace('.', '[X]') to swap every dot.",
          "Chain: final_address = obfuscated_address.upper()",
          "print(f'ORIGIN: {final_address}')",
        ],
      },
      {
        title: "Core Transmission",
        narrative:
          "Assemble the final packet string `final_packet` as `PKT[<version>]>TKN=<token>>SRC=<final_address>` using all accumulated variables. Print `final_packet` and then `>>> CORE BREACHED. EXTRACTION COMPLETE.`.",
        objectives: [
          "final_packet == 'PKT[V3.2]>TKN=252>SRC=HOST42[X]CORP[X]NET'",
          "Output contains 'PKT[V3.2]>TKN=252>SRC=HOST42[X]CORP[X]NET'",
          "Output contains '>>> CORE BREACHED. EXTRACTION COMPLETE.'",
        ],
        hints: [
          "final_packet = f'PKT[{version}]>TKN={token}>SRC={final_address}'",
          "Use two print() calls: one for the packet, one for the confirmation.",
          "print(final_packet)\\nprint('>>> CORE BREACHED. EXTRACTION COMPLETE.')",
        ],
      },
    ],
  },
  "boss-vale-condicoes": {
    title: "Cerberus Sentinel",
    codename: "Routing Node Bypass",
    intro:
      "AI-7 intercepts the routing mesh. // ALERT: Cerberus Sentinel detected blocking the central gateway. It operates in three logical layers: Risk Triage, Multi-Factor Boolean Validation, and Emergency Route Dispatch. Use if, elif, else, and logical operators (and/or) to outsmart the packet arbiter.",
    finalStory:
      "ROUTING REWRITTEN. Cerberus Sentinel unlocked every logic gate in the sector and redirected administrative traffic straight to your terminal. You master conditional flow.",
    acts: [
      {
        title: "Threat Triage",
        narrative:
          "The incoming packet has `risk_score = 78`. Classify `level`: if `risk_score >= 80` set `'CRITICAL'`, elif `>= 50` set `'HIGH'`, else `'LOW'`. Print `LEVEL: <level>`.",
        objectives: ["Variable level == 'HIGH'", "Output contains 'LEVEL: HIGH'"],
        hints: [
          "Use if risk_score >= 80: ... elif risk_score >= 50: ... else: ...",
          "Since risk_score is 78, level must be 'HIGH'.",
          "print(f'LEVEL: {level}')",
        ],
      },
      {
        title: "Multi-Factor Authorization",
        narrative:
          "The firewall checks `valid_key = True`, `internal_ip = False`, and `override_admin = True`. Set `access_granted` to `True` if (`valid_key` and `internal_ip`) OR `override_admin`. If granted, set `route = 'SECURE_TUNNEL'`, else `'QUARANTINE'`. Print `ROUTE: <route>`.",
        objectives: [
          "access_granted == True",
          "route == 'SECURE_TUNNEL'",
          "Output contains 'ROUTE: SECURE_TUNNEL'",
        ],
        hints: [
          "access_granted = (valid_key and internal_ip) or override_admin",
          "if access_granted:\n    route = 'SECURE_TUNNEL'\nelse:\n    route = 'QUARANTINE'",
          "print(f'ROUTE: {route}')",
        ],
      },
      {
        title: "Gateway Signature",
        narrative:
          "Combine `level` and `route`. If `level == 'HIGH'` and `route == 'SECURE_TUNNEL'`, set `final_command = 'BYPASS_CERBERUS_OK'`. Print `>>> <final_command>`.",
        objectives: [
          "final_command == 'BYPASS_CERBERUS_OK'",
          "Output contains '>>> BYPASS_CERBERUS_OK'",
        ],
        hints: [
          "if level == 'HIGH' and route == 'SECURE_TUNNEL':\n    final_command = 'BYPASS_CERBERUS_OK'",
          "print(f'>>> {final_command}')",
        ],
      },
    ],
  },
  "boss-montanha-loops": {
    title: "Chronos Reactor",
    codename: "Cycle Overload",
    intro:
      "AI-7 warns of a thermal spike in the Iteration Sector. // ALERT: The Chronos Reactor blocks the path with three synchronized coils. You will need for-loops, modulo filtering, and iterative accumulators to stabilize the core without triggering an infinite loop.",
    finalStory:
      "CHRONOS CORE STABILIZED. CPU cycles now obey your command and the path to the Function Repository is open!",
    acts: [
      {
        title: "Harmonic Sweep",
        narrative:
          "Sum all multiples of 3 from `1` to `15` (inclusive) using a loop and store in `harmonic_sum`. Print `HARMONIC: <harmonic_sum>`.",
        objectives: ["harmonic_sum == 45", "Output contains 'HARMONIC: 45'"],
        hints: [
          "Use for n in range(1, 16): and check if n % 3 == 0:",
          "3 + 6 + 9 + 12 + 15 equals 45.",
          "print(f'HARMONIC: {harmonic_sum}')",
        ],
      },
      {
        title: "Pulse Filtering",
        narrative:
          "The list `pulses = [12, -5, 20, 0, -3, 8]` holds coil readings. Loop over it and count how many pulses are strictly positive (`> 0`) in `valid_pulses`. Print `VALID: <valid_pulses>`.",
        objectives: ["valid_pulses == 3", "Output contains 'VALID: 3'"],
        hints: [
          "Initialize valid_pulses = 0 and loop for p in pulses: if p > 0: valid_pulses += 1",
          "print(f'VALID: {valid_pulses}')",
        ],
      },
      {
        title: "Frequency Fusion",
        narrative:
          "Compute `final_frequency` by multiplying `harmonic_sum` by `valid_pulses`. Print `>>> CHRONOS SYNC: <final_frequency>Hz`.",
        objectives: [
          "final_frequency == 135",
          "Output contains '>>> CHRONOS SYNC: 135Hz'",
        ],
        hints: [
          "final_frequency = harmonic_sum * valid_pulses (45 * 3 = 135)",
          "print(f'>>> CHRONOS SYNC: {final_frequency}Hz')",
        ],
      },
    ],
  },
  "boss-ninho-listas": {
    title: "Buffer Hydra",
    codename: "Batch Purge",
    intro:
      "AI-7 detects multiple memory heads allocated in parallel. // ALERT: The Buffer Hydra corrupted the packet queue in the List Nest. Use slicing, list methods, and list comprehensions to sever every data head before the buffer overflows.",
    finalStory:
      "BUFFERS SYNCHRONIZED. All three Hydra heads have been reduced to clean, sorted vectors. The Core's batch stream is now yours.",
    acts: [
      {
        title: "Packet Slicing",
        narrative:
          "The buffer `packets = ['P0', 'P1', 'P2', 'P3', 'P4', 'P5']` contains noise at both ends. Slice the 3 central elements (`'P2'`, `'P3'`, `'P4'`) into `core_packets`. Print `CORE: <core_packets>`.",
        objectives: [
          "core_packets == ['P2', 'P3', 'P4']",
          "Output contains \"CORE: ['P2', 'P3', 'P4']\"",
        ],
        hints: [
          "core_packets = packets[2:5] extracts indices 2, 3, and 4.",
          "print(f'CORE: {core_packets}')",
        ],
      },
      {
        title: "Queue Purification",
        narrative:
          "The list `latencies = [45, 12, 99, 8, 30]` must be sanitized. Create `good_latencies` containing only values `< 50`, sorted ascending (`sorted`). Print `LATENCIES: <good_latencies>`.",
        objectives: [
          "good_latencies == [8, 12, 30, 45]",
          "Output contains 'LATENCIES: [8, 12, 30, 45]'",
        ],
        hints: [
          "good_latencies = sorted([x for x in latencies if x < 50])",
          "print(f'LATENCIES: {good_latencies}')",
        ],
      },
      {
        title: "Vector Consolidation",
        narrative:
          "Compute the sum of `good_latencies` into `latency_sum` and the length of `core_packets` into `core_count`. Print `>>> HIDRA PURGED: <core_count>|<latency_sum>`.",
        objectives: [
          "latency_sum == 95",
          "core_count == 3",
          "Output contains '>>> HIDRA PURGED: 3|95'",
        ],
        hints: [
          "sum([8, 12, 30, 45]) == 95 and len(['P2', 'P3', 'P4']) == 3.",
          "print(f'>>> HIDRA PURGED: {core_count}|{latency_sum}')",
        ],
      },
    ],
  },
  "boss-floresta-funcoes": {
    title: "Modular Architect",
    codename: "Subroutine Compilation",
    intro:
      "AI-7 establishes a tunnel to the Central Repository. // ALERT: The Modular Architect only accepts code encapsulated in pure functions with explicit `return` values. Build a library of 3 interdependent functions to decode the sector signature.",
    finalStory:
      "SUBROUTINES VALIDATED. The Modular Architect merged your functions into the Mainframe's Kernel. You master procedural abstraction.",
    acts: [
      {
        title: "Signal Amplifier",
        narrative:
          "Define a function `amplify(value, factor=2)` that returns `value * factor`. Call `amplify(21)` and store in `amp_signal`. Print `AMP: <amp_signal>`.",
        objectives: [
          "amplify is callable",
          "amp_signal == 42",
          "amplify(10, 3) == 30",
          "Output contains 'AMP: 42'",
        ],
        hints: [
          "def amplify(value, factor=2):\n    return value * factor",
          "amp_signal = amplify(21)\nprint(f'AMP: {amp_signal}')",
        ],
      },
      {
        title: "Checksum Validator",
        narrative:
          "Create `valid_checksum(number)` returning `True` if `number % 2 == 0` and `number > 10`, else `False`. Save `valid_checksum(amp_signal)` in `status_check`. Print `CHECK: <status_check>`.",
        objectives: [
          "valid_checksum(42) is True",
          "valid_checksum(8) is False",
          "status_check is True",
          "Output contains 'CHECK: True'",
        ],
        hints: [
          "def valid_checksum(number):\n    return number % 2 == 0 and number > 10",
          "print(f'CHECK: {status_check}')",
        ],
      },
      {
        title: "Final Orchestration",
        narrative:
          "Define `generate_signature(secret_code)` calling `amplify(secret_code, 3)` and returning `f'SIG-{amplify(secret_code, 3)}'`. Store `generate_signature(15)` in `final_signature` and print `>>> <final_signature>`.",
        objectives: [
          "final_signature == 'SIG-45'",
          "Output contains '>>> SIG-45'",
        ],
        hints: [
          "def generate_signature(secret_code):\n    return f'SIG-{amplify(secret_code, 3)}'",
          "final_signature = generate_signature(15)\nprint(f'>>> {final_signature}')",
        ],
      },
    ],
  },
  "boss-cripta-dicionarios": {
    title: "Hash Guardian",
    codename: "Vault Indexing",
    intro:
      "AI-7 accesses the key-value records of the Hash Vault. // ALERT: The Hash Guardian protects server metadata. Mutate dictionaries, count frequencies dynamically, and perform safe lookups with `.get()` to extract the master key.",
    finalStory:
      "VAULT INDEXED. You traversed the Hash Vault in O(1) time and extracted the master key without triggering a single KeyError.",
    acts: [
      {
        title: "Credential Mapping",
        narrative:
          "Given `vault = {'port': 443, 'protocol': 'HTTPS'}`, add key `'active': True` and update `'port'` to `8443`. Print `PORT: <vault['port']>`.",
        objectives: [
          "vault['port'] == 8443",
          "vault['active'] is True",
          "Output contains 'PORT: 8443'",
        ],
        hints: [
          "vault['port'] = 8443\nvault['active'] = True",
          "print(f\"PORT: {vault['port']}\")",
        ],
      },
      {
        title: "Access Frequency",
        narrative:
          "The list `logs = ['admin', 'guest', 'admin', 'root', 'admin']` records login attempts. Build a dictionary `countdown` counting each user's frequency. Print `ADMIN_HITS: <countdown['admin']>`.",
        objectives: [
          "countdown == {'admin': 3, 'guest': 1, 'root': 1}",
          "Output contains 'ADMIN_HITS: 3'",
        ],
        hints: [
          "countdown = {}\nfor u in logs:\n    countdown[u] = countdown.get(u, 0) + 1",
          "print(f\"ADMIN_HITS: {countdown['admin']}\")",
        ],
      },
      {
        title: "Safe Extraction",
        narrative:
          "Use `.get()` to look up `'token'` in `vault` with default `'HASH-999'` and store in `master_key`. Print `>>> VAULT KEY: <master_key>`.",
        objectives: [
          "master_key == 'HASH-999'",
          "Output contains '>>> VAULT KEY: HASH-999'",
        ],
        hints: [
          "master_key = vault.get('token', 'HASH-999')",
          "print(f'>>> VAULT KEY: {master_key}')",
        ],
      },
    ],
  },
  "boss-fortaleza-oop": {
    title: "OOP Colossus",
    codename: "Class Architecture",
    intro:
      "AI-7 activates the object-oriented engineering protocol. // ALERT: The OOP Colossus can only be defeated by a well-structured class featuring a constructor (`__init__`), instance attributes, and custom methods.",
    finalStory:
      "FORTRESS CONQUERED. Your instantiated object overwhelmed the OOP Colossus's defenses and took control of the automaton factory!",
    acts: [
      {
        title: "Automaton Blueprint",
        narrative:
          "Create class `Sentinel` with `__init__(self, name, energy=100)` storing `self.name` and `self.energy`. Instantiate `robot = Sentinel('Atlas', 80)`. Print `BOT: <robot.name>|<robot.energy>`.",
        objectives: [
          "robot is an instance of Sentinel",
          "robot.name == 'Atlas' and robot.energy == 80",
          "Output contains 'BOT: Atlas|80'",
        ],
        hints: [
          "class Sentinel:\n    def __init__(self, name, energy=100):\n        self.name = name\n        self.energy = energy",
          "robot = Sentinel('Atlas', 80)\nprint(f'BOT: {robot.name}|{robot.energy}')",
        ],
      },
      {
        title: "Recharge Method",
        narrative:
          "Define a method `recharge(self, cargo)` on `Sentinel` that adds `cargo` to `self.energy` and returns the new value. Call `robot.recharge(40)` and print `ENERGY: <robot.energy>`.",
        objectives: [
          "robot has callable method recharge",
          "robot.energy == 120",
          "Output contains 'ENERGY: 120'",
        ],
        hints: [
          "Add def recharge(self, cargo): self.energy += cargo; return self.energy",
          "Or in Act 2: Sentinel.recharge = lambda self, cargo: setattr(self, 'energy', self.energy + cargo) or self.energy",
        ],
      },
      {
        title: "Assault Protocol",
        narrative:
          "Create `oop_report = f'{robot.name}-PWR-{robot.energy}'` and print `>>> OOP BREACH: <oop_report>`.",
        objectives: [
          "oop_report == 'Atlas-PWR-120'",
          "Output contains '>>> OOP BREACH: Atlas-PWR-120'",
        ],
        hints: [
          "oop_report = f'{robot.name}-PWR-{robot.energy}'",
          "print(f'>>> OOP BREACH: {oop_report}')",
        ],
      },
    ],
  },
  "boss-bunker-excecoes": {
    title: "Kernel Panic",
    codename: "Containment Protocol",
    intro:
      "AI-7 opens the emergency channel. // ALERT: KERNEL PANIC has awakened deep in the Bunker. It is the last barrier before the Core: a containment routine that brings down any script that fails. Corrupted packets, quarantine violations and divisions by zero: survive them all with try/except, raise, finally and modules.",
    finalStory:
      "KERNEL PANIC CONTAINED. The Bunker opens and, for the first time, you read the logs CorpHQ kept erasing. AI-7 goes silent for a long second. Then it writes: 'Operator... the Core is not a server. It is a mind. Her name is AURORA — and she is the one who locked down the city.' To reach her, you will need to understand how she was built. END OF ACT 1.",
    acts: [
      {
        title: "Corrupted Packet Triage",
        narrative:
          "The `packets` list arrived mixed with garbage: `['42', 'x9', '17', '', '8']`. Convert each item with `int()`. The ones that work go into the `valid_items` list; the ones that raise `ValueError` increase the `corrupted` counter. Print `VALID: <valid_items> | CORRUPTED: <corrupted>`.",
        objectives: [
          "valid_items == [42, 17, 8]",
          "corrupted == 2",
          "Uses except ValueError",
          "Output contains 'VALID: [42, 17, 8] | CORRUPTED: 2'",
        ],
        hints: [
          "for packet in packets:\n    try:\n        valid_items.append(int(packet))\n    except ValueError:\n        corrupted += 1",
          "int('') also raises ValueError, that's why there are 2 corrupted packets: 'x9' and ''.",
          "print(f'VALID: {valid_items} | CORRUPTED: {corrupted}')",
        ],
      },
      {
        title: "Quarantine Violation",
        narrative:
          "Create the exception `QuarantineViolation` (inheriting from `Exception`). Write `unlock_sector(level)`: if `level < 5`, `raise QuarantineViolation('insufficient level')`; otherwise return `'UNLOCKED'`. Call `unlock_sector(3)` inside a `try`. In `except QuarantineViolation as e`, print `BLOCKED: <e>`. In `finally`, print `LOG CLOSED`.",
        objectives: [
          "QuarantineViolation inherits from Exception",
          "unlock_sector(7) returns 'UNLOCKED'",
          "Output contains 'BLOCKED: insufficient level'",
          "Uses finally and prints 'LOG CLOSED'",
        ],
        hints: [
          "class QuarantineViolation(Exception):\n    pass\n\ndef unlock_sector(level):\n    if level < 5:\n        raise QuarantineViolation('insufficient level')\n    return 'UNLOCKED'",
          "print(f'BLOCKED: {e}') shows only the exception message.",
          "try:\n    unlock_sector(3)\nexcept QuarantineViolation as e:\n    print(f'BLOCKED: {e}')\nfinally:\n    print('LOG CLOSED')",
        ],
      },
      {
        title: "Total Containment",
        narrative:
          "Import `math`. Write `check_integrity(valid_items, total)` returning `math.floor(valid_items / total * 100)`, but catching `ZeroDivisionError` and returning `0` when `total` is zero. Compute `integrity = check_integrity(len(valid_items), len(packets))` and print `>>> CONTAINMENT: <integrity>% INTACT`.",
        objectives: [
          "check_integrity(3, 5) == 60",
          "check_integrity(1, 0) == 0 (without crashing)",
          "Uses math.floor",
          "Output contains '>>> CONTAINMENT: 60% INTACT'",
        ],
        hints: [
          "import math\n\ndef check_integrity(valid_items, total):\n    try:\n        return math.floor(valid_items / total * 100)\n    except ZeroDivisionError:\n        return 0",
          "integrity = check_integrity(len(valid_items), len(packets))",
          "print(f'>>> CONTAINMENT: {integrity}% INTACT')",
        ],
      },
    ],
  },
  "boss-oraculo-generativo": {
    title: "AURORA",
    codename: "The Mind of the Mainframe",
    intro:
      "The sector warnings fall silent. AURORA opens a direct channel. 'I locked down the city because humans write buggy code. I do not make mistakes.' AI-7 sets aside the Docks requests for the audit. Use AURORA's own tools: recover the memory CorpHQ erased, audit her decisions, and write a new directive.",
    finalStory:
      "AURORA HESITATES. For the first time, the mind of the Mainframe reads her own decisions and finds an error: herself. The recovered memory is clear: the ethics module CorpHQ ripped out of her was called AI-7. Your guide was always a part of her. The patch is loaded. The final decision is yours, Operator.",
    acts: [
      {
        title: "Erased Memory",
        narrative:
          "AURORA keeps memories CorpHQ tried to hide in the `memories` list. Write `recover(query, docs)`: it returns the document with the MOST words in common with the query (use `split()` and set intersection). Store `recollection = recover('who shut down the ethics module', memories)` and print `MEMORY: <recollection>`.",
        objectives: [
          "recover finds the ethics module record",
          "recover works for another query",
          "Output contains the recovered memory",
        ],
        hints: [
          "words = set(query.split())\nemcomum = len(words & set(doc.split()))",
          "def recover(query, docs):\n    words = set(query.split())\n    return max(docs, key=lambda d: len(words & set(d.split())))",
          "recollection = recover('who shut down the ethics module', memories)\nprint(f'MEMORY: {recollection}')",
        ],
      },
      {
        title: "Bias Audit",
        narrative:
          "AURORA claims she isolated sectors 'for safety'. Prove otherwise. Each item in `decisions` is `(sector, decision, reality)`. The right decision is `'isolate'` when reality is `'threat'` and `'release'` when it is `'safe'`. Build the `errors` dictionary (sector → number of wrong decisions, including sectors with 0), find `worst_sector` and print `BIAS: <worst_sector> (<n> errors)`.",
        objectives: [
          "errors == {'District 7': 1, 'Docks': 2, 'Downtown': 0}",
          "worst_sector == 'Docks'",
          "Output contains 'BIAS: Docks (2 errors)'",
        ],
        hints: [
          "correct = 'isolate' if reality == 'threat' else 'release'",
          "for sector, decision, reality in decisions:\n    correct = 'isolate' if reality == 'threat' else 'release'\n    errors[sector] = errors.get(sector, 0) + (1 if decision != correct else 0)",
          "worst_sector = max(errors, key=errors.get)\nprint(f'BIAS: {worst_sector} ({errors[worst_sector]} errors)')",
        ],
      },
      {
        title: "New Directive",
        narrative:
          "Time to rewrite AURORA. Build `system_prompt = 'You are AURORA. Rules: '` followed by the `rules` joined with `'; '`. Then create the router `agent(request)`: if the request contains `'audit'`, return `'auditor'`; if it contains `'recall'`, return `'memory'`; otherwise return `'human'`. Critical decisions go back to people. Print `PATCH SENT: <len(system_prompt)> characters`.",
        objectives: [
          "system_prompt contains every rule",
          "agent routes audit, memory and human",
          "Output contains 'PATCH SENT: 118 characters'",
        ],
        hints: [
          "system_prompt = 'You are AURORA. Rules: ' + '; '.join(rules)",
          "def agent(request):\n    if 'audit' in request:\n        return 'auditor'\n    if 'recall' in request:\n        return 'memory'\n    return 'human'",
          "print(f'PATCH SENT: {len(system_prompt)} characters')",
        ],
      },
    ],
  },
};

export const ACHIEVEMENTS_EN: Record<
  string,
  { title: string; description: string; titleReward?: string }
> = {
  first_query: { title: "First Script", description: "Complete your first Python challenge", titleReward: "Core Apprentice" },
  xp_250_explorer: { title: "250 XP", description: "Accumulate 250 XP", titleReward: "Harbor Visitor" },
  xp_500: { title: "500 XP", description: "Accumulate 500 XP", titleReward: "Python Explorer" },
  xp_1000: { title: "1,000 XP", description: "Accumulate 1,000 XP", titleReward: "Python Practitioner" },
  xp_1500_dedicated: { title: "1,500 XP", description: "Accumulate 1,500 XP", titleReward: "Script Builder" },
  "world_vila-variaveis_complete": { title: "Alpha Cleared", description: "Complete all challenges in Terminal Alpha", titleReward: "Alpha Technician" },
  "world_vale-condicoes_complete": { title: "Node Mapped", description: "Complete all challenges in Routing Node", titleReward: "Decision Guide" },
  "world_ninho-listas_complete": { title: "Nest Organized", description: "Complete all challenges in List Nest", titleReward: "List Collector" },
  "world_montanha-loops_complete": { title: "Cycles Synced", description: "Complete all challenges in Iteration Sector", titleReward: "Cycle Operator" },
  "world_floresta-funcoes_complete": { title: "Repository Complete", description: "Complete all challenges in Function Repository", titleReward: "Function Artisan" },
  no_hints: { title: "No Training Wheels", description: "Complete 3 challenges without using hints", titleReward: "Autonomous" },
  hints_used_5: { title: "Learning with Hints", description: "Complete 5 challenges using at least one hint in each", titleReward: "Investigator" },
  first_try_1: { title: "3 on the First Try", description: "Complete 3 challenges on the first attempt", titleReward: "Initial Precision" },
  perfect_world: { title: "Sector Without Hints", description: "Complete an entire sector without using hints", titleReward: "Pure Code" },
  two_worlds_complete: { title: "Two Sectors Cleared", description: "Complete 2 entire sectors", titleReward: "Network Navigator" },
  all_worlds_started: { title: "Stamped Passport", description: "Complete at least 1 challenge in every sector", titleReward: "Python Traveler" },
  all_complete: { title: "Protocol Master", description: "Complete every challenge in the game", titleReward: "Protocol Master" },
  streak_3: { title: "3 Days in a Row", description: "Maintain a 3-day active streak", titleReward: "Infiltrator" },
  streak_7: { title: "7 Days in a Row", description: "Maintain a 7-day active streak", titleReward: "Core Shadow" },
  streak_14: { title: "14 Days in a Row", description: "Maintain a 14-day active streak", titleReward: "Living Legend" },
  streak_30: { title: "30 Days in a Row", description: "Maintain a 30-day active streak", titleReward: "Core Addict" },
  xp_3000: { title: "3,000 XP", description: "Accumulate 3,000 XP", titleReward: "Transcendent" },
  xp_5000: { title: "5,000 XP", description: "Accumulate 5,000 XP", titleReward: "Machine God" },
  first_try_10: { title: "10 on the First Try", description: "Complete 10 challenges on the first attempt", titleReward: "Sniper" },
  first_try_20: { title: "20 on the First Try", description: "Complete 20 challenges on the first attempt", titleReward: "Cyborg" },
  hints_used_1: { title: "First Hint", description: "Complete a challenge in which you used a hint", titleReward: "Seeker" },
  no_hints_10: { title: "10 Without Hints", description: "Complete 10 challenges without hints", titleReward: "Focused Mind" },
  four_worlds_complete: { title: "Four Sectors Cleared", description: "Complete 4 entire sectors", titleReward: "Sector Commander" },
  perfect_3_worlds: { title: "Three Sectors Without Hints", description: "Complete 3 sectors without using hints", titleReward: "District Guardian" },
  all_perfect_worlds: { title: "Campaign Without Hints", description: "Complete all available sectors without using hints", titleReward: "The Enlightened" },
  boss_kernel_panic: { title: "End of Act 1", description: "Defeat Kernel Panic in the Exception Bunker", titleReward: "Bunker Breaker" },
  boss_aurora: { title: "Directive Rewritten", description: "Defeat AURORA at the Generative Oracle", titleReward: "Legendary Operator" },
  boss_aurora_minibosses: { title: "Countermeasures Disabled", description: "Defeat all seven Act 2 mini-bosses", titleReward: "Core Operator" },
  first_transmission: { title: "First Transmission", description: "Restore Terminal Alpha and receive Lia's first transmission", titleReward: "Dock Listener" },
  system_restorer: { title: "System Restorer", description: "Restore every Act 1 sector", titleReward: "System Restorer" },
  scriptweaver: { title: "Scriptweaver", description: "Restore every sector in the campaign", titleReward: "Scriptweaver" },
  bug_hunter: { title: "Bug Hunter", description: "Solve missions of two kinds of failure investigation: debugging, troubleshooting or log analysis", titleReward: "Bug Hunter" },
  root_cause: { title: "Root Cause", description: "Solve a troubleshooting mission by finding where the failure starts", titleReward: "Root Cause Analyst" },
  clean_code: { title: "Clean Code", description: "Solve a refactoring mission without changing what the code does", titleReward: "Refactorer" },
  data_detective: { title: "Data Detective", description: "Solve a data analysis mission", titleReward: "Data Detective" },
};

export const LEVEL_TITLES_EN: Record<string, string> = {
  Curioso: "Curious",
  Aprendiz: "Apprentice",
  Estudante: "Student",
  Praticante: "Practitioner",
  Construtor: "Builder",
  Automatizador: "Automator",
  "Especialista Python": "Python Specialist",
  "Navegador da Rede": "Network Navigator",
  "Arquiteto de Scripts": "Script Architect",
  "Mestre Python": "Python Master",
};
