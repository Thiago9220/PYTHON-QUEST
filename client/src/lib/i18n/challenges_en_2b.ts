import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_2B: Record<string, LocalizedChallengeFields> = {
  "py-oop-01": {
    introStory: "The Systems Architect maintains the assembly line. He found a new order in the patrol class. Each instance must shut its gate before asking for confirmation. He cleared a workbench so we can test the behavior.",
    "title": "The Class Blueprint",
    "description": "Create an empty class named 'Bot'. Then, create an instance of this class named 'my_bot' and print the type (type) of 'my_bot'.",
    "narrative": "Before assembling an army of automatons, we need the blueprint. Define the foundational structure of Bot so we can instantiate it in memory.",
    "concept": "Classes and Instances",
    "conceptExplanation": "A Class is like an architectural blueprint or a mold. An Instance (Object) is the constructed building or finished product. You write the class once and instantiate as many independent objects from it as needed.",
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
    "conceptExplanation": "The special `__init__` method runs automatically when an object is instantiated. It serves as the initialization routine. The `self` parameter represents the object instance itself; through `self`, it binds and stores attributes within its own memory namespace.",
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
    "conceptExplanation": "Methods are simply functions that belong to a class. The important detail is that the first parameter of any instance method is always `self`. This allows the method to access attributes (such as `self.name`) belonging to that specific instance.",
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
    "conceptExplanation": "An object retains its 'State' (internal variables). When a method modifies data using `self`, only that specific object is affected. If you had 10 bots, each would maintain its own independent energy level.",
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
    "conceptExplanation": "Inheritance allows you to create a 'child class' that automatically acquires all attributes and methods of its 'parent class'. It is a foundational concept for code reuse across large-scale software systems.",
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
    "conceptExplanation": "A unit test is a function that sets up a small scenario, runs the code and checks the result with assert. If the assert condition is false, the test fails.\n\ndef test_low_level_does_not_open():\n    floodgate = Floodgate('C-1', 3)\n    assert not floodgate.can_open(2)\n\nPytest, the most widely used testing tool in Python, follows this exact format: it finds the functions whose names start with test_ and runs each one.\n\nGood tests cover boundary cases (the exact minimum), invalid cases (below the minimum) and state (one object must not interfere with another). Every instance created with Floodgate(...) must have its own attributes: if two floodgates share the same list, locking one locks the other.\n\nTo know whether tests are good, we inject bugs on purpose (mutants). A good suite fails when the code is wrong.",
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
    "conceptExplanation": "Attributes defined directly in the class body (outside `__init__`) are shared across every instance of that class. In contrast, attributes bound to `self.xxx` are unique per instance. Useful for constants or class-wide counters.",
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
    "conceptExplanation": "The `__str__` dunder method is invoked automatically whenever you call `print(obj)` or `str(obj)`. Without it, Python displays raw memory pointers like `<__main__.Agent object at 0x7f...>`. Implementing `__str__` is standard practice for production classes.",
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
    "conceptExplanation": "Beyond `self`, methods can accept as many arguments as necessary. `self` is always first and passed implicitly. All other parameters are passed explicitly: `account.deposit(250)`.",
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
    "conceptExplanation": "Python lacks strict 'private' access modifiers like Java or C++, but the ecosystem adheres to a leading underscore `_` as a clear convention: 'this attribute is internal; do not mutate directly'. External operations should route through public methods to safeguard object integrity.",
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
    "conceptExplanation": "The `@property` decorator transforms a method into a computed attribute. Consumers access it without parentheses (`object.attribute`), while execution happens behind the scenes. It is the Pythonic way to write getters and read-only properties.",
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
    "conceptExplanation": "When a child class defines a method with the same name as its parent, it overrides the inherited behavior. Python resolves methods starting at the most specific class in the hierarchy.",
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
    "conceptExplanation": "`super()` returns a proxy object delegating method calls to the parent class. Invoking `super().__init__(...)` inside a subclass constructor reuses parent initialization logic cleanly. It is essential for deep object hierarchies and multiple inheritance.",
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
    "conceptExplanation": "Polymorphism (many forms) is the ability to interact with different object types through a shared interface. If each class implements `speak()`, you do not need type-checks, just call the method. This eliminates sprawling if/elif type ladders.",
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
    "conceptExplanation": "`isinstance(object, classinfo)` checks whether an object is an instance of a specified class or any subclass derived from it. It is strongly preferred over `type(x) == X` because it honors polymorphism and inheritance.",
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
    "conceptExplanation": "A `@classmethod` receives the class itself (`cls`) as its first argument instead of an instance (`self`). This is ideal for managing class-level state, creating alternative constructor factory methods, and tracking shared counters.",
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
    "conceptExplanation": "A `@staticmethod` behaves like a plain function neatly namespaced inside a class. It receives neither `self` nor `cls`. Use it for utility procedures logically related to the class domain that do not inspect or mutate state.",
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
    "conceptExplanation": "Unlike languages like Java, Python supports multiple inheritance natively. Class inheritance order matters: Python resolves attributes via MRO (Method Resolution Order) from left to right. Apply carefully to avoid attribute collisions.",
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
    "conceptExplanation": "Composition means storing instances of other classes as attributes. A core design principle is 'favor composition over inheritance'. It allows swapping components dynamically without redesigning inheritance trees.",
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
    "conceptExplanation": "Special dunder methods customize how standard operators interact with your objects. `__eq__` implements `==`, `__lt__` implements `<`, `__add__` implements `+`, and so on. They power Python's operator polymorphism.",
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
    "conceptExplanation": "A `try` block attempts to execute hazardous code. If a crash occurs (such as division by zero or a missing key), the application does not crash! Execution jumps directly to the `except` block, giving you complete control over failure recovery.",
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
    "conceptExplanation": "A bare `except:` intercepts all errors (including syntax typos and keyboard interrupts). Handling specific exception classes like `ValueError` (casting errors), `KeyError` (dictionary keys), and `IndexError` (out-of-bounds indices) is the mark of an elite engineer.",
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
    "conceptExplanation": "Sometimes you want the program to stop. The `raise` keyword throws an error on purpose when something is critically wrong. The calling code can catch that error with `try/except` and decide what to do:\n\ntry:\n    raise Exception('Failure')\nexcept Exception as e:\n    print(e)  # prints: Failure",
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
    "conceptExplanation": "math is part of Python’s standard library. After import math, call math.sqrt(144) to get 12.0. Converting it with int() gives the integer 12.",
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
    "conceptExplanation": "Instead of loading an entire module into memory, use `from module import function` to extract only the routines you need. This keeps namespace clutter low and makes dependencies explicit.",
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
    "conceptExplanation": "The `as` clause captures the exception object into a local variable, letting you inspect its message, access diagnostic attributes, and produce detailed logs. Without it, you know something failed, but not why.",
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
    "conceptExplanation": "The `finally` block executes unconditionally following a `try` suite, whether an exception was raised or not. It is the canonical place for resource deallocation: closing connections, flushing file descriptors, or releasing locks.",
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
    "conceptExplanation": "The `else` clause in a try block runs only when NO exceptions are raised. It is ideal for separating business logic that runs upon success from the volatile code under inspection, keeping your try blocks minimal.",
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
    "conceptExplanation": "You can chain as many `except` clauses as needed after a `try`. Python checks them sequentially from top to bottom and executes only the first matching handler. Place specific exceptions before broader ones to prevent shadowing.",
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
    "conceptExplanation": "When multiple exception types warrant the exact same recovery logic, combine them into a tuple within a single `except` statement. This avoids code duplication and signals that both errors share identical recovery procedures.",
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
    "conceptExplanation": "`KeyError` is raised whenever you query a non-existent key from a dictionary using bracket syntax. Unlike `.get()` which defaults to `None`, direct lookup `[]` raises an exception if the key is missing.",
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
    "conceptExplanation": "`IndexError` occurs when attempting to subscript a sequence (list, tuple, string) past its valid bounds. It is common in misconfigured loops or unvalidated slice operations.",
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
    "conceptExplanation": "`TypeError` is raised when an operation or function is applied to an object of inappropriate type: combining strings with ints, calling `len()` on a scalar, or invoking non-callables. In dynamic systems, catch these early.",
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
    "conceptExplanation": "`ZeroDivisionError` guards against undefined mathematical division. Always guard equations where divisors derive from dynamic user input or untrusted data sources.",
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
    "conceptExplanation": "You can define domain-specific exceptions by subclassing `Exception`. This creates an expressive error taxonomy (`AccessDeniedError`, `SaldoInsuficienteError`), enabling precise error interception rather than catching coarse generic errors.",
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
    "conceptExplanation": "Inside an except block, a bare `raise` re-emits the original exception, preserving its traceback and exact type. This is standard pattern for auditing or intercepting failures before passing them to higher-level handlers.",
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
    "conceptExplanation": "The `datetime` module provides classes for managing dates and time series. `datetime.now()` returns the current local timestamp. Other utilities include `date.today()`, `timedelta` for intervals, and `strftime` for custom serialization.",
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
    "conceptExplanation": "`choice()` is the most straightforward method to retrieve a random element from a non-empty sequence. Alongside `sample()` (multiple unique items) and `shuffle()` (in-place list shuffling), it forms the core toolkit of the random module.",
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
    "conceptExplanation": "`import X as Y` binds a module under an alias within the current namespace. It is standard convention across major data libraries (`import numpy as np`, `import pandas as pd`) and prevents naming collisions when integrating identically named modules.",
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
    "conceptExplanation": "A log records what a system did, one line per event: time, level (DEBUG, INFO, WARN, ERROR) and message. When an exception happens, the log usually includes the traceback: the call path down to the line that failed, ending with the error type.\n\nWhen analyzing a log:\n- Filter by level and by identifier (here, the order id).\n- Separate transient errors (TimeoutError: the network may come back) from permanent errors (KeyError: the data doesn't exist and won't show up on its own).\n- Don't trust line order: systems with several tasks can write events out of clock order.\n- Decide by each item's final state, looking at the whole log.\n\nSets help: set difference answers 'who failed and wasn't delivered' in one line: failed - delivered.",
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
