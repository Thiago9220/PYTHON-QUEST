import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_2B: Record<string, LocalizedChallengeFields> = {
  "py-oop-01": {
    introStory: "The Systems Architect maintains the assembly line. He found a new order in the patrol class. Each instance must shut its gate before asking for confirmation. He cleared a workbench so we can test the behavior.",
    "title": "The Class Blueprint",
    "description": "Create an empty class named 'Bot'. Then, create an instance of this class named 'my_bot' and print the type (type) of 'my_bot'.",
    "narrative": "Before assembling an army of automatons, we need the blueprint. Define the foundational structure of Bot so we can instantiate it in memory.",
    "concept": "Classes and Instances",
    "conceptExplanation": "A class defines a type's behavior. Call it to create an instance that can hold its own data.\n\n```python\nclass Radio:\n    pass\n\nunit = Radio()\nprint(type(unit).__name__)\n```\n\n```text\nRadio\n```",
    "hints": [
      "Use the syntax 'class Bot:' and put 'pass' inside it so it does not raise an error.",
      "To instantiate it, do: my_bot = Bot()"
    ],
    "successStory": "Blueprint defined. The matrix has begun generating the first instances."
  },
  "py-oop-02": {
    "title": "The Soul of the Object (__init__)",
    "description": "In class Bot, add the __init__ method that receives 'name' and stores it in 'self.name'. Create bot 'Alpha' and print its '.name' attribute.",
    "narrative": "An unconfigured Bot is useless. Equip it with a constructor method so that, the moment it is initialized, it writes its own name into internal memory.",
    "concept": "Constructor and Properties",
    "conceptExplanation": "Python calls __init__ when it creates an instance. Assigning to self stores data on that object.\n\n```python\nclass Radio:\n    def __init__(self, channel):\n        self.channel = channel\n\nprint(Radio(3).channel)\n```\n\n```text\n3\n```",
    "hints": [
      "def __init__(self, name):\n    self.name = name",
      "my_bot = Bot('Alpha')\nprint(my_bot.name)"
    ],
    "successStory": "Identity online. Bot Alpha is now self-aware."
  },
  "py-oop-03": {
    "title": "Autonomous Action (Methods)",
    "description": "In class Bot, add a method named 'attack' (which takes self) and prints '[name] is attacking!'. Create bot 'Zeta' and call the attack() method.",
    "narrative": "Now that the Bot has an identity, teach it to act. Add a method so it can execute attack subroutines using its own identity.",
    "concept": "Class Methods",
    "conceptExplanation": "When you call a method on an instance, Python passes that object as self.\n\n```python\nclass Radio:\n    channel = 3\n\n    def tune(self):\n        return f\"CH {self.channel}\"\n\nprint(Radio().tune())\n```\n\n```text\nCH 3\n```",
    "hints": [
      "def attack(self):\n    print(f'{self.name} is attacking!')",
      "Instantiate: b = Bot('Zeta'). Then call: b.attack()"
    ],
    "successStory": "Offensive protocol engaged. The object autonomously executed the combat subroutine."
  },
  "py-oop-04": {
    "title": "State Mutation",
    "description": "Add the attribute 'energy = 100' in __init__. In the 'take_damage' method, decrease energy by 20. Create a Bot, make it take damage, and print its final energy.",
    "narrative": "Combat drains resources. Objects must maintain and modify their internal states in isolation, without relying on global variables.",
    "concept": "State",
    "conceptExplanation": "State is the data an object keeps between calls. A method can change it.\n\n```python\nclass Gate:\n    def __init__(self):\n        self.open = False\n\n    def unlock(self):\n        self.open = True\n\ngate = Gate()\ngate.unlock()\nprint(gate.open)\n```\n\n```text\nTrue\n```",
    "hints": [
      "Inside take_damage, do: self.energy -= 20"
    ],
    "successStory": "Combat simulation concluded. The bot logged the damage while preserving persistent state."
  },
  "py-oop-05": {
    "title": "Code Evolution (Inheritance)",
    "description": "Create a class 'SniperBot' that INHERITS from 'Bot'. Without rewriting __init__ or energy, instantiate a SniperBot, make it take damage, and print its energy.",
    "narrative": "Avoid rewriting core routines by using Inheritance. The Sniper inherits all baseline resilience and attributes from the standard Bot, ready to serve as a specialized combat unit.",
    "concept": "Inheritance",
    "conceptExplanation": "A subclass inherits attributes and methods from its base class and can add behavior of its own.\n\n```python\nclass Vehicle:\n    def start(self):\n        return \"ready\"\n\nclass Lift(Vehicle):\n    pass\n\nprint(Lift().start())\n```\n\n```text\nready\n```",
    "hints": [
      "class SniperBot(Bot):\n    pass"
    ],
    "successStory": "New unit deployed! The class inherited the baseline architecture without redundant code."
  },
  "py-oop-06": {
    "title": "The Floodgate Tests",
    "description": "Write test functions (names starting with test_) that check the rules of the Floodgate class with assert. The suite must pass on the correct floodgate and fail on each faulty version the Fortress will install on purpose.",
    "narrative": "The Fortress is about to swap the floodgate firmware and wants a safety net first. The Systems Architect prepared versions with known bugs: if your tests can't tell the difference, the same bug could reach the real floodgates without anyone noticing.",
    "concept": "Unit Tests with assert",
    "conceptExplanation": "Use assert to express an expected result in a test. A false expression raises AssertionError.\n\n```python\ndef remaining(capacity, used):\n    return capacity - used\n\nassert remaining(10, 4) == 6\nprint(\"test passed\")\n```\n\n```text\ntest passed\n```",
    "hints": [
      "A good test checks a single rule, with the smallest possible example. Write at least one test per rule in the spec, and think about what each faulty version would do differently.",
      "The most common bugs live at the boundaries and in the state. Test the level exactly equal to the minimum, one level below, a locked floodgate with a high level, and two different floodgates where only one was locked.",
      "def test_level_equal_to_minimum_opens():\n    assert Floodgate('C-1', 3).can_open(3)\n\ndef test_lock_does_not_affect_other_floodgate():\n    a = Floodgate('A', 1)\n    b = Floodgate('B', 1)\n    a.lock('maintenance')\n    assert not a.can_open(9)\n    assert b.can_open(9)"
    ],
    "successStory": "Every faulty version was caught by your suite. The new firmware only goes in if it passes your tests.",
    "brief": {
      "learningObjectives": [
        "Write unit tests with assert, one behavior per test",
        "Turn business rules into test cases",
        "Cover boundary values, invalid cases and state across instances",
        "Assess a suite's quality with injected bugs"
      ],
      "prerequisites": [
        "py-oop-02",
        "py-oop-04"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "spec",
          "title": "Floodgate spec",
          "author": "Systems Architect",
          "text": "R1. A level equal to or above the minimum opens the floodgate.\nR2. A level below the minimum doesn't open it.\nR3. A floodgate with any lock doesn't open, not even for a high level.\nR4. Locking one floodgate doesn't affect any other.\nYour suite will run against the correct version and against four faulty versions."
        },
        {
          "kind": "source",
          "id": "class",
          "title": "Class under test"
        }
      ],
      "checks": {
        "suite-has-tests": {
          "label": "The suite has test_ functions",
          "hint": "Tests are found by name: start each function with test_."
        },
        "suite-passes-reference": {
          "label": "Every test passes on the correct floodgate",
          "hint": "A test that fails on the correct version is testing the wrong rule. Check the named test against the spec.",
          "review": "assert and business rules"
        },
        "mutant-boundary": {
          "label": "Catches: level equal to the minimum is refused",
          "hint": "This version uses > instead of >=. Which level reveals the difference? (R1)",
          "review": "boundary values"
        },
        "mutant-ignores-level": {
          "label": "Catches: any level opens",
          "hint": "This version ignores the level. Test someone below the minimum. (R2)",
          "review": "invalid cases"
        },
        "mutant-ignores-lock": {
          "label": "Catches: lock ignored",
          "hint": "This version opens even when locked. Lock a floodgate and check it with a high level. (R3)",
          "review": "object state"
        },
        "mutant-shared-state": {
          "label": "Catches: floodgates share locks",
          "hint": "In this version, every floodgate uses the same list. Create two, lock only one and check the other. (R4)",
          "review": "instance attributes"
        }
      },
      "consequence": {
        "title": "Firmware under watch",
        "message": "[FORTRESS] Floodgate suite approved · 4 of 4 bugs caught before installation"
      },
      "debrief": "Tests don't prove code is right: they show it behaves like the spec in the chosen cases. That's why choosing the cases is the main job. The four bugs stand for very common mistakes: swapping >= for > (boundary), forgetting a condition (level ignored), forgetting state (lock ignored) and sharing a mutable object across instances (one list for every floodgate). Each test in the solution has a descriptive name, sets up its own scenario and checks one rule. When a test fails, its name already says which rule broke. Creating new floodgates inside each test keeps tests from depending on each other. Injecting bugs to measure a suite is called mutation testing. In real projects, these same test_ functions run with the pytest command on every code change, as regression tests: a bug that has shown up once never comes back unnoticed."
    }
  },
  "py-oop-07": {
    "title": "Class Attribute (Shared)",
    "description": "Create class 'Soldier' with a CLASS attribute 'faction = \"Resistance\"' (defined outside of __init__). Instantiate a soldier and print 'Soldier.faction'.",
    "narrative": "Every operative in this division pledges loyalty to the same faction. Define this value once, shared uniformly across all instances.",
    "concept": "Class Attributes vs Instance Attributes",
    "conceptExplanation": "Instances can read attributes from their class. Assigning that name on an instance gives it its own value.\n\n```python\nclass Radio:\n    channel = 1\n\nbackup = Radio()\nbackup.channel = 7\nprint(Radio.channel, backup.channel)\n```\n\n```text\n1 7\n```",
    "hints": [
      "class Soldier:\n    faction = 'Resistance'",
      "print(Soldier.faction): direct access via the class."
    ],
    "successStory": "Allegiance configured. The entire division reports to the same faction without data duplication."
  },
  "py-oop-08": {
    "title": "String Representation (__str__)",
    "description": "Create class 'Agent' with __init__(name) and the special method __str__ that returns f'Agent:{self.name}'. Instantiate 'Smith' and simply run print(a).",
    "narrative": "When system routines log an object, they need a clear textual description. Implement the self-description method for crisp log output.",
    "concept": "The __str__ Method",
    "conceptExplanation": "The __str__ method returns the string that print uses to represent an object.\n\n```python\nclass Gate:\n    def __str__(self):\n        return \"Gate A\"\n\nprint(Gate())\n```\n\n```text\nGate A\n```",
    "hints": [
      "__str__ must RETURN a string, not call print.",
      "def __str__(self):\n    return f'Agent:{self.name}'"
    ],
    "successStory": "Self-description enabled. System logs now display readable identities instead of raw pointer addresses."
  },
  "py-oop-09": {
    "title": "Method with Parameters",
    "description": "Create 'Account' with initial balance 0. Add method 'deposit(value)' that adds value to balance. Instantiate it, deposit 250, then 150, and print the final balance.",
    "narrative": "A credit vault requires dynamic inputs. Instance methods accept parameters just like regular functions, following the mandatory self argument.",
    "concept": "Methods with Arguments",
    "conceptExplanation": "A method can take arguments beyond self. The caller supplies only those arguments.\n\n```python\nclass Radio:\n    def tune(self, channel):\n        self.channel = channel\n\nradio = Radio()\nradio.tune(7)\nprint(radio.channel)\n```\n\n```text\n7\n```",
    "hints": [
      "def deposit(self, value):\n    self.balance += value"
    ],
    "successStory": "Transactions logged. The vault processed sequential deposits with zero loss of state."
  },
  "py-oop-10": {
    "title": "Encapsulation (_ Convention)",
    "description": "Create 'Vault' with an __init__ setting 'self._password = \"1234\"' (an underscore indicates private). Add method 'verify(attempt)' that returns True if equal, False otherwise. Test with 'verify(\"1234\")' and print the result.",
    "narrative": "Sensitive attributes should be marked private by convention. A leading underscore is the universal Python cue: 'INTERNAL USE ONLY, interact through public interfaces'.",
    "concept": "Encapsulation",
    "conceptExplanation": "Methods let you validate state changes. The leading underscore in _balance marks it as internal by convention.\n\n```python\nclass Battery:\n    def __init__(self):\n        self._charge = 0\n\n    def add(self, amount):\n        if amount > 0:\n            self._charge += amount\n```",
    "hints": [
      "Python has no hard 'private' keyword: we use the `_` prefix by standard convention.",
      "def verify(self, attempt):\n    return attempt == self._password"
    ],
    "successStory": "Vault sealed. The passcode is accessible only through verified authorization channels."
  },
  "py-oop-11": {
    "title": "Property (Magic Getter)",
    "description": "Create 'Reactor' with __init__ taking 'temp_celsius'. Add a @property named 'fahrenheit' that returns 'self.temp_celsius * 9/5 + 32'. Instantiate with 100 and print 'reactor.fahrenheit' (without parentheses!).",
    "narrative": "Exposing a derived metric as a standard attribute, while encapsulating computation logic, is the hallmark of a clean interface.",
    "concept": "@property",
    "conceptExplanation": "A property computes a value with a method and lets you read it using attribute syntax.\n\n```python\nclass Tank:\n    capacity = 12\n    used = 5\n\n    @property\n    def free(self):\n        return self.capacity - self.used\n\nprint(Tank().free)\n```\n\n```text\n7\n```",
    "hints": [
      "@property turns a method into a computed attribute — accessed without ().",
      "@property\ndef fahrenheit(self):\n    return self.temp_celsius * 9/5 + 32"
    ],
    "successStory": "Thermal conversion encapsulated. The interface remains clean without leaking raw computational routines."
  },
  "py-oop-12": {
    "title": "Method Overriding",
    "description": "Given class 'Vehicle' with method 'move' that prints 'driving', create 'Airplane(Vehicle)' that OVERRIDES 'move' to print 'flying'. Instantiate an Airplane and call .move().",
    "narrative": "Not all fortress units navigate identically. Subclasses must be able to override inherited behaviors when specialized operations require it.",
    "concept": "Method Overriding",
    "conceptExplanation": "A subclass overrides a method by defining it with the same name. The call uses the subclass version.\n\n```python\nclass Radio:\n    def status(self):\n        return \"ready\"\n\nclass BackupRadio(Radio):\n    def status(self):\n        return \"standby\"\n\nprint(BackupRadio().status())\n```\n\n```text\nstandby\n```",
    "hints": [
      "Simply declare a method with the same name in the child class: Python prioritizes the most specific definition.",
      "class Airplane(Vehicle):\n    def move(self):\n        print('flying')"
    ],
    "successStory": "Specialized subclass registered. The aerial unit now navigates using its own flight protocol."
  },
  "py-oop-13": {
    "title": "Parent Class Delegation (super)",
    "description": "Given 'Person' with __init__(name), create 'Employee(Person)' with __init__(name, salary). Use super().__init__(name) to delegate constructor initialization. Instantiate 'Employee(\"Ana\", 5000)' and print name and salary, one per line.",
    "narrative": "Subclasses do not need to reinvent base logic: delegate initialization to the parent class and append only specialized attributes.",
    "concept": "super()",
    "conceptExplanation": "super looks for a method in the next class in the inheritance order. Use it to reuse base-class initialization.\n\n```python\nclass Device:\n    def __init__(self, name):\n        self.name = name\n\nclass Radio(Device):\n    def __init__(self, name, channel):\n        super().__init__(name)\n        self.channel = channel\n\nprint(Radio(\"RX\", 3).name)\n```\n\n```text\nRX\n```",
    "hints": [
      "Inside the child's __init__, call: super().__init__(name)",
      "class Employee(Person):\n    def __init__(self, name, salary):\n        super().__init__(name)\n        self.salary = salary"
    ],
    "successStory": "Initialization chain integrated. The subclass fulfilled the contracts established by its ancestor class."
  },
  "py-oop-14": {
    "title": "Tactical Polymorphism",
    "description": "Create 'Cat' and 'Dog', each with method 'speak' returning 'meow' and 'woof', respectively. In a list 'animals = [Cat(), Dog()]', iterate and print the sound of each.",
    "narrative": "The Operator does not need to know the concrete type of each unit: invoke the unified interface method and each reacts according to its nature. That is the core of polymorphism.",
    "concept": "Polymorphism",
    "conceptExplanation": "Different objects can respond to the same call. The caller only needs the behavior it uses.\n\n```python\ndef uppercase_all(items):\n    return [item.upper() for item in items]\n\nprint(uppercase_all([\"rx\", b\"tx\"]))\n```\n\n```text\n['RX', b'TX']\n```",
    "hints": [
      "No inheritance required here: both classes simply need a method with the exact same name.",
      "for a in animals:\n    print(a.speak())"
    ],
    "successStory": "Unified interface response. Distinct types executed unique behaviors across a single dispatch loop."
  },
  "py-oop-15": {
    "title": "Type Verification (isinstance)",
    "description": "Given 'obj = \"Text\"', use isinstance(obj, str) and print True/False. Then, use isinstance(obj, int) and print the result.",
    "narrative": "Before executing specialized subroutines, verify the concrete type of the incoming payload. `isinstance` is superior to `type()` because it accounts for inheritance hierarchies.",
    "concept": "isinstance()",
    "conceptExplanation": "isinstance accepts instances of the given class and its subclasses.\n\n```python\nclass Device:\n    pass\n\nclass Radio(Device):\n    pass\n\nprint(isinstance(Radio(), Device))\n```\n\n```text\nTrue\n```",
    "hints": [
      "isinstance(val, type) returns True if the value matches the type or inherits from it.",
      "print(isinstance(obj, str))\nprint(isinstance(obj, int))"
    ],
    "successStory": "Type verification successful. The system intercepts incompatible payloads prior to execution."
  },
  "py-oop-16": {
    "title": "Class Method (@classmethod)",
    "description": "Create 'Counter' with class attribute 'total = 0'. Add a @classmethod 'increment(cls)' that executes 'cls.total += 1'. Call Counter.increment() three times and print Counter.total.",
    "narrative": "Certain operations affect the class as a whole rather than a single instance. Employ `@classmethod` for administrative and factory operations.",
    "concept": "@classmethod",
    "conceptExplanation": "A @classmethod receives the class as cls. That lets it construct instances even when inherited.\n\n```python\nclass Radio:\n    def __init__(self, channel):\n        self.channel = channel\n\n    @classmethod\n    def from_text(cls, value):\n        return cls(int(value))\n\nprint(Radio.from_text(\"7\").channel)\n```\n\n```text\n7\n```",
    "hints": [
      "@classmethod\ndef increment(cls):\n    cls.total += 1",
      "Invoke directly on the class: Counter.increment()"
    ],
    "successStory": "Centralized counter active. Administrative routines operate at the class level rather than per instance."
  },
  "py-oop-17": {
    "title": "Static Method (@staticmethod)",
    "description": "Create 'Calculator' with a @staticmethod 'add(a, b)' that returns a + b (no self, no cls). Call Calculator.add(15, 27) and print the result.",
    "narrative": "Certain utility routines do not require object state or class context: they simply belong inside the class namespace. Use `@staticmethod` for self-contained helper functions.",
    "concept": "@staticmethod",
    "conceptExplanation": "A @staticmethod lives in the class namespace and receives only the explicit arguments.\n\n```python\nclass Radio:\n    @staticmethod\n    def valid_channel(channel):\n        return 1 <= channel <= 16\n\nprint(Radio.valid_channel(3))\n```\n\n```text\nTrue\n```",
    "hints": [
      "@staticmethod\ndef add(a, b):\n    return a + b",
      "Call: Calculator.add(15, 27), without instantiating."
    ],
    "successStory": "Utility registered. The procedure lives in the class namespace with zero instance overhead."
  },
  "py-oop-18": {
    "title": "Multiple Inheritance",
    "description": "Create 'Flyer' with method 'fly' (prints 'flies'). Create 'Swimmer' with method 'swim' (prints 'swims'). Create 'Duck(Flyer, Swimmer)' inheriting from both. Instantiate a Duck and call .fly() and .swim().",
    "narrative": "Certain units require capabilities synthesized from multiple lineages. Python allows inheriting from multiple parent classes simultaneously, when designed judiciously.",
    "concept": "Multiple Inheritance",
    "conceptExplanation": "With multiple inheritance, a class gets behavior from more than one base. Python uses a defined order to look up attributes.\n\n```python\nclass Receiver:\n    can_receive = True\n\nclass Transmitter:\n    can_transmit = True\n\nclass Radio(Receiver, Transmitter):\n    pass\n\nprint(Radio.can_receive, Radio.can_transmit)\n```\n\n```text\nTrue True\n```",
    "hints": [
      "Syntax: class Duck(Flyer, Swimmer):",
      "You can simply put 'pass' in Duck's body: it inherits all routines automatically."
    ],
    "successStory": "Lineages synthesized. The unit absorbed capabilities from both ancestor classes without conflict."
  },
  "py-oop-19": {
    "title": "Composition (Object Inside Object)",
    "description": "Create 'Engine' with __init__(power). Create 'Car' with __init__(name) that STORES an Engine(200) in self.engine. Instantiate 'Car(\"Mustang\")' and print 'c.engine.power'.",
    "narrative": "Rather than inheriting behavior, systems often COMPOSE other objects. Composition frequently offers greater flexibility and looser coupling than inheritance hierarchies.",
    "concept": "Composition",
    "conceptExplanation": "With composition, an object holds another object and delegates part of its work.\n\n```python\nclass Motor:\n    def start(self):\n        return \"running\"\n\nclass Lift:\n    def __init__(self, motor):\n        self.motor = motor\n\n    def move(self):\n        return self.motor.start()\n\nprint(Lift(Motor()).move())\n```\n\n```text\nrunning\n```",
    "hints": [
      "Composition = HAS-A relationship. Inheritance = IS-A relationship. Here Car HAS A engine, rather than IS A engine.",
      "class Car:\n    def __init__(self, name):\n        self.name = name\n        self.engine = Engine(200)"
    ],
    "successStory": "Subsystem linked. The vehicle delegated mechanical power to its engine without hardcoding inheritance."
  },
  "py-oop-20": {
    "title": "Custom Equality (__eq__)",
    "description": "Create 'Key' with __init__(secret_code). Implement __eq__(self, other) returning True if self.secret_code == other.secret_code. Create c1=Key('AB') and c2=Key('AB'), and print 'c1 == c2'.",
    "narrative": "By default, two distinct objects evaluate as equal only if they occupy the EXACT same memory address. To compare them by internal data, customize their equality logic.",
    "concept": "The __eq__ Method",
    "conceptExplanation": "__eq__ defines what == means between instances. Return NotImplemented for an unsupported type.\n\n```python\nclass Tag:\n    def __init__(self, code):\n        self.code = code\n\n    def __eq__(self, other):\n        if not isinstance(other, Tag):\n            return NotImplemented\n        return self.code == other.code\n\nprint(Tag(\"RX\") == Tag(\"RX\"))\n```\n\n```text\nTrue\n```",
    "hints": [
      "def __eq__(self, other):\n    return self.secret_code == other.secret_code",
      "Without __eq__, c1 == c2 evaluates to False even with matching codes because it compares memory IDs."
    ],
    "successStory": "Equivalence criterion activated. The system now validates content equivalence rather than raw memory addresses."
  },
  "py-exc-01": {
    introStory: "The Resilience Master kept an exception that was slated for deletion. I recognized the voice on the recording: ‘if nobody can challenge the decision…’. The rest was cut. The original copy is behind Kernel Panic.",
    "title": "Fault Containment (Try/Except)",
    "description": "Attempt to divide 10 by 0 inside a try/except block. In the except block, print 'Error Detected'.",
    "narrative": "Division by zero triggers a fatal Kernel panic. Deploy the Try/Except shield to intercept the arithmetic blast and keep system services running.",
    "concept": "Exception Handling",
    "conceptExplanation": "Put the operation that might fail in try. An except block runs when the exception it handles is raised.\n\n```python\ntry:\n    port = int(\"offline\")\nexcept ValueError:\n    print(\"invalid port\")\n```\n\n```text\ninvalid port\n```",
    "hints": [
      "The basic structure is:\ntry:\n    print(10 / 0)\nexcept:\n    print('Error Detected')"
    ],
    "successStory": "Panic averted. The Kernel maintained runtime stability despite the arithmetic breach."
  },
  "py-exc-02": {
    "title": "Specific Exception Handling",
    "description": "The variable 'value' holds the string 'Text'. Try converting it to int() inside a try block. Use 'except ValueError:' and print 'Invalid Data'.",
    "narrative": "Always catch the exact anomaly you anticipate. The data parser is digesting corrupted streams: intercept value casting failures with ValueError.",
    "concept": "Specific Exceptions",
    "conceptExplanation": "Catching a specific type lets you handle the expected failure and surface other errors.\n\n```python\ntry:\n    reading = float(\"no reading\")\nexcept ValueError:\n    reading = None\nprint(reading)\n```\n\n```text\nNone\n```",
    "hints": [
      "except ValueError: intercepts only invalid conversion errors, allowing unexpected exceptions to surface for system auditing."
    ],
    "successStory": "Robust data sanitization. The system filtered out malformed inputs without interrupting core execution."
  },
  "py-exc-03": {
    "title": "The False Alarm",
    "description": "Inside a try block, use raise Exception('Intruder') to trigger an error on purpose. Catch it with except Exception as e and print the message (e).",
    "narrative": "To throw trackers off your trail, trigger a false alarm in the system, but catch it before it takes down your own script.",
    "concept": "Raising Exceptions (raise)",
    "conceptExplanation": "Use raise to stop an operation and say why it failed.\n\n```python\ndef set_channel(number):\n    if number < 1:\n        raise ValueError(\"channel must be positive\")\n    return number\n```",
    "hints": [
      "raise Exception('Intruder') throws the error immediately. It must be inside the try block.",
      "except Exception as e: stores the error in e. print(e) shows just the message.",
      "try:\n    raise Exception('Intruder')\nexcept Exception as e:\n    print(e)"
    ],
    "successStory": "False alarm dispatched successfully. The incident response squad is hunting ghosts."
  },
  "py-exc-04": {
    "title": "Importing math",
    "description": "Import the 'math' module. Use the 'math.sqrt()' function to compute the square root of 144 and print the result converted to an integer (int).",
    "narrative": "The log gives the area of a square panel. Calculate its side length to check how it fits.",
    "concept": "Modules (Imports)",
    "conceptExplanation": "import loads a module. Use the module's name to qualify its functions or constants.\n\n```python\nimport math\nprint(math.sqrt(81))\n```\n\n```text\n9.0\n```",
    "hints": [
      "import math\nprint(int(math.sqrt(144)))"
    ],
    "successStory": "The square root of 144 is 12. The terminal displayed the result as an integer."
  },
  "py-exc-05": {
    "title": "Random Cryptography",
    "description": "Import the 'randint' function from the 'random' module. Generate and print a random integer between 1 and 10. (The test validates correct code execution rather than a fixed output).",
    "narrative": "We need an unpredictable seed number to forge a clean digital signature. A selective import ensures a lightweight, efficient payload.",
    "concept": "Selective Imports",
    "conceptExplanation": "With from ... import, you bring a specific name into the current scope and can use it directly.\n\n```python\nfrom math import ceil\nprint(ceil(4.2))\n```\n\n```text\n5\n```",
    "hints": [
      "The selective import syntax is: from random import randint",
      "from random import randint\nprint(randint(1, 10))"
    ],
    "successStory": "Entropy injected. Your telemetry trail is now completely unpredictable."
  },
  "py-exc-06": {
    "title": "Capturing Error Messages (as)",
    "description": "Inside a try block, attempt to access 'items[10]' where items is [1, 2, 3]. In 'except IndexError as e:', print the error message converted to a string: str(e).",
    "narrative": "Catching an anomaly is only half the battle. The Operator must READ the diagnostic message to determine the root cause of failure.",
    "concept": "except ... as",
    "conceptExplanation": "The as clause names the exception object. You can read its message inside except.\n\n```python\ntry:\n    raise ValueError(\"empty reading\")\nexcept ValueError as error:\n    print(str(error))\n```\n\n```text\nempty reading\n```",
    "hints": [
      "The syntax is: except ErrorType as variable:",
      "try:\n    items[10]\nexcept IndexError as e:\n    print(str(e))"
    ],
    "successStory": "Diagnostic payload captured. Telemetry details routed to the security audit console."
  },
  "py-exc-07": {
    "title": "The Finally Block (Cleanup)",
    "description": "Use try/except/finally. In the try block, trigger ZeroDivisionError with 1/0. In except, print 'error'. In finally, print 'cleanup'. Expected output: error / cleanup.",
    "narrative": "Certain operations must close sockets, release file handles, or decommission drones: regardless of whether a failure occurred. The 'finally' clause guarantees execution.",
    "concept": "The finally Clause",
    "conceptExplanation": "finally runs when try exits, even on error. It is a place to release a resource you opened.\n\n```python\ntry:\n    print(\"reading\")\nfinally:\n    print(\"closing\")\n```\n\n```text\nreading\nclosing\n```",
    "hints": [
      "finally runs ALWAYS: whether an error occurred or not. Ideal for teardown routines.",
      "try:\n    1/0\nexcept:\n    print('error')\nfinally:\n    print('cleanup')"
    ],
    "successStory": "Shutdown sequence complete. Allocated resources were safely released despite the crash."
  },
  "py-exc-08": {
    "title": "The Happy Path (else)",
    "description": "Use try/except/else. In try, execute 'value = int(\"42\")' (without error). In except ValueError, print 'failed'. In else, print the converted value. Expected output: 42.",
    "narrative": "The else block executes only if the try block SUCCEEDS. It isolates downstream logic from the risky block, ensuring crystal-clear code architecture.",
    "concept": "The else Clause in try",
    "conceptExplanation": "The else of a try statement runs when the try block finishes without raising an exception.\n\n```python\ntry:\n    count = int(\"4\")\nexcept ValueError:\n    print(\"invalid count\")\nelse:\n    print(count)\n```\n\n```text\n4\n```",
    "hints": [
      "The else block runs only if NO exception occurred in try. It precedes finally.",
      "try:\n    value = int('42')\nexcept ValueError:\n    print('failed')\nelse:\n    print(value)"
    ],
    "successStory": "Conversion successful. Post-validation logic executed smoothly along the verified path."
  },
  "py-exc-09": {
    "title": "Multiple Error Vectors",
    "description": "Inside try, call int(\"abc\"). Set up TWO separate except blocks: 'except ValueError:' prints 'value' and 'except KeyError:' prints 'key'. Expected output: value.",
    "narrative": "Different threat vectors require distinct countermeasures. Configure multiple handlers to respond appropriately to each specific error type.",
    "concept": "Multiple except Blocks",
    "conceptExplanation": "With multiple except blocks, Python runs the first one that matches the exception type.\n\n```python\ntry:\n    value = int({\"east\": \"4\"}[\"west\"])\nexcept KeyError:\n    print(\"missing sensor\")\nexcept ValueError:\n    print(\"invalid reading\")\n```\n\n```text\nmissing sensor\n```",
    "hints": [
      "You can chain multiple except clauses. Python executes the first matching block.",
      "try:\n    int('abc')\nexcept ValueError:\n    print('value')\nexcept KeyError:\n    print('key')"
    ],
    "successStory": "Fault routing active. Each failure category now routes to its dedicated handler."
  },
  "py-exc-10": {
    "title": "Grouped Catch (Tuple)",
    "description": "Inside try, call int(\"abc\"). In a SINGLE except block, catch both ValueError and TypeError using a tuple. Print 'data_error'.",
    "narrative": "When multiple failure scenarios demand identical mitigation, group them into a single handler using a tuple.",
    "concept": "Exception Tuples",
    "conceptExplanation": "Pass a tuple of types to except when different failures need the same handling.\n\n```python\ntry:\n    amount = int(None)\nexcept (TypeError, ValueError):\n    print(\"invalid amount\")\n```\n\n```text\ninvalid amount\n```",
    "hints": [
      "Use parentheses: except (ValueError, TypeError):",
      "try:\n    int('abc')\nexcept (ValueError, TypeError):\n    print('data_error')"
    ],
    "successStory": "Unified handler deployed. Divergent failure vectors converge into a single countermeasure protocol."
  },
  "py-exc-11": {
    "title": "Missing Key (KeyError)",
    "description": "Given 'config = {\"host\": \"local\"}', attempt to access config['port'] inside try. Catch with 'except KeyError:' and print 'missing_key'.",
    "narrative": "Malformed configuration packets may omit critical parameters. Intercept KeyError specifically to handle missing configuration fields.",
    "concept": "KeyError",
    "conceptExplanation": "Looking up an absent key with brackets raises KeyError. Use get when absence is expected and there is a default.\n\n```python\ntry:\n    print({\"east\": 3}[\"west\"])\nexcept KeyError:\n    print(\"unknown sector\")\n```\n\n```text\nunknown sector\n```",
    "hints": [
      "Querying a missing key via brackets automatically triggers KeyError.",
      "try:\n    config['port']\nexcept KeyError:\n    print('missing_key')"
    ],
    "successStory": "Incomplete configuration detected. The system shifted into safe operating mode."
  },
  "py-exc-12": {
    "title": "Index Out of Bounds (IndexError)",
    "description": "Given 'items = [10, 20]', attempt to access items[5]. Catch with 'except IndexError:' and print 'out_of_bounds'.",
    "narrative": "Short arrays paired with high index queries cause memory boundary violations. Anticipate this failure vector when parsing unverified external feeds.",
    "concept": "IndexError",
    "conceptExplanation": "An index outside a list's bounds raises IndexError. The first position is 0.\n\n```python\ntry:\n    print([\"RX\", \"TX\"][2])\nexcept IndexError:\n    print(\"position unavailable\")\n```\n\n```text\nposition unavailable\n```",
    "hints": [
      "Accessing an index >= len(items) triggers IndexError.",
      "try:\n    items[5]\nexcept IndexError:\n    print('out_of_bounds')"
    ],
    "successStory": "Out-of-bounds buffer read blocked. Potential buffer overflow neutralized."
  },
  "py-exc-13": {
    "title": "Type Mismatch (TypeError)",
    "description": "Inside try, attempt 'len(5)' (len does not accept int). Catch with 'except TypeError:' and print 'invalid_type'.",
    "narrative": "Incompatible types in operational pipelines cause immediate runtime termination. Trap them before failures cascade.",
    "concept": "TypeError",
    "conceptExplanation": "A TypeError means the operation got an incompatible type, such as trying to add an integer to a string.\n\n```python\ntry:\n    print(3 + \"4\")\nexcept TypeError:\n    print(\"number expected\")\n```\n\n```text\nnumber expected\n```",
    "hints": [
      "len() accepts sequences and collections: passing an int triggers TypeError.",
      "try:\n    len(5)\nexcept TypeError:\n    print('invalid_type')"
    ],
    "successStory": "Type mismatch isolated. The pipeline continues without propagating faults to downstream modules."
  },
  "py-exc-14": {
    "title": "Invalid Arithmetic Division",
    "description": "Inside try, execute 100/0. Catch with 'except ZeroDivisionError:' and print 'div_zero'. Immediately after the try block, print 'continued': to prove the script kept running.",
    "narrative": "Demonstrate that the runtime survives arithmetic collapse and continues processing subsequent instructions.",
    "concept": "ZeroDivisionError",
    "conceptExplanation": "Dividing by zero with /, //, or % raises ZeroDivisionError for Python's regular numeric types.\n\n```python\ntry:\n    print(12 / 0)\nexcept ZeroDivisionError:\n    print(\"rate unavailable\")\n```\n\n```text\nrate unavailable\n```",
    "hints": [
      "try:\n    100/0\nexcept ZeroDivisionError:\n    print('div_zero')\nprint('continued')"
    ],
    "successStory": "Arithmetic core preserved. The system resumed pipeline execution after neutralizing the division error."
  },
  "py-exc-15": {
    "title": "Custom Exception",
    "description": "Create a class 'AccessDeniedError' that inherits from Exception. In try, execute 'raise AccessDeniedError(\"no permission\")'. Catch it and print its message using str(e).",
    "narrative": "Generic exceptions fail to express domain-level failure states. Define custom exception types tailored to your application logic: access control, business rules, and security policies.",
    "concept": "Custom Exceptions",
    "conceptExplanation": "Create a custom exception when the caller needs to distinguish a failure specific to your domain. It can inherit from Exception.\n\n```python\nclass GateOffline(Exception):\n    pass\n\ntry:\n    raise GateOffline(\"no signal\")\nexcept GateOffline as error:\n    print(error)\n```\n\n```text\nno signal\n```",
    "hints": [
      "class AccessDeniedError(Exception):\n    pass",
      "try:\n    raise AccessDeniedError('no permission')\nexcept AccessDeniedError as e:\n    print(str(e))"
    ],
    "successStory": "Custom error class registered. Internal security taxonomy now identifies domain-specific access violations."
  },
  "py-exc-16": {
    "title": "Re-raising After Logging (raise)",
    "description": "Inside an outer try, create another try that calls int('xyz'). In the inner except, print 'logged_in' and THEN use raise (with no arguments) to pass the error on. In the outer except, catch the re-raised error and print 'escalated'.",
    "narrative": "Sometimes you need to log an incident without swallowing the exception. A bare 'raise' re-dispatches the active exception up the stack while preserving the full traceback.",
    "concept": "Re-raising Exceptions",
    "conceptExplanation": "A bare raise inside except propagates the same exception and preserves the traceback.\n\n```python\ntry:\n    int(\"offline\")\nexcept ValueError:\n    print(\"conversion failed\")\n    raise\n```",
    "hints": [
      "Inside the inner except, print 'logged_in' and then write raise on its own, with nothing after it.",
      "try:\n    try:\n        int('xyz')\n    except ValueError:\n        print('logged_in')\n        raise\nexcept ValueError:\n    print('escalated')"
    ],
    "successStory": "Fault recorded in security logs and escalated up the call stack. Audit trail preserved."
  },
  "py-exc-17": {
    "title": "System Timestamp (datetime)",
    "description": "Import 'datetime' from the 'datetime' module. Call datetime.now() and store it in 'current_time'. Print type(current_time): it should display datetime.datetime.",
    "narrative": "Every operational payload requires an immutable timestamp. Use the standard library module to read the current system time.",
    "concept": "The datetime Module",
    "conceptExplanation": "The datetime module represents dates and times. Subtracting two dates gives a timedelta.\n\n```python\nfrom datetime import date\nelapsed = date(2026, 2, 8) - date(2026, 2, 3)\nprint(elapsed.days)\n```\n\n```text\n5\n```",
    "hints": [
      "from datetime import datetime",
      "current_time = datetime.now()\nprint(type(current_time))"
    ],
    "successStory": "Timestamp applied. Every execution record now carries an exact temporal signature."
  },
  "py-exc-18": {
    "title": "Random Choice (random.choice)",
    "description": "Import 'choice' from the 'random' module. Use choice(['a', 'b', 'c']) to select an item from the list and print it. (The test verifies valid syntax and execution, not the specific picked element).",
    "narrative": "Select a random exfiltration route from the available escape vectors. To prevent predictable surveillance patterns, delegate selection to entropy.",
    "concept": "random.choice",
    "conceptExplanation": "random.choice selects one item from a nonempty sequence. The result can change each run.\n\n```python\nimport random\nprint(random.choice([\"north\", \"south\"]))\n```",
    "hints": [
      "choice(seq) returns a single random element from the sequence.",
      "from random import choice\nprint(choice(['a', 'b', 'c']))"
    ],
    "successStory": "Vector randomly selected. The exfiltration pattern remains fully unpredictable."
  },
  "py-exc-19": {
    "title": "Module Aliasing (import as)",
    "description": "Import 'math' under the alias 'm' (import math as m). Use m.pi to print the value of pi.",
    "narrative": "To shorten verbose namespaces or avoid identifier collisions, apply import aliases. This keeps imports concise and expressive.",
    "concept": "Import Aliases",
    "conceptExplanation": "Use as to assign a local name to an imported module. Its functions still come from the original module.\n\n```python\nimport statistics as stats\nprint(stats.mean([2, 4, 6]))\n```\n\n```text\n4\n```",
    "hints": [
      "Syntax: import module as alias",
      "import math as m\nprint(m.pi)"
    ],
    "successStory": "Namespace aliased. Code density increased without compromising readability."
  },
  "py-exc-20": {
    "title": "The Relay That Lost the Insulin",
    "description": "The relay says it processed every order, but the insulin never arrived. Analyze relay.log, write lost_orders(lines) and answer the analysis about the cause of the failures.",
    "narrative": "At 06:00 the dispatch relay processed the morning queue and shut down without an alarm. Lia still has no insulin at the Docks. The Resilience Master pulled the relay log and needs two things: the exact list of lost orders, to resend by hand, and the cause, so it doesn't happen again tomorrow.",
    "concept": "Log and Traceback Analysis",
    "conceptExplanation": "Read the last line of a traceback for the exception type and message. The frame just above it shows where the exception started.\n\n```python\ndef parse(raw):\n    return int(raw)\n\nparse(\"offline\")\n```",
    "hints": [
      "Use the viewer's filters: look at the ERROR lines only, then search for each order. An order can fail and be delivered later, and the lines aren't always in clock order.",
      "Order lines look like 'HH:MM:SS LEVEL order R-XXX event'. With line.split(), the word 'order' is at position 2 and the id at 3. Collect the ids that failed in one set and the delivered ones in another, reading the whole log before deciding.",
      "def lost_orders(lines):\n    failed = set()\n    delivered = set()\n    for line in lines:\n        parts = line.split()\n        if len(parts) < 5 or parts[2] != 'order':\n            continue\n        if parts[4] == 'failed:':\n            failed.add(parts[3])\n        elif parts[4] == 'delivered':\n            delivered.add(parts[3])\n    return sorted(failed - delivered)"
    ],
    "successStory": "R-302 and R-304 were resent by hand. The insulin went out to the Docks, and the relay now rejects orders without a batch at the door.",
    "brief": {
      "learningObjectives": [
        "Filter and correlate log events by level and identifier",
        "Read a traceback down to the failing line and error type",
        "Tell transient failures from permanent failures",
        "Handle events logged out of order"
      ],
      "prerequisites": [
        "py-exc-11",
        "li-22",
        "py-dict-07"
      ],
      "evidence": [
        {
          "kind": "logs",
          "id": "relay-log",
          "title": "relay.log",
          "file": "relay.log"
        },
        {
          "kind": "report",
          "id": "lia",
          "title": "Docks radio",
          "author": "Lia",
          "text": "I placed two insulin orders from the Docks terminal before 06:00. The relay panel says 'queue empty' and nothing arrived."
        },
        {
          "kind": "report",
          "id": "resilience",
          "title": "Relay rule",
          "author": "Resilience Master",
          "text": "When an order fails, the relay retries up to 2 times and moves on to the next one. An order is lost if it failed and has no 'delivered' line anywhere in the log. I need the ids, without repeats, to resend them."
        }
      ],
      "questions": [
        {
          "id": "root-cause",
          "kind": "choice",
          "prompt": "What is the root cause of the lost orders?",
          "options": [
            {
              "id": "a",
              "label": "The link to the turbine and the pumps is slow (TimeoutError).",
              "feedback": "The orders with TimeoutError recovered on retry: R-305 and R-306 were delivered."
            },
            {
              "id": "b",
              "label": "Docks orders arrive without the 'batch' field, and the relay crashes with KeyError when reading it."
            },
            {
              "id": "c",
              "label": "The relay gives up too early: 2 retries are too few.",
              "feedback": "Retrying doesn't create missing data: all three attempts for R-302 failed with the same KeyError."
            },
            {
              "id": "d",
              "label": "The 06:00:00 healthcheck brought the relay down.",
              "feedback": "The relay kept processing after the warning and delivered other orders."
            }
          ]
        },
        {
          "id": "retry",
          "kind": "choice",
          "prompt": "Would more retries fix R-302 and R-304?",
          "options": [
            {
              "id": "a",
              "label": "No: the error comes from missing data and repeats the same way on every attempt."
            },
            {
              "id": "b",
              "label": "Yes: with more retries the order eventually goes through.",
              "feedback": "Retrying helps when the failure is transient. A field that doesn't exist keeps not existing."
            },
            {
              "id": "c",
              "label": "Yes, if the interval between retries is longer.",
              "feedback": "Waiting longer helps with timeouts, not with KeyError."
            }
          ]
        },
        {
          "id": "timeline",
          "kind": "choice",
          "prompt": "The line 'R-306 delivered' (06:00:15) appears before R-306's failure (06:00:14). What does that tell you?",
          "options": [
            {
              "id": "a",
              "label": "The order was delivered twice.",
              "feedback": "There is only one 'delivered' line for R-306."
            },
            {
              "id": "b",
              "label": "The relay delivered an order that had failed for good.",
              "feedback": "The failure was at 06:00:14 and the delivery at 06:00:15: the delivery came after the retry."
            },
            {
              "id": "c",
              "label": "The lines were written out of clock order: you have to look at the whole log and the timestamps before concluding."
            }
          ]
        }
      ],
      "answerKey": {
        "root-cause": "b",
        "retry": "a",
        "timeline": "c"
      },
      "checks": {
        "sample": {
          "label": "Lost orders in today's relay.log",
          "hint": "An order is only lost if it failed and never shows up as delivered, on any line of the log.",
          "review": "sets and set difference"
        },
        "out-of-order": {
          "label": "Hidden case: delivery logged before the failure",
          "hint": "Don't decide line by line. Read the whole log and only then compare who failed with who was delivered.",
          "review": "final state of each item"
        },
        "repeated-failures": {
          "label": "Hidden case: the same order fails several times",
          "hint": "Each id must appear only once in the result.",
          "review": "set"
        },
        "other-lines": {
          "label": "Hidden case: lines that aren't about orders",
          "hint": "The healthcheck line also says 'failed'. Check that the line really is about an order before taking the id.",
          "review": "split() and positions"
        },
        "empty": {
          "label": "Hidden case: empty log"
        },
        "all-delivered": {
          "label": "Hidden case: no lost orders"
        },
        "root-cause": {
          "label": "Root cause",
          "review": "reading a traceback"
        },
        "retry": {
          "label": "Effect of more retries",
          "review": "transient vs permanent errors"
        },
        "timeline": {
          "label": "Out-of-order lines",
          "review": "event order in logs"
        }
      },
      "consequence": {
        "title": "Relay validates at the door",
        "message": "[RELAY] R-302 and R-304 resent · orders without 'batch' are now rejected on arrival, with a notice to the sender"
      },
      "debrief": "The traceback told the story: line 88 of relay.py reads order['batch'], and the orders coming from DOCKS didn't carry that field. That's a permanent error: every new attempt, the same KeyError. The TimeoutErrors of R-305 and R-306, on the other hand, were transient and cleared on retry. Mixing the two cases is the relay's design flaw: it treats everything with 'retry and move on', and invalid data turns into a silent loss. The professional fix has two parts. (1) Validate on arrival: check that 'batch' exists when the order is accepted, and reject it with a clear message to the sender. (2) Handle exceptions by type: retry only transient errors, like TimeoutError; for KeyError, log it and route the order to a manual review queue instead of quietly giving up. In the analysis, two habits avoided wrong conclusions: deciding by each order's final state, looking at the whole log, and not trusting line order, as R-306 showed. Your function also ignores lines that aren't about orders, like the healthcheck, which contains the word failed but isn't an order failure."
    }
  }
};
