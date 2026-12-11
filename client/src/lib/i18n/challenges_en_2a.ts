import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_2A: Record<string, LocalizedChallengeFields> = {
  "py-func-01": {
    introStory: "The SysAdmin monitors calls in this Repository. He passed me the signature of a function that keeps appearing in the lockdown logs. If we trace its callers, we can find out why the same order reaches different gates.",
    title: "Handshake Subroutine",
    description: "Define a function named `greet` that receives `name` and prints 'Hello, [name]!'. Call the subroutine passing the name 'Admin'.",
    narrative: "The primary mainframe must respond to incoming packets dynamically. Encapsulate the greeting command into a reusable subroutine.",
    concept: "Function Declaration (def)",
    conceptExplanation: "def gives a block of code a name. The block runs when you call the function.\n\n```python\ndef signal():\n    print(\"ready\")\n\nsignal()\n```\n\n```text\nready\n```",
    hints: [
      "Functions begin with `def name(parameter):`.",
      "Use an f-string to format the output string: f'Hello, {name}!'",
      "def greet(name):\n    print(f'Hello, {name}!')\n\ngreet('Admin')",
    ],
    successStory: "Module committed successfully. The system can now automatically scale calls to the handshake subroutine.",
  },
  "py-func-02": {
    title: "Signal Power Computation",
    description: "Create a function `signal` that receives `base` and `gain` and prints their product. Call it with 10 and 5.",
    narrative: "To reach servers in remote sectors, you must calculate the required broadcast power by combining the base signal with the gain multiplier.",
    concept: "Multiple Parameters",
    conceptExplanation: "Each parameter receives an argument from the call. Pass values in signature order or use their names.\n\n```python\ndef label(sector, port):\n    print(sector, port)\n\nlabel(\"east\", 3)\n```\n\n```text\neast 3\n```",
    hints: [
      "Functions can receive multiple parameters separated by commas.",
      "def signal(base, gain):",
      "signal(10, 5)",
    ],
    successStory: "Signal power calculated. The transmission is now strong enough to penetrate the adjacent sector's firewall.",
  },
  "py-func-03": {
    title: "Master Key Generator",
    description: "Create a function `generate_key` that receives `code_num` and RETURNS `code_num` multiplied by 100. Print the result of calling it with 7.",
    narrative: "The mainframe demands an algorithmically generated access key. The function must process the seed code and return the computed token for the access log.",
    concept: "Returning Values (return)",
    conceptExplanation: "return ends the call and sends a value back to the caller.\n\n```python\ndef remaining(total, used):\n    return total - used\n\nleft = remaining(8, 3)\nprint(left)\n```\n\n```text\n5\n```",
    hints: [
      "The `return` statement hands a value back to whoever invoked the function.",
      "Example: return x * 100",
      "result = generate_key(7)\nprint(result)",
    ],
    successStory: "Master key 700 generated. Access to the Central Repository is completely unlocked.",
  },
  "py-func-04": {
    title: "Default Port Configuration",
    description: "Create a function `connect` that receives `ip` and `port`. Give `port` a default value of 80. The function must print 'Connecting to [ip]:[port]'. Call it passing only the IP '192.168.1.1'.",
    narrative: "Most target hosts listen on port 80 by default. Build a routine that defaults to this port unless explicitly overridden by the operator.",
    concept: "Default Arguments",
    conceptExplanation: "A default value is used when the caller omits the corresponding argument.\n\n```python\ndef connect(channel=\"radio\"):\n    return channel\n\nprint(connect(), connect(\"cable\"))\n```\n\n```text\nradio cable\n```",
    hints: [
      "You can define a default parameter value: `def func(a, b=10):`",
      "print(f'Connecting to {ip}:{port}')",
    ],
    successStory: "Connection routine optimized. The system now automatically defaults to standard web ports.",
  },
  "py-func-05": {
    title: "Multi-Layer Extraction",
    description: "Create a function `analyze` that receives a number and returns that number along with its double (two values). Print the result of calling it with 50.",
    narrative: "Advanced forensic scanners extract multiple telemetry streams simultaneously. Your routine must yield both the raw baseline and the processed payload.",
    concept: "Multiple Return Values",
    conceptExplanation: "Returning comma-separated values creates a tuple. The caller can unpack it into variables.\n\n```python\ndef limits():\n    return 3, 8\n\nlow, high = limits()\nprint(low, high)\n```\n\n```text\n3 8\n```",
    hints: [
      "To return multiple values, use `return val1, val2`.",
      "When printed, Python displays the returned values grouped inside parentheses as a tuple.",
    ],
    successStory: "Layered extraction complete. Redundancy analysis verified the integrity of the duplicated payload.",
  },
  "py-func-06": {
    "title": "The Rule Copied Three Times",
    "description": "Refactor the occupancy panel without changing what it prints. Extract the decision into a function with a docstring, call that function for each gate and get rid of the repeated blocks.",
    "narrative": "The Docks panel decides, for each gate, whether it's time to BLOCK, ALERT or RELEASE. The same rule was pasted three times. Gate D-15 arrives tomorrow, and the SysAdmin doesn't want a fourth copy: last time, someone changed the threshold in one copy and forgot the others.",
    "concept": "Docstrings (Documentation)",
    "conceptExplanation": "A string at the start of a function body becomes its docstring. Python exposes it through __doc__.\n\n```python\ndef volts():\n    \"\"\"Read the supply voltage.\"\"\"\n    return 12\n\nprint(volts.__doc__)\n```\n\n```text\nRead the supply voltage.\n```",
    "hints": [
      "The three blocks only differ in two places: the gate name and the reading. What changes becomes a parameter, and what repeats becomes the body of a function.",
      "Create a function that receives the occupancy and returns 'BLOCK', 'ALERT' or 'RELEASE' with return. The first line of the body is the docstring. Then print each gate's name with the result.",
      "def gate_status(occupancy):\n    \"\"\"Returns the gate action for the measured occupancy, in %.\"\"\"\n    if occupancy > 80:\n        return 'BLOCK'\n    if occupancy > 50:\n        return 'ALERT'\n    return 'RELEASE'\n\nfor gate, occupancy in zip(['D-04', 'D-07', 'D-12'], readings):\n    print(f'{gate}: {gate_status(occupancy)}')"
    ],
    "successStory": "Panel refactored. The occupancy rule now lives in one place, and D-15 goes in with one line.",
    "brief": {
      "learningObjectives": [
        "Spot duplicated code and what varies between the copies",
        "Extract a function with a parameter, a return value and a docstring",
        "Separate deciding (function) from displaying (print)",
        "Confirm the refactoring kept the behavior"
      ],
      "prerequisites": [
        "py-func-01",
        "py-func-03",
        "py-cond-03"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "sysadmin",
          "title": "Maintenance request",
          "author": "SysAdmin, Network Monitoring",
          "text": "Current rule: above 80% occupancy, BLOCK; above 50%, ALERT; otherwise, RELEASE. I don't want any change in behavior: the panel must print exactly what it prints today. I just want the rule in one place, and documented."
        },
        {
          "kind": "runs",
          "id": "incident",
          "title": "Last week's incident",
          "columns": [
            "Gate",
            "Occupancy",
            "Rule in the copy",
            "Output"
          ],
          "rows": [
            {
              "cells": [
                "D-04",
                "85",
                "> 80",
                "BLOCK"
              ],
              "ok": true
            },
            {
              "cells": [
                "D-07",
                "85",
                "> 90 (edited by mistake)",
                "ALERT"
              ],
              "ok": false
            },
            {
              "cells": [
                "D-12",
                "85",
                "> 80",
                "BLOCK"
              ],
              "ok": true
            }
          ]
        }
      ],
      "checks": {
        "behavior-current": {
          "label": "Same output as the current panel for today's readings",
          "hint": "Compare your output with the original code's, line by line, including the 'D-04: ALERT' format.",
          "review": "refactoring keeps behavior"
        },
        "behavior-limits": {
          "label": "Hidden cases: same output on boundary readings (50, 80, 81...)",
          "hint": "The thresholds are 'greater than 80' and 'greater than 50'. Exactly 80 is ALERT and exactly 50 is RELEASE.",
          "review": "comparison operators"
        },
        "function": {
          "label": "A function defined and called",
          "hint": "Define the function with def and call it for each gate.",
          "review": "def and function calls"
        },
        "docstring": {
          "label": "Function documented with a docstring",
          "hint": "The docstring is the first line of the function body, in triple quotes.",
          "review": "docstrings"
        },
        "no-duplication": {
          "label": "No repeated if/elif/else blocks",
          "hint": "The rule must appear only once. For the three gates, use the same function (with a loop or with three calls)."
        }
      },
      "consequence": {
        "title": "Occupancy rule centralized",
        "message": "[PANEL] gate_status() documented · D-15 added with one line"
      },
      "debrief": "Duplication was the real risk: with three copies, a change made in one of them and forgotten in the others had already caused the D-07 incident. The refactoring followed three steps. (1) Find what varies (gate name and reading) and what repeats (the rule). (2) Extract the rule into a small function that receives a value and returns a decision, without printing anything. Separating deciding from displaying makes the function easy to test and reuse, for example in an audible alarm. (3) Compare the new output with the old one, including boundary values, as a characterization test does. Other solutions are valid too: three calls print('D-04:', gate_status(readings[0])), a dictionary of gates, or an if/elif/else inside the function. What matters is identical behavior and the rule in a single place. The docstring documents the unit of measure (%), which before only existed in the head of whoever wrote the code."
    }
  },
  "py-func-07": {
    title: "Variable Packet Aggregation",
    description: "Create a function `add_packets` that accepts an arbitrary number of arguments using `*args` and returns their total sum. Call it with the values 10, 20, 30, 40 and print the result.",
    narrative: "The network sniffer intercepts an unpredictable number of packets on every burst. Your subroutine must accept any argument count without rewriting its signature.",
    concept: "Variable Positional Arguments (*args)",
    conceptExplanation: "The *args parameter collects extra positional arguments into a tuple.\n\n```python\ndef total(*values):\n    return sum(values)\n\nprint(total(2, 4, 7))\n```\n\n```text\n13\n```",
    hints: [
      "`*args` collects all positional arguments into a tuple.",
      "def add_packets(*args): return sum(args)",
      "print(add_packets(10, 20, 30, 40))",
    ],
    successStory: "Packets consolidated. The sniffer now handles bursts of arbitrary length without code modifications.",
  },
  "py-func-08": {
    title: "Dynamic Configuration (**kwargs)",
    description: "Create a function `config` that accepts keyword arguments (`**kwargs`) and prints each pair in the format 'key=value', one line per pair. Call it with `host='10.0.0.1', port=22`.",
    narrative: "Every remote operation employs a differing set of parameters and flags. Your handler must accept any keyword combination without runtime exceptions.",
    concept: "Variable Keyword Arguments (**kwargs)",
    conceptExplanation: "The **kwargs parameter collects extra keyword arguments into a dictionary.\n\n```python\ndef configure(**options):\n    return options.get(\"channel\", 1)\n\nprint(configure(channel=4))\n```\n\n```text\n4\n```",
    hints: [
      "`**kwargs` gathers arbitrary keyword arguments into a dictionary.",
      "for key, value in kwargs.items(): print(f'{key}={value}')",
    ],
    successStory: "Dynamic configuration active. The module accepts any parameter the operator passes in.",
  },
  "py-func-09": {
    title: "Anonymous Subroutine (Lambda)",
    description: "Create a lambda function named `double` that takes a number and returns its double. Print the result of `double(21)`.",
    narrative: "For ephemeral micro-operations, declaring a full `def` routine is overhead. Deploy an anonymous function to encapsulate single-line logic cleanly.",
    concept: "Lambda Functions (Anonymous)",
    conceptExplanation: "A lambda creates a short function from one expression. It returns the result of that expression.\n\n```python\nnames = [\"radio\", \"air\", \"dock\"]\nprint(sorted(names, key=lambda name: len(name)))\n```\n\n```text\n['air', 'dock', 'radio']\n```",
    hints: [
      "Syntax: `lambda parameter: expression`",
      "double = lambda x: x * 2",
    ],
    successStory: "Inline operation executed. Leaner code footprint, fewer traces for rival intrusion detection systems to analyze.",
  },
  "py-func-10": {
    title: "Isolated Local Scope",
    description: "Define a function `process` that creates a local variable `secret = 42` and prints it. Outside the function, attempt to print `secret` inside a `try/except` block: print 'out_of_scope' if `NameError` occurs. Expected output: 42 on the first line, 'out_of_scope' on the second.",
    narrative: "Variables declared inside a function reside in an isolated memory enclave. They do not leak into global namespace: a core security boundary, not an anomaly.",
    concept: "Local Scope",
    conceptExplanation: "A variable assigned inside a function is normally local to that call.\n\n```python\nstatus = \"offline\"\ndef check():\n    status = \"ready\"\n    return status\n\nprint(check(), status)\n```\n\n```text\nready offline\n```",
    hints: [
      "Variables initialized inside a function are local: they do not exist in outer scope.",
      "Accessing an out-of-scope local variable raises `NameError`.",
    ],
    successStory: "Memory isolation verified. The subroutine sealed its local enclave, eliminating state leakage.",
  },
  "py-func-11": {
    title: "Shared Global Variable",
    description: "There is a global variable `counter = 0`. Create a function `increment` that uses the `global` keyword to add 1 to `counter`. Call it 3 times and print the final value.",
    narrative: "In controlled telemetry scenarios, distinct routines must mutate a synchronized incident counter. Use the `global` directive cautiously to gain write access across scopes.",
    concept: "The global Keyword",
    conceptExplanation: "Use global when a function needs to assign to a module-level name. Reading the name needs no declaration.\n\n```python\nattempts = 0\ndef mark_attempt():\n    global attempts\n    attempts += 1\n\nmark_attempt()\nprint(attempts)\n```\n\n```text\n1\n```",
    hints: [
      "Without `global`, Python simply binds a new local variable with that name.",
      "def increment():\n    global counter\n    counter += 1",
    ],
    successStory: "Global counter synchronized. The system tracks centralized telemetry events with deterministic precision.",
  },
  "py-func-12": {
    title: "Recursion: Factorial Calculation",
    description: "Implement `factorial(n)` using recursion (the function calls itself). For n=0 or n=1, return 1. Otherwise, return `n * factorial(n - 1)`. Print `factorial(5)`.",
    narrative: "Cryptographic routines frequently break down into self-similar sub-problems. Recursion is the surgical instrument for this architecture: the subroutine invokes itself until reaching the ground state.",
    concept: "Recursion",
    conceptExplanation: "A recursive function solves part of a problem by calling itself. The base case stops the calls.\n\n```python\ndef total(n):\n    if n == 0:\n        return 0\n    return n + total(n - 1)\n\nprint(total(3))\n```\n\n```text\n6\n```",
    hints: [
      "Every recursive algorithm requires a base case to halt execution.",
      "if n <= 1: return 1\nreturn n * factorial(n - 1)",
    ],
    successStory: "Factorial 120 computed. The call stack descended five frames and unwound cleanly.",
  },
  "py-func-13": {
    title: "Recursion: Countdown Sequence",
    description: "Create `countdown(n)` that prints `n`, then calls `countdown(n - 1)`, down to 1. When `n` reaches 0, print 'LIFTOFF'. Call it with `countdown(3)`.",
    narrative: "A remote ignition sequencer must tick downward through synchronous recursive frames. Each stack depth logs an elapsed second.",
    concept: "Recursion with Side Effects",
    conceptExplanation: "A recursive function can print on each call. The order depends on whether print comes before or after the recursive call.\n\n```python\ndef countdown(n):\n    if n > 0:\n        print(n)\n        countdown(n - 1)\n\ncountdown(2)\n```\n\n```text\n2\n1\n```",
    hints: [
      "Base case: `if n == 0: print('LIFTOFF'); return`",
      "Print the current value of `n` before initiating the recursive call.",
    ],
    successStory: "Countdown complete. Ignition protocol fired with zero phase drift across call frames.",
  },
  "py-func-14": {
    title: "Nested Function (Inner Function)",
    description: "Create `outer()` which defines an inner function `inner()` that prints 'secondary-routine'. The outer `outer` must print 'main-routine' and then invoke `inner()`. Call `outer()`.",
    narrative: "Mission-critical routines rely on private helper routines that only have context within their host algorithm. Nest functions to conceal internal complexity from outside interfaces.",
    concept: "Nested Functions",
    conceptExplanation: "An inner function can read names from the enclosing function and be called inside it.\n\n```python\ndef announce(sector):\n    def message():\n        return \"RADIO \" + sector\n    return message()\n\nprint(announce(\"B\"))\n```\n\n```text\nRADIO B\n```",
    hints: [
      "The inner function exists only during the outer function's execution lifecycle.",
      "def outer():\n    def inner():\n        ...\n    inner()",
    ],
    successStory: "Private subroutine executed. The internal helper completed its duties without surfacing its signature to the global API.",
  },
  "py-func-15": {
    title: "Closure: State Counter Generator",
    description: "Create `make_counter()` which initializes `n = 0` and returns an inner function that increments `n` and returns it. Instantiate a counter, call it 3 times sequentially, and print each value (1, 2, 3).",
    narrative: "A persistent telemetry ticker must remember its internal state across calls without polluting global memory. Closures encapsulate state inside the returned subroutine.",
    concept: "Closures",
    conceptExplanation: "A closure is a function that still has access to variables from the function that created it.\n\n```python\ndef prefixer(prefix):\n    def label(value):\n        return prefix + value\n    return label\n\nprint(prefixer(\"RX-\")(\"3\"))\n```\n\n```text\nRX-3\n```",
    hints: [
      "Use `nonlocal n` inside the inner function to rebind the outer function's variable.",
      "def make_counter():\n    n = 0\n    def increment():\n        nonlocal n\n        n += 1\n        return n\n    return increment",
    ],
    successStory: "Persistent state counter activated. Local state remains safely encapsulated, shielded from external interference.",
  },
  "py-func-16": {
    title: "Callback: Functions as Arguments",
    description: "Create `run(function, value)` which simply returns the result of calling `function(value)`. Define a function `square(x)` that returns `x * x`. Print the result of `run(square, 8)`.",
    narrative: "Modular systems accept pluggable strategies: you pass which function to run as if it were a normal argument.",
    concept: "First-Class Functions",
    conceptExplanation: "Functions are values. Pass a function by name and let the receiver decide when to call it.\n\n```python\ndef transform(value, operation):\n    return operation(value)\n\nprint(transform(\"off\", str.upper))\n```\n\n```text\nOFF\n```",
    hints: [
      "In Python, functions are first-class objects that can be passed like any other variable.",
      "def run(function, value):\n    return function(value)",
    ],
    successStory: "Callback executed successfully. The execution engine now accepts dynamic runtime strategy delegates.",
  },
  "py-func-17": {
    title: "Batch Transformation (map)",
    description: "Given the list `nums = [1, 2, 3, 4]`, use `map()` with a lambda to produce a list where each element is squared. Print the resulting list.",
    narrative: "To apply an identical transformation across thousands of raw telemetry records, avoid manual iteration. `map()` streams the batch through a transformation pipe.",
    concept: "The map() Built-in",
    conceptExplanation: "map applies a function to each item and yields results on demand. Use list to collect them.\n\n```python\nprint(list(map(int, [\"3\", \"8\", \"12\"])))\n```\n\n```text\n[3, 8, 12]\n```",
    hints: [
      "`map(function, iterable)` applies the function to each element. Wrap with `list()` to view the output.",
      "print(list(map(lambda x: x ** 2, nums)))",
    ],
    successStory: "Batch transformation complete. All 4 values were mapped without an explicit iterative loop.",
  },
  "py-func-18": {
    title: "Packet Filtering (filter)",
    description: "Given the list `ports = [22, 80, 443, 3306, 8080]`, use `filter()` with a lambda to retain only ports greater than 100. Print the resulting list.",
    narrative: "Not all traffic packets warrant investigation. Employ `filter()` to discard baseline noise and isolate only high-priority candidate ports for penetration testing.",
    concept: "The filter() Built-in",
    conceptExplanation: "filter keeps items for which the function returns a truthy value.\n\n```python\nprint(list(filter(lambda n: n > 0, [-2, 4, 0, 7])))\n```\n\n```text\n[4, 7]\n```",
    hints: [
      "`filter(function, iterable)` retains items where the predicate evaluates to `True`.",
      "print(list(filter(lambda p: p > 100, ports)))",
    ],
    successStory: "Signal noise eliminated. Only priority port vectors proceed to the deep reconnaissance phase.",
  },
  "py-func-19": {
    title: "Decorator: Invocation Logger",
    description: "Create a decorator `log` that prints 'before' before invoking the function and 'after' afterwards. Decorate a function `task()` that prints 'running' using `@log`. Call `task()`. Expected output: before / running / after.",
    narrative: "For forensic auditing, mission-critical routines must be instrumented: logging execution entry and exit hooks. Decorators wrap target routines without modifying internal code.",
    concept: "Decorators (@)",
    conceptExplanation: "A decorator receives the defined function and replaces it with its return value, usually another function.\n\n```python\ndef logged(fn):\n    def wrapper():\n        print(\"calling\")\n        return fn()\n    return wrapper\n\n@logged\ndef ping():\n    return \"OK\"\n\nprint(ping())\n```\n\n```text\ncalling\nOK\n```",
    hints: [
      "A decorator is a function that takes a function and returns an enhanced wrapper function.",
      "def log(func):\n    def wrapper():\n        print('before')\n        func()\n        print('after')\n    return wrapper",
      "@log\ndef task():\n    print('running')\n\ntask()",
    ],
    successStory: "Instrumentation activated. Subroutine executions now leave precise telemetry traces without cluttering business logic.",
  },
  "py-func-20": {
    title: "Type Annotations (Type Hints)",
    description: "Create a function `add(a: int, b: int) -> int` that returns the sum of `a` and `b`. Print `add(7, 3)`. The code must include type hints on both parameters and the return value.",
    narrative: "Production code explicitly declares what datatypes it ingests and emits. Type hints do not enforce runtime casting, but provide essential contract transparency for static analysis tools.",
    concept: "Type Hints (PEP 484)",
    conceptExplanation: "Type hints describe inputs and output for readers and analysis tools. Python does not enforce them on a call.\n\n```python\ndef active(port: int) -> bool:\n    return port > 0\n\nprint(active(3))\n```\n\n```text\nTrue\n```",
    hints: [
      "Syntax: `def name(param: type) -> return_type:`",
      "def add(a: int, b: int) -> int:\n    return a + b",
    ],
    successStory: "Signature formally typed. Static verification checks passed, approving subroutine integration into the primary repository.",
  },
  "py-dict-01": {
    introStory: "The Vault Keeper gave us the key to Lia's record. Risk flagged. Justification blank. For a moment, I remembered someone tapping the desk and asking me to leave that field blank. The memory has no date.",
    title: "Vault Initialization",
    description: "Create a dictionary named `user` with the keys 'name' (value 'Lia') and 'level' (value 5). Print the dictionary.",
    narrative: "The Docks register has a name and an access level. Use a dictionary to store both fields in Lia’s record.",
    concept: "Dictionaries (dict)",
    conceptExplanation: "A dictionary maps each unique key to a value. Think of a sector code and the status stored under it.\n\n```python\nsector = {\"id\": \"E4\", \"status\": \"ready\"}\nprint(sector)\n```\n\n```text\n{'id': 'E4', 'status': 'ready'}\n```",
    hints: [
      "Dictionaries use curly braces `{}`. Syntax: `{'key': 'value'}`.",
      "user = {'name': 'Lia', 'level': 5}",
    ],
    successStory: "Lia’s record now has both the name and level fields.",
  },
  "py-dict-02": {
    title: "Key Lookup Access",
    description: "Given the dictionary `config`, access the value of key 'port' and print it.",
    narrative: "An encrypted configuration packet has been intercepted. Extract the designated port number so network scanning can commence.",
    concept: "Key Access",
    conceptExplanation: "Use brackets with a key to look up its value. An absent key raises KeyError.\n\n```python\nstock = {\"cable\": 3, \"fuse\": 8}\nprint(stock[\"fuse\"])\n```\n\n```text\n8\n```",
    hints: [
      "To retrieve a value, use brackets with the key name: `dictionary['key']`.",
      "print(config['port'])",
    ],
    successStory: "Target port extracted. Direct connection tunnel established.",
  },
  "py-dict-03": {
    title: "Safe Access (.get)",
    description: "Use the `.get()` method to look up the key 'token' in dictionary `auth`. If the key does not exist, return 'Not Found' and print the result.",
    narrative: "Not all network payloads contain expected header fields. Employ safe lookup patterns to prevent system exceptions when optional keys are absent.",
    concept: "The .get() Method",
    conceptExplanation: "get returns a default when the key is absent. With no second argument, the default is None.\n\n```python\nstock = {\"fuse\": 8}\nprint(stock.get(\"cable\", 0))\n```\n\n```text\n0\n```",
    hints: [
      "`dict.get('key', default_val)` queries the key; if absent, it returns the specified default value.",
      "print(auth.get('token', 'Not Found'))",
    ],
    successStory: "Crash averted. The runtime handled the missing token smoothly.",
  },
  "py-dict-04": {
    title: "Missing Profile Field",
    description: "Add the key 'role' with value 'admin' to the dictionary `profile` and print the entire dictionary.",
    narrative: "The copied record for Vicente is missing its role field. Complete the sample record before printing it.",
    concept: "Inserting and Updating Entries",
    conceptExplanation: "Assigning to a key adds an entry if it is absent or replaces the value if it exists.\n\n```python\nstock = {\"fuse\": 8}\nstock[\"fuse\"] = 7\nstock[\"cable\"] = 2\nprint(stock)\n```\n\n```text\n{'fuse': 7, 'cable': 2}\n```",
    hints: [
      "Add or update keys directly using assignment: `dictionary['new_key'] = value`.",
    ],
    successStory: "Vicente’s dictionary now includes the role key.",
  },
  "py-dict-05": {
    title: "Key Schema Extractor",
    description: "Given the dictionary `data`, use `.keys()` to extract all keys, convert them to a list, and print it.",
    narrative: "We need to map the packet schema without processing raw payload values yet. Extract the field keys for structural profiling.",
    concept: "The .keys() Method",
    conceptExplanation: "`keys()` returns a view of the keys. Convert it to a list when you need to print or index a copy.\n\n```python\nstock = {\"fuse\": 8, \"cable\": 2}\nprint(list(stock.keys()))\n```\n\n```text\n['fuse', 'cable']\n```",
    hints: [
      "Use `list(data.keys())` to convert the dictionary keys view into a regular list.",
    ],
    successStory: "Packet schema mapped. Field keys isolated for structural auditing.",
  },
  "py-dict-06": {
    title: "Key-Value Pair Scan",
    description: "Use a `for` loop together with the `.items()` method to print 'Key: [c] -> Value: [v]' for each item in the dictionary `system`.",
    narrative: "For the audit log, format each system parameter and its associated metric into standardized human-readable telemetry lines.",
    concept: "The .items() Method",
    conceptExplanation: "`items()` yields key-value pairs. A for loop can unpack each pair into two names.\n\n```python\nfor tag, status in {\"E4\": \"ready\", \"B1\": \"offline\"}.items():\n    print(tag, status)\n```\n\n```text\nE4 ready\nB1 offline\n```",
    hints: [
      "The `.items()` method yields `(key, value)` tuples.",
      "for key, value in system.items():",
    ],
    successStory: "Audit complete. All system configuration parameters cataloged with fidelity.",
  },
  "py-dict-07": {
    title: "Unique Deduplication (Sets)",
    description: "The list `ips` contains duplicate addresses. Convert it into a set (`set`) to purge duplicates and print the size of the set using `len()`.",
    narrative: "Connection logs captured redundant IP probes from duplicate sources. Filter out noise using Python sets to determine the exact count of unique endpoints.",
    concept: "Sets (set)",
    conceptExplanation: "A set stores distinct values. Use sorted when you need to display them in a predictable order.\n\n```python\ntags = set([\"RX\", \"TX\", \"RX\"])\nprint(sorted(tags))\n```\n\n```text\n['RX', 'TX']\n```",
    hints: [
      "Passing a list to `set(items)` strips duplicates instantly.",
      "unique_values = set(ips)\nprint(len(unique_values))",
    ],
    successStory: "Redundancies purged. The actual threat actor footprint is confirmed.",
  },
  "py-dict-08": {
    title: "Network Intersection",
    description: "Given sets `network_a` and `network_b`, use the intersection operator `&` to find which IPs are present in BOTH subnets. Print the result.",
    narrative: "To locate the bridge host bridging two subnet enclaves, cross-reference known routing tables and identify common node IP addresses.",
    concept: "Set Operations",
    conceptExplanation: "The intersection of two sets contains only values present in both.\n\n```python\nnorth = {\"radio\", \"gate\"}\nsouth = {\"radio\", \"lift\"}\nprint(sorted(north & south))\n```\n\n```text\n['radio']\n```",
    hints: [
      "The `&` operator (or `.intersection()` method) extracts elements shared across both sets.",
    ],
    successStory: "Bridge machine located. Network pivoting route successfully established.",
  },
  "py-dict-09": {
    title: "Value Payload Extractor",
    description: "Given the dictionary `stock`, use `.values()` to retrieve all values, convert them into a list, and print it.",
    narrative: "Server hardware capacity needs tallying: we need raw quantities, ignoring component labels. Extract the numeric values for processing.",
    concept: "The .values() Method",
    conceptExplanation: "Use `values()` to iterate over the values when you do not need the keys.\n\n```python\nstock = {\"cable\": 3, \"fuse\": 8}\nprint(sum(stock.values()))\n```\n\n```text\n11\n```",
    hints: [
      "The `.values()` method provides a dynamic view of all values in the dictionary.",
      "print(list(stock.values()))",
    ],
    successStory: "Quantities extracted. Inventory metrics ready for capacity analysis.",
  },
  "py-dict-10": {
    title: "Credential Purge (.pop)",
    description: "Use the `.pop()` method to remove the key 'password' from dictionary `credentials` and print the remaining dictionary.",
    narrative: "Prior to committing incident telemetry to persistent storage, purge confidential authentication tokens. Use `.pop()` to excise sensitive fields.",
    concept: "The .pop() Method",
    conceptExplanation: "Dictionary pop removes a key and returns its value. A second argument avoids KeyError if the key is absent.\n\n```python\nstock = {\"cable\": 3, \"fuse\": 8}\nprint(stock.pop(\"fuse\"), stock)\n```\n\n```text\n8 {'cable': 3}\n```",
    hints: [
      "`credentials.pop('password')` excises the key and returns its bound value.",
    ],
    successStory: "Confidential credentials purged. Sanitized telemetry safely written to storage.",
  },
  "py-dict-11": {
    title: "Access Verification (in)",
    description: "Check if the key 'admin' exists in dictionary `perms`. Print 'authorized' if present, otherwise print 'denied'. (The key does NOT exist in this test scenario).",
    narrative: "Before granting root execution rights, confirm that the identity token is registered in the access control list. Use `in` to prevent runtime faults on unmapped entries.",
    concept: "The in Operator",
    conceptExplanation: "For a dictionary, in checks whether the key exists. To look for a value, use `values()`.\n\n```python\nstatus = {\"east\": \"ready\"}\nprint(\"east\" in status, \"ready\" in status)\n```\n\n```text\nTrue False\n```",
    hints: [
      "The `in` operator evaluates to `True` or `False` when checking for key membership.",
      "if 'admin' in perms: print('authorized')\nelse: print('denied')",
    ],
    successStory: "Privilege escalation attempt repelled. Access control rejected unverified credentials.",
  },
  "py-dict-12": {
    title: "Configuration Merge (.update)",
    description: "Use the `.update()` method to merge the dictionary `extra` into `base`. Print the final result.",
    narrative: "Two deployment configuration profiles must be merged before pushing to server daemons. Use `.update()` to overwrite conflicts and append new parameters in a single instruction.",
    concept: "The .update() Method",
    conceptExplanation: "update mutates the dictionary, adding new keys and replacing matching ones.\n\n```python\nstock = {\"cable\": 3}\nstock.update({\"cable\": 5, \"fuse\": 2})\nprint(stock)\n```\n\n```text\n{'cable': 5, 'fuse': 2}\n```",
    hints: [
      "`base.update(extra)` modifies `base` in-place with key-value pairs from `extra`.",
    ],
    successStory: "Configurations merged. The server now runs on port 8080 with SSL enforcement enabled.",
  },
  "py-dict-13": {
    title: "Deep Navigation (Nested Dictionaries)",
    description: "Given `network` containing nested server definitions, access and print the IP address of the 'web' server (`network['web']['ip']`).",
    narrative: "Real-world infrastructure configurations are hierarchical: dictionaries nested inside dictionaries. Chain key lookups to traverse deep data paths.",
    concept: "Nested Dictionaries",
    conceptExplanation: "In a nested dictionary, each pair of brackets moves down one level of the structure.\n\n```python\nmap_data = {\"east\": {\"signal\": 7}}\nprint(map_data[\"east\"][\"signal\"])\n```\n\n```text\n7\n```",
    hints: [
      "Chain square brackets: `dict['level1']['level2']`.",
      "print(network['web']['ip'])",
    ],
    successStory: "Deep node address retrieved. The web cluster endpoint has been located within the subnet topology.",
  },
  "py-dict-14": {
    title: "Compact Constructor (Dict Comprehension)",
    description: "Given the list `nums = [1, 2, 3, 4]`, use a dict comprehension to create a dictionary where each number is the key and its square is the value. Print the result.",
    narrative: "Building hash lookups manually is inefficient. Use a dictionary comprehension to build the key-value pairs in one line.",
    concept: "Dictionary Comprehensions",
    conceptExplanation: "A dictionary comprehension computes each entry's key and value from an iterable.\n\n```python\nprint({n: n * 10 for n in [2, 4]})\n```\n\n```text\n{2: 20, 4: 40}\n```",
    hints: [
      "Dict comprehension syntax: `{n: n**2 for n in nums}`",
      "print({n: n**2 for n in nums})",
    ],
    successStory: "Hash table constructed in a single instruction. Peak efficiency, minimal code.",
  },
  "py-dict-15": {
    title: "Vault Census (len)",
    description: "Use the `len()` function to determine how many keys the dictionary `users` contains and print that count.",
    narrative: "The Vault kept a copy of the shift roster. Use len() to count its records.",
    concept: "len() on Dictionaries",
    conceptExplanation: "len counts a dictionary's keys. Replacing a value leaves the count unchanged.\n\n```python\nstock = {\"cable\": 3, \"fuse\": 8}\nstock[\"fuse\"] = 7\nprint(len(stock))\n```\n\n```text\n2\n```",
    hints: [
      "`len(dictionary)` returns the total count of key-value pairs.",
    ],
    successStory: "The shift roster has four entries.",
  },
  "py-dict-16": {
    title: "Alphabetical Key Sorting",
    description: "Given `ranking`, use `sorted()` on its keys to print a list of the keys in alphabetical order.",
    narrative: "The compliance report must present registered operatives in lexicographical order. Sort dictionary keys prior to generating audit output.",
    concept: "sorted() on Dictionaries",
    conceptExplanation: "sorted applied to a dictionary returns a sorted list of its keys.\n\n```python\nstock = {\"fuse\": 8, \"cable\": 3}\nprint(sorted(stock))\n```\n\n```text\n['cable', 'fuse']\n```",
    hints: [
      "`sorted(dictionary)` automatically sorts and returns the keys.",
      "print(sorted(ranking))",
    ],
    successStory: "Keys sorted alphabetically. Audit report aligns with protocol specifications.",
  },
  "py-dict-17": {
    title: "Peak Detection (max with key)",
    description: "Given `traffic`, use `max()` with the `key` argument to find WHICH key holds the highest value. Print that key.",
    narrative: "Which node is enduring the heaviest DDoS bombardment? Identify the record with the peak bandwidth load to target emergency mitigation.",
    concept: "max() with a Key Function",
    conceptExplanation: "The key argument to max controls how items are compared. The result is the original winning item.\n\n```python\nreadings = {\"east\": 3, \"west\": 8}\nprint(max(readings, key=readings.get))\n```\n\n```text\nwest\n```",
    hints: [
      "`max(dictionary, key=dictionary.get)` returns the key with the highest value.",
      "print(max(traffic, key=traffic.get))",
    ],
    successStory: "Priority target identified: srv2. Deploying automated load mitigations to relieve critical infrastructure.",
  },
  "py-dict-18": {
    title: "Intelligence Union (Sets)",
    description: "Given `targets_a` and `targets_b`, use the union operator `|` to create a union (all targets from both sets, deduplicated). Print the size of the resulting set.",
    narrative: "Two reconnaissance cells cataloged target vectors independently. Merge both sets into a unified registry, automatically purging overlaps.",
    concept: "Set Union (|)",
    conceptExplanation: "The union combines values from two sets. Repeated values appear once.\n\n```python\nprint(sorted({\"radio\", \"gate\"} | {\"gate\", \"lift\"}))\n```\n\n```text\n['gate', 'lift', 'radio']\n```",
    hints: [
      "The `|` operator (or `.union()` method) fuses two sets while eliminating duplicates.",
      "print(len(targets_a | targets_b))",
    ],
    successStory: "Targets consolidated: 5 unique endpoints recorded. Joint operation authorized.",
  },
  "py-dict-19": {
    title: "Tactical Difference (Sets)",
    description: "Given `all_ips` and `safe_ips`, use the `-` operator to isolate IPs that are in `all_ips` but NOT in `safe_ips`. Print the resulting set in sorted order using `sorted()` to ensure consistency.",
    narrative: "You possess raw network connection records and a vetted whitelist of verified nodes. Computing the set difference isolates untrusted rogue anomalies for immediate investigation.",
    concept: "Set Difference (-)",
    conceptExplanation: "The difference A - B contains values in A that are absent from B. The order of the sets matters.\n\n```python\nprint(sorted({\"radio\", \"gate\"} - {\"gate\", \"lift\"}))\n```\n\n```text\n['radio']\n```",
    hints: [
      "The `-` operator returns elements from the first set that do NOT exist in the second.",
      "Use `sorted()` to produce a deterministic output: `print(sorted(all_ips - safe_ips))`",
    ],
    successStory: "Rogue endpoints isolated. The 2 unlisted IP addresses have been quarantined for forensic inspection.",
  },
  "py-dict-20": {
    "title": "The Count That Freezes the Vault",
    "description": "count_accesses() returns the right count, but it gets far too slow with a full shift's log. Rewrite the function keeping its name, parameter and result, and stay within the operation budget.",
    "narrative": "The Vault counts how many times each badge went through its doors. With five records the count is instant. With a full shift, the terminal freezes for minutes, and the night audit doesn't finish before the shift change. The Crypt Guardian measured it: the function compares each record with almost every other one.",
    "concept": "Manual Counter Pattern",
    "conceptExplanation": "To count occurrences in a dictionary, default to zero and add one for each item.\n\n```python\ncounts = {}\nfor tag in [\"RX\", \"TX\", \"RX\"]:\n    counts[tag] = counts.get(tag, 0) + 1\nprint(counts)\n```\n\n```text\n{'RX': 2, 'TX': 1}\n```",
    "hints": [
      "Count how many operations the function does per record. 'badge not in seen' walks a list, and records.count() walks the whole log again. Which structure answers 'have I seen this key?' without walking anything?",
      "You can solve it with a single pass over the log: for each badge, add 1 to its value in the dictionary. The dictionary itself takes the role of the seen list.",
      "def count_accesses(records):\n    \"\"\"Counts how many times each badge appears in the Vault log.\"\"\"\n    accesses = {}\n    for badge in records:\n        accesses[badge] = accesses.get(badge, 0) + 1\n    return accesses"
    ],
    "successStory": "Shift audit done in seconds. The Vault counts accesses in real time again.",
    "brief": {
      "learningObjectives": [
        "Estimate how many operations an algorithm does as its input grows",
        "Replace list lookups with dictionary lookups",
        "Count frequencies in a single pass over the data",
        "Optimize without changing the function's result"
      ],
      "prerequisites": [
        "py-dict-03",
        "py-dict-11",
        "py-func-03"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "guardian",
          "title": "Guardian's measurement",
          "author": "Crypt Guardian",
          "text": "I measured the function with logs of different sizes, counting comparisons between badges. The result is always right; the problem is the time. Audit budget: at most 20 operations per record. Keep the name count_accesses, the parameter and the returned dictionary."
        },
        {
          "kind": "runs",
          "id": "measurements",
          "title": "Measured operations (current version)",
          "columns": [
            "Records",
            "Distinct badges",
            "Operations",
            "Budget"
          ],
          "rows": [
            {
              "cells": [
                "5",
                "3",
                "41",
                "100"
              ],
              "ok": true
            },
            {
              "cells": [
                "100",
                "25",
                "4,029",
                "2,000"
              ],
              "ok": false
            },
            {
              "cells": [
                "800",
                "200",
                "242,204",
                "16,000"
              ],
              "ok": false
            }
          ]
        }
      ],
      "checks": {
        "function-kept": {
          "label": "count_accesses still exists",
          "hint": "Keep the function's name and parameter: other Vault systems call count_accesses(records)."
        },
        "sample": {
          "label": "Sample: count of the five records",
          "hint": "The function must return a {badge: count} dictionary.",
          "review": "dict.get(key, 0)"
        },
        "empty": {
          "label": "Hidden case: empty log",
          "hint": "With no records, the result is an empty dictionary."
        },
        "single": {
          "label": "Hidden case: a single record"
        },
        "cost": {
          "label": "Cost with 800 records within budget",
          "hint": "Avoid walking lists inside the loop (in on a list, count, index). One pass with a dictionary is enough.",
          "review": "list lookup vs dictionary lookup"
        },
        "full-shift": {
          "label": "Hidden case: correct count for the full shift"
        }
      },
      "consequence": {
        "title": "Vault audit in real time",
        "message": "[VAULT] Shift audited: 800 records counted in 1 pass"
      },
      "debrief": "The original version was correct and slow. For each record, 'badge not in seen' walked the list of badges already seen, and records.count(badge) walked the whole log for each new badge. With n records and d distinct badges, that's about n × d comparisons: with 800 records and 200 badges, over 200 thousand. The dictionary version goes over the data once. Each accesses.get(badge, 0) uses the badge's hash and goes straight to the right slot, so the total stays proportional to n. In the notation the field uses, that's going from O(n × d), almost O(n²), to O(n). In production code, collections.Counter(records) does exactly this and states the intent in one line. Two lessons apply to any optimization: measure first (the Guardian showed where the cost grew) and keep the result (the same tests passed before and after). Micro-optimizations, like renaming variables or merging lines, don't change the order of magnitude and are rarely worth the readability cost."
    }
  },
};
