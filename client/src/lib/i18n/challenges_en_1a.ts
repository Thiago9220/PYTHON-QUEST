import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_1A: Record<string, LocalizedChallengeFields> = {
  "py-01": {
    "title": "Calling the Docks",
    "description": "Use print() to transmit 'Docks, do you copy?' from Terminal Alpha.",
    "narrative": "The Docks radio went quiet when the gate locked. Send a test call to find out if Lia can still hear you.",
    "starterCode": "# Write your first message\n",
    "concept": "Output Command (print)",
    "conceptExplanation": "Think of print() as a megaphone or a projection screen. Whatever you place inside the parentheses of print() will be displayed on the screen (the Console) for you or other operators to read.\n\nFor example:\nprint('Access Granted!')\n\nWill cause that phrase to appear on the terminal screen.",
    "hints": [
        "The print() statement displays data on the standard terminal output.",
        "Strings (text) must be enclosed in single or double quotes.",
        "Try: print('Docks, do you copy?')"
    ],
    "successStory": "Finally. I thought nobody was listening. The scanner accepted my badge, but the gate's still shut. The plate says D-04. Write that down."
},
  "py-02": {
    "title": "The Number on the Plate",
    "description": "Store the string 'D-04' in a variable named name and print the variable's value.",
    "narrative": "Lia read out the number on the plate. Record the ID so you can find the right gate in the diagnostics.",
    "concept": "Data Addressing (Variables)",
    "conceptExplanation": "Think of a variable as a labeled 'box' where you store information for later use. To create one, simply name the label and use the '=' sign to store the value inside.\n\nFor example:\nage = 25\n\nThis creates a box named 'age' holding the number 25. Later, you can reference that name in your code and the computer will remember what's inside!",
    "hints": [
        "Variables are memory allocations: name = value.",
        "To display the data, pass the variable name to print() without quotes.",
        "name = 'D-04'\nprint(name)"
    ],
    "successStory": "D-04, that's it. I want to know who ordered that gate shut. The infirmary is counting on this delivery."
},
  "py-03": {
    "title": "Thread Synchronization",
    "description": "The variable a has the value 5, and b has the value 10. Print the sum of these two values.",
    "narrative": "Two encrypted processing packets have arrived at your thread. Sum their numeric payloads to generate the access key for the next Node.",
    "concept": "Arithmetic Processing (Operators)",
    "conceptExplanation": "You can use Python like a supercomputer calculator. The symbol '+' adds, '-' subtracts, '*' multiplies, and '/' divides. You can perform these operations directly with your variables!\n\nFor example, if:\na = 10\nb = 5\n\nThen writing print(a + b) will display 15 on the screen.",
    "hints": [
        "Use the + operator to add integer values.",
        "The result of the sum should be passed inside print().",
        "print(a + b)"
    ],
    "successStory": "Synchronization complete! The numeric key stabilized the connection. The Primary Node is online. You are ready to advance across the network."
},
  "py-04": {
    "title": "Protocol Fusion",
    "description": "Concatenate the variable 'base' with the variable 'version' and print the result. The expected result is 'Python3'.",
    "narrative": "To upgrade your intrusion software, you must merge the software name with the version number into a single command string.",
    "concept": "String Concatenation",
    "conceptExplanation": "Concatenation is the technical term for 'gluing' one string to another. In Python, we use the + sign to join text, as if assembling a puzzle of data packets.\n\nExample:\nname = 'Cyber' + 'Operator'\nprint(name)  # Displays CyberOperator",
    "hints": [
        "You can join two strings using the + operator.",
        "Example: 'Cyber' + 'Punk' results in 'CyberPunk'.",
        "print(base + version)"
    ],
    "successStory": "Fusion complete. The Python3 protocol has been loaded into your execution buffer."
},
  "py-05": {
    "title": "Payload Analysis",
    "description": "Discover the type of the variable 'cargo' using the type() function and print the result.",
    "narrative": "Before processing an intercepted packet, you must identify whether it contains raw text (str) or numeric data (int). Run the system's type scanner.",
    "concept": "Data Types",
    "conceptExplanation": "Not all data is equal. Python distinguishes between whole numbers (int), text (str), floating-point decimals (float), and more. The type() function acts like an X-ray revealing the underlying nature of a variable.\n\nExample:\nprint(type(42))      # <class 'int'>\nprint(type('Oi'))    # <class 'str'>",
    "hints": [
        "The type(variable) function returns the data type.",
        "Remember to wrap type() inside a print() call to see the output.",
        "print(type(cargo))"
    ],
    "successStory": "Scanner finished. The data was identified as 'int'. The decoding system has been calibrated."
},
  "py-06": {
    "title": "Digital Handshake",
    "description": "Use the input() function to prompt for the user's name and print 'Hello, ' followed by the typed name.",
    "narrative": "Terminal Alpha can still read the Docks intake log. Make the script greet the name it receives in the test.",
    "concept": "Data Input (input)",
    "conceptExplanation": "input() is the counterpart to print(). While print() 'speaks', input() 'listens'. It allows the user to enter information that your program can use to make decisions or process data.",
    "hints": [
        "The input('prompt') function pauses execution and waits for user input.",
        "Store the result of input() in a variable.",
        "name = input('Name: ')\nprint('Hello, ' + name)"
    ],
    "successStory": "The terminal read Lia’s record. Her badge went through the Docks scanner."
},
  "py-07": {
    "title": "Operator Log Entry",
    "description": "Use an f-string to print the message: 'Operator: [name], Level: [level]'.",
    "narrative": "The log puts each operator’s name and level on one line. Use an f-string to build the sample entry.",
    "concept": "String Formatting (f-strings)",
    "conceptExplanation": "f-strings (Formatted String Literals) make it easy to build text that contains variables. Simply prefix the string with 'f' and enclose variables within {curly_braces}.",
    "hints": [
        "Prefix the string with f before the quotes: f'Text'.",
        "Place variables inside braces within the string: {variable}.",
        "print(f'Operator: {name}, Level: {level}')"
    ],
    "successStory": "The log now shows Vicente and level 7 on the same line."
},
  "py-08": {
    "title": "Numeric Decoder",
    "description": "The variable 'text' contains '50'. Convert it to an integer, add 10, and print the result.",
    "narrative": "Intercepted data often arrives formatted as text, even when holding numbers. You must cast the data format to perform mathematical operations.",
    "concept": "Type Casting",
    "conceptExplanation": "Casting transforms data from one type to another. Python is strictly typed: you cannot add the text '10' to the number 5. You must first convert '10' into an actual integer using int().",
    "hints": [
        "Use int(variable) to convert a string into an integer.",
        "You cannot add a string and a number without converting first.",
        "number = int(text)\nprint(number + 10)"
    ],
    "successStory": "Conversion successful. The value can now be processed by the Arithmetic Logic Unit."
},
  "py-09": {
    "title": "The Remainder Operator",
    "description": "Calculate the remainder of dividing 17 by 3 using the '%' operator and print the result.",
    "narrative": "In cryptography, modulo division is fundamental for generating keys. Extract what 'remains' from this data packet.",
    "concept": "Modulo Operator (%)",
    "conceptExplanation": "The % operator does not calculate percentages! It divides two numbers and yields only the remainder. It is widely used to test parity (even/odd) or establish cyclical patterns.",
    "hints": [
        "The % operator returns the remainder of division.",
        "17 % 3 means: what remains after dividing 17 by 3?",
        "print(17 % 3)"
    ],
    "successStory": "Remainder isolated. This leftover 'bit' is critical for our upcoming bypass key."
},
  "py-10": {
    "title": "Floor Division",
    "description": "Divide 25 by 4 with the // operator and print the result.",
    "narrative": "The terminal needs to count how many complete blocks of 4 units fit into a 25-unit packet.",
    "concept": "Floor Division (//)",
    "conceptExplanation": "The // operator rounds the quotient down. So 25 // 4 is 6, while -25 // 4 is -7. With two integers, the result is an int. With a float, as in 25.0 // 4, the result is the float 6.0.",
    "hints": [
        "// rounds the quotient down.",
        "For comparison, 25 / 4 is 6.25.",
        "print(25 // 4)"
    ],
    "successStory": "Six complete blocks of four units fit in the packet."
},
  "py-11": {
    "title": "Signal Amplification",
    "description": "Calculate 2 raised to the power of 10 using the '**' operator and print the result.",
    "narrative": "To shatter the firewall's defense grid, we need exponential power output. Boost the signal to the 10th power.",
    "concept": "Exponentiation (**)",
    "conceptExplanation": "In Python, to raise a number to a power, use double asterisks. 2 ** 3 is equivalent to 2 x 2 x 2.",
    "hints": [
        "The power operator in Python is **.",
        "base ** exponent.",
        "print(2 ** 10)"
    ],
    "successStory": "The terminal recorded the result of the exponentiation, 1024."
},
  "py-12": {
    "title": "Integrity Scan",
    "description": "Check if the variable 'password' is equal to 'admin123' and print the result (True or False).",
    "narrative": "The final step for the bypass is a boolean verification. The system will accept only one truth value: True or False.",
    "concept": "Comparison Operators",
    "conceptExplanation": "Comparisons always evaluate to 'True' or 'False'. They form the bedrock of conditional execution. The primary operator is '==', asking: 'Is this identical to that?'",
    "hints": [
        "Use the equality operator == to compare two values.",
        "Do not confuse = (assignment) with == (comparison).",
        "print(password == 'admin123')"
    ],
    "successStory": "Bypass complete! The firewall has fallen. You have full access to Terminal Alpha and may advance to the next sector."
},
  "py-13": {
    "title": "Port Swap",
    "description": "The variables 'p1' and 'p2' represent network ports. Swap the values of p1 and p2 in a single line and print: 'p1: [value], p2: [value]'.",
    "narrative": "To evade CorpHQ's packet sniffer, swiftly swap your ingress and egress ports in the connection buffer.",
    "concept": "Multiple Assignment",
    "conceptExplanation": "Python enables assigning multiple values to multiple variables simultaneously. This is ideal for swapping variables without needing a temporary third variable.",
    "hints": [
        "In Python, you can write: a, b = b, a.",
        "Use an f-string for the final print statement."
    ],
    "successStory": "Ports rotated. The tracker lost your trace."
},
  "py-14": {
    "title": "Payload Rounding",
    "description": "The variable 'fluxo' contains the value 3.14159. Print this value rounded to 2 decimal places using the round() function.",
    "narrative": "Precision telemetry sensors are flooding our buffer with excessive decimal places. Normalize the readout.",
    "concept": "round() Function",
    "conceptExplanation": "Extensive decimal places often clutter data streams. The round() function cleans up floating-point values into readable figures.",
    "hints": [
        "The round(number, decimals) function handles rounding."
    ],
    "successStory": "Data normalized. Telemetry stream is now clean and legible."
},
  "py-15": {
    "title": "Length Meter",
    "description": "Use the len() function to measure the length of the variable 'hash_key' and print the result.",
    "narrative": "The log shows an identifier as text. Count its characters to check its length.",
    "concept": "String Length (len)",
    "conceptExplanation": "The len() function (short for length) measures the size of collections and strings in Python.",
    "hints": [
        "len(text) returns the number of characters in a string."
    ],
    "successStory": "The identifier is 32 characters long."
},
  "py-16": {
    "title": "System Shout",
    "description": "The variable 'command' contains 'sudo su'. Print this command in all UPPERCASE using the .upper() method.",
    "narrative": "Legacy mainframe nodes only parse uppercase directives. Capitalize the string before transmission.",
    "concept": ".upper() Method",
    "conceptExplanation": "The .upper() method returns a copy of the string converted entirely to uppercase letters.",
    "hints": [
        "String methods are called with a dot after the variable: text.upper()."
    ],
    "successStory": "Signal broadcast on high-priority frequency."
},
  "py-17": {
    "title": "User Normalization",
    "description": "The variable 'login' contains 'AdMiN'. Print the login in all lowercase using .lower().",
    "narrative": "The authentication server is case-sensitive. Normalize the login credentials to lowercase to avoid authentication rejection.",
    "concept": ".lower() Method",
    "conceptExplanation": "The .lower() method is the inverse of .upper(). It converts all characters to lowercase, essential for normalizing input data.",
    "hints": [
        "Use login.lower()."
    ],
    "successStory": "Credential normalized. Database synchronization established."
},
  "py-18": {
    "title": "Dynamic Obfuscation",
    "description": "The variable 'ip' contains '10.0.0.1'. Use .replace('.', '[dot]') to obfuscate the IP and print the result.",
    "narrative": "The Docks report needs to display the address as plain text without creating a clickable link. Replace dots with [dot].",
    "concept": ".replace() Method",
    "conceptExplanation": "Replaces all occurrences of a target substring with a replacement substring. Essential for rapid data sanitization.",
    "hints": [
        "The syntax is: text.replace('old', 'new')."
    ],
    "successStory": "IP obfuscated. Identity concealed in public logs."
},
  "py-19": {
    "title": "Buffer Purge",
    "description": "The variable 'value' contains extra spaces: '   secret_password   '. Strip these spaces using .strip() and print the result.",
    "narrative": "User inputs frequently introduce invisible trailing whitespace. Clean both ends of the buffer before execution.",
    "concept": ".strip() Method",
    "conceptExplanation": "The .strip() method trims leading and trailing whitespace characters, tabs, and newlines from a string.",
    "hints": [
        "The .strip() method trims whitespace from the start and end of a string."
    ],
    "successStory": "Buffer purged. The string has been sanitized."
},
  "py-20": {
    "title": "Slicing: Magic Header",
    "description": "The variable 'file_name' contains 'MZ_executable.exe'. Print only the first 2 characters using slicing [start:end].",
    "narrative": "In malware triage, the 'MZ' magic bytes identify a Windows executable binary. Isolate the first two bytes of the signature.",
    "concept": "String Slicing",
    "conceptExplanation": "Strings can be sliced like lists. You specify start and end indices inside square brackets to slice the desired segment.",
    "hints": [
        "Use file_name[0:2] or simply file_name[:2]."
    ],
    "successStory": "MZ signature detected. Flagged as a potential binary payload."
},
  "py-21": {
    "title": "Slicing: Hidden Extension",
    "description": "The variable 'payload' contains 'cute_image.jpg.exe'. Print only the last 4 characters to reveal the true file extension.",
    "narrative": "Adversaries rely on double extensions to deceive end-users. Use negative indexing to slice only the trailing extension.",
    "concept": "Negative Slicing",
    "conceptExplanation": "Using negative indices (-1, -2, etc.) instructs Python to count backwards from the end. payload[-4:] means 'slice from the 4th character from the end to the finish'.",
    "hints": [
        "Negative indices count backwards from the end. Use payload[-4:]."
    ],
    "successStory": "Deception exposed! That's no image: it's an executable."
},
  "py-22": {
    "title": "Frequency Analysis",
    "description": "The variable 'log' contains a sequence of system events. Print how many times the word 'ERROR' appears using .count().",
    "narrative": "A denial-of-service attack generates bursts of repeated errors. Tally the error occurrences in the event stream.",
    "concept": ".count() Method",
    "conceptExplanation": "A fast built-in method for statistical frequency analysis across strings and lists.",
    "hints": [
        "The method log.count('word') counts occurrences of that substring."
    ],
    "successStory": "Error spike detected. Intrusion alert triggered."
},
  "py-23": {
    "title": "Signature Search",
    "description": "The variable 'memory' contains mixed system data. Find the numeric index where the word 'root' begins using .find().",
    "narrative": "To inject shellcode, we need the exact memory address offset where the admin signature is stored.",
    "concept": ".find() Method",
    "conceptExplanation": "Searches for a substring and returns its starting index. Returns -1 if the substring is not found.",
    "hints": [
        "memory.find('root') returns the starting index of the word."
    ],
    "successStory": "Memory address located. Target pointer updated."
},
  "py-24": {
    "title": "Packet Splitting",
    "description": "The variable 'connection' is '192.168.0.1:8080'. Use .split(':') to dissect it and store in two variables: 'ip' and 'port'. Print the ip.",
    "narrative": "Network sockets bundle IP and Port separated by a colon ':'. Split these components to route your exploit to the correct port.",
    "concept": ".split() Method",
    "conceptExplanation": "The .split() method splits a string into chunks based on a delimiter (space, comma, colon) and returns a list or unpacks into multiple variables.",
    "hints": [
        "You can unpack: ip, port = connection.split(':')"
    ],
    "successStory": "Packet dissected successfully. Target IP extracted."
},
  "py-25": {
    "title": "Terminal Alpha Overload",
    "description": "input() receives a string containing '  1024  '. 1. Strip whitespace with .strip(). 2. Convert to integer. 3. Multiply by 2. 4. Print with an f-string: 'Max Load: [result]'.",
    "narrative": "This is the ultimate trial of Terminal Alpha. Intercept the firewall's dirty payload, filter interference, double raw capacity, and feed it into the core.",
    "concept": "Method Chaining & Advanced Formatting",
    "conceptExplanation": "Here you combine string methods, user input, casting, and formatting into one short pipeline.",
    "hints": [
        "You can chain methods: value = int(input().strip())",
        "Then simply print f'Max Load: {value * 2}'"
    ],
    "successStory": "PARTIAL OVERLOAD SUCCESSFUL! The payload was accepted, but the firewall generated new sub-protocols. Keep moving!"
},
  "py-26": {
    "title": "Header Decipherer",
    "description": "The system receives a packet formatted as 'PKT-99-DATA'. Use slicing to extract the number '99', convert it to an integer, add 1, and print: 'Next Packet: PKT-[result]'.",
    "narrative": "To maintain synchronization with the Core, you must predict the ID of the incoming packet. Extract the current ID and compute its successor.",
    "concept": "Data Extraction and Manipulation",
    "conceptExplanation": "Numeric sequence identifiers are frequently embedded inside protocol strings. Extracting and casting them is a vital operational skill.",
    "hints": [
        "The number 99 lies between indices 4 and 6: packet[4:6].",
        "Use int() to convert and an f-string for the final print."
    ],
    "successStory": "Synchronization restored. The Core is waiting for packet 100."
},
  "py-27": {
    "title": "Terminal Log Sanitization",
    "description": "The variable 'raw_log' contains '  error:failure:critical  '. Strip spaces, replace ':' with ' > ', convert to UPPERCASE, and print the result.",
    "narrative": "Raw system logs are messy. Transform the raw trace into an operational report for your analyst unit.",
    "concept": "Method Chaining",
    "conceptExplanation": "In Python, you can chain multiple methods consecutively on a single line to process text in steps.",
    "hints": [
        "You can chain the methods: log.strip().replace(':', ' > ').upper()"
    ],
    "successStory": "Log sanitized. Failure severity is now clearly visible to all operators."
},
  "py-28": {
    "title": "Metadata Extractor",
    "description": "The variable 'meta' is 'FILE_NAME:system.exe'. Use .find() to locate the ':' and slicing to extract only the filename. Print: 'File: [name], Size: [name_length]'.",
    "narrative": "Before injecting code, we must isolate the target binary's name and calculate its digital footprint.",
    "concept": "Dynamic Substring Positioning",
    "conceptExplanation": "Hardcoded slice indices break whenever payloads vary in length. Using .find() allows your code to adapt dynamically to variable-length headers.",
    "hints": [
        "pos = meta.find(':') followed by name = meta[pos+1:]"
    ],
    "successStory": "Metadata extracted. Target 'system.exe' marked for replacement."
},
  "py-29": {
    "title": "Port Knocking",
    "description": "input() receives '10.0.0.1,8000'. Use .split(',') to separate the IP from the port. Convert the port to an int, add 1, and print the destination: 'Accessing 10.0.0.1 on port 8001'.",
    "narrative": "Port knocking is a stealth technique where you probe a sequence of closed ports to trigger a firewall bypass rule. Calculate the next port hop.",
    "concept": "Unpacking and Arithmetic",
    "conceptExplanation": "Splitting structured strings and transforming elements is daily routine in network programming.",
    "hints": [
        "ip, port = info.split(',')"
    ],
    "successStory": "Knock sequence verified. The firewall opened a temporary passage on port 8001."
},
  "py-30": {
    "title": "Core Bypass: Final Protocol",
    "description": "Final Challenge: input() receives ' user:ADMIN_V1 '. 1. Strip outer whitespace. 2. Split into two variables using ':'. 3. Convert value to lowercase. 4. Print: 'User: [value], ID: [value_length]'.",
    "narrative": "You have arrived at the gate of the Core. Every skill acquired across Terminal Alpha will now be required to generate the master clearance token.",
    "concept": "Variable and String Mastery",
    "conceptExplanation": "This challenge combines everything you used in Terminal Alpha: variables, strings, type conversion and formatting. If you get stuck, go back to the earlier challenges in this sector.",
    "hints": [
        "Combine strip(), split(':'), and lower().",
        "Remember: prefix, value = user_input.strip().split(':')"
    ],
    "successStory": "ACCESS GRANTED. Terminal Alpha is responding again, and the route to the next sector is open."
},
  "py-cond-01": {
    introStory: "Proxy-01 handles triage at this node. He showed me two packets with the same address and different destinations. The request from the Docks hit the discard rule. Proxy-01 left a copy of that rule in your terminal.",
    "title": "Access Firewall",
    "description": "Use an if statement to check if age is greater than or equal to 18. If so, print 'Access Granted'.",
    "narrative": "A primary firewall protects internal server clusters. Only connections carrying a valid 'Access Age' token may pass. Construct the validation script.",
    "concept": "The 'if' Logical Gate",
    "conceptExplanation": "The 'if' statement lets your code make decisions based on a condition.\n\nFor example:\nif age >= 18:\n    print('Entry Granted')\n\nThis instructs the program: 'If age is 18 or greater, execute the indented statement below'. Indented blocks only trigger when the condition evaluates to True.",
    "hints": [
        "The structure begins with if condition: followed by a newline.",
        "The print call must be indented to belong to the if block.",
        "if age >= 18:\n    print('Access Granted')"
    ],
    "successStory": "Access granted. You executed your first structural bypass on the grid."
},
  "py-cond-02": {
    "title": "Power Management",
    "description": "Use if and else. If energy is greater than 50, print 'Run'. Otherwise, print 'Rest'.",
    "narrative": "To optimize Node execution, you must balance power draw. If battery levels are high, the system accelerates; if low, it initiates hibernation.",
    "concept": "Branching Paths (if/else)",
    "conceptExplanation": "While 'if' says what to do when a condition is true, 'else' handles the alternative when it is false. It creates diverging execution paths!\n\nFor example:\nif chover:\n    print('Leve o guarda-chuva')\nelse:\n    print('Leve óculos de sol')\n\nThe interpreter always picks exactly one branch.",
    "hints": [
        "The else clause does not take a new condition.",
        "Ensure consistent indentation in both branches.",
        "if energy > 50:\n    print('Run')\nelse:\n    print('Rest')"
    ],
    "successStory": "Power balance restored. Your scripts now handle both flow states of the matrix."
},
  "py-cond-03": {
    "title": "Multi-Layer Access Levels",
    "description": "Use if and elif. If 'level' is 1, print 'Low Access'. If 2, print 'Medium Access'. If 3, print 'High Access'.",
    "narrative": "The security perimeter is tiered into multiple clearance strata. Inspect your clearance token level to unlock the matching gateway.",
    "concept": "Sequential Branching (elif)",
    "conceptExplanation": "The `elif` statement (short for 'else if') lets you evaluate multiple conditions in sequence. Python tests them top-to-bottom until encountering the first one that is True.",
    "hints": [
        "Use elif to test a secondary condition when preceding ones evaluate to False.",
        "You can chain multiple elif statements between if and else.",
        "if level == 1:\n    print('Low Access')\nelif level == 2:\n    print('Medium Access')"
    ],
    "successStory": "Medium clearance confirmed. You now possess authorization to inspect internal sector telemetry."
},
  "py-cond-04": {
    "title": "Two-Factor Verification",
    "description": "Use the 'and' operator in an if statement. If 'has_token' is True AND 'has_pass' is True, print 'System Unlocked'.",
    "narrative": "Unlocking the Core requires more than a security token; the master passphrase is also required. Verify that both prerequisites are fulfilled.",
    "concept": "Logical Conjunction (and)",
    "conceptExplanation": "Logical operators combine multiple conditions. The `and` operator requires all constituent expressions to be True for the compound expression to evaluate to True.\n\nExample: If you have a ticket and a photo ID, then you are admitted.",
    "hints": [
        "The 'and' operator evaluates to True only if BOTH sides are True.",
        "Syntax: if condicao1 and condicao2:",
        "if has_token and has_pass:\n    print('System Unlocked')"
    ],
    "successStory": "Two-factor authentication complete. The Core lockdown has been lifted."
},
  "py-cond-05": {
    "title": "Redundancy Protocol",
    "description": "Use the 'or' operator. If 'server_a' is True OR 'server_b' is True, print 'Stable Connection'.",
    "narrative": "To maintain system uptime, at least one of our failover server clusters must remain active. Verify high-availability network health.",
    "concept": "Logical Disjunction (or)",
    "conceptExplanation": "The `or` operator evaluates to True if at least one operand is True. If any condition in the chain is met, the dependent code block will execute.",
    "hints": [
        "The 'or' operator returns True if AT LEAST ONE side evaluates to True.",
        "if server_a or server_b:"
    ],
    "successStory": "Redundancy engaged. Traffic rerouted to server B. Network connection remains stable."
},
  "py-cond-06": {
    "title": "Logic Inversion",
    "description": "Use the 'not' operator. If there is NO 'virus', print 'System Clean'.",
    "narrative": "Sometimes the sharpest defense is verifying the absence of hostile signatures. Invert scanner logic to confirm filesystem integrity.",
    "concept": "Logical Negation (not)",
    "conceptExplanation": "The `not` operator negates boolean values. If an expression evaluates to False, `not expression` becomes True. Like saying: 'If it is not raining, proceed outdoors'.",
    "hints": [
        "The 'not' operator flips boolean polarity: not True becomes False.",
        "if not virus:"
    ],
    "successStory": "Threat scan returned negative. System operating in secure perimeter mode."
},
  "py-cond-07": {
    "title": "Port Range Scanner",
    "description": "Check if 'port' is between 1024 and 65535 (inclusive). If so, print 'User Port'.",
    "narrative": "System ports are segmented into distinct tiers. Upper ranges are reserved for userland processes. Determine if packet ingress originates from these ports.",
    "concept": "Chained Comparisons",
    "conceptExplanation": "Python lets you chain comparisons the way you would in math: `10 < x < 20`. This keeps relational logic clean, readable, and concise.",
    "hints": [
        "You can combine conditions with 'and' or use chained syntax: min <= x <= max.",
        "if port >= 1024 and port <= 65535:"
    ],
    "successStory": "Port identified as userland application traffic. Packets authorized for dispatch."
},
  "py-cond-08": {
    "title": "Access Whitelist",
    "description": "Check if 'user' is present in the list 'allowlist' using the 'in' operator. If so, print 'VIP Access'.",
    "narrative": "Proxy-01 left a list of approved operators. Check whether Vicente appears in the access record.",
    "concept": "Membership Operator (in)",
    "conceptExplanation": "The `in` operator checks membership across collections. It scans an iterable and reveals if the target item exists within it: like searching for a name on a guest list.",
    "hints": [
        "The 'in' operator tests if an element exists inside a collection.",
        "if user in allowlist:"
    ],
    "successStory": "Vicente is on the list. The rule allows access in this example."
},
  "py-cond-09": {
    "title": "Anomaly Detector",
    "description": "Use the '!=' operator. If 'signal' is not equal to 'ERROR', print 'Clean Transmission'.",
    "narrative": "A listener scans the comms channel 24/7. Any transmission that is not explicitly flagged as 'ERROR' is valid for deep packet inspection.",
    "concept": "Inequality Operator (!=)",
    "conceptExplanation": "While `==` tests for equality, `!=` verifies inequality. It is useful for spotting state changes and anomalies.\n\nExample:\nif status != 'offline':\n    print('System active')\n\nThe block only fires if status is not 'offline'.",
    "hints": [
        "The '!=' operator stands for 'not equal to'.",
        "if signal != 'ERROR':",
        "if signal != 'ERROR':\n    print('Clean Transmission')"
    ],
    "successStory": "Clean channel. Receiver confirms no anomalous line noise detected."
},
  "py-cond-10": {
    "title": "Parity Analyzer",
    "description": "Use the modulo operator (%). If 'port' is even, print 'Even Port'. Otherwise, print 'Odd Port'.",
    "narrative": "The System balances throughput by segregating packets across odd and even routing channels. Compute port parity to direct flow.",
    "concept": "Modulo and Parity",
    "conceptExplanation": "The `%` (modulo) operator returns division remainder. 10 % 2 is 0, whereas 11 % 2 is 1.\n\nThis is the idiomatic way to test whether an integer is even (remainder 0) or odd (remainder 1):\nif n % 2 == 0:\n    print('even')",
    "hints": [
        "The % operator returns division remainder. A number is even if 'number % 2' equals 0.",
        "if port % 2 == 0:",
        "if port % 2 == 0:\n    print('Even Port')\nelse:\n    print('Odd Port')"
    ],
    "successStory": "Traffic directed to the even channel. Load balancer logs the transaction."
},
  "py-cond-11": {
    "title": "Exact Hash Comparator",
    "description": "Compare 'received_hash' against 'official_hash'. If identical, print 'Integrity OK'. Python strings are case-sensitive.",
    "narrative": "An encrypted packet has landed. To verify cryptographic authenticity, perform an exact match between the received hash and the server's registered checksum.",
    "concept": "String Comparison",
    "conceptExplanation": "In Python, strings are compared character-by-character using `==` and `!=`. The evaluation is strictly case-sensitive: 'Password' is distinct from 'password'.\n\nThis strict check matters in cryptography and authentication, where one wrong byte invalidates the payload.",
    "hints": [
        "Strings can be compared directly using '=='.",
        "if received_hash == official_hash:"
    ],
    "successStory": "Hashes match. The packet has been authenticated by a trusted source."
},
  "py-cond-12": {
    "title": "Nested Permission Layers",
    "description": "Use nested if statements. If 'authenticated' is True, inspect 'level'. If level is 5, print 'Root Access'. Otherwise, print 'Limited Access'.",
    "narrative": "The mainframe vault features two security barriers: the first validates primary credentials, while the second evaluates clearance tier. Model this defense in depth.",
    "concept": "Nested Conditionals",
    "conceptExplanation": "You can place conditional blocks within other conditionals. The inner `if` is only evaluated when the outer `if` evaluates to True, creating hierarchical decision trees.\n\nBe mindful: excessive nesting impairs readability. Whenever appropriate, prefer compounding conditions with `and` on a single line.",
    "hints": [
        "You can place an 'if' inside the indented block of an outer 'if'.",
        "Each level of nesting requires another level of indentation.",
        "if authenticated:\n    if level == 5:\n        print('Root Access')\n    else:\n        print('Limited Access')"
    ],
    "successStory": "Maximum privileges granted. You have penetrated the inner sanctum of the Central System."
},
  "py-cond-13": {
    "title": "The Barrier That Stops Lia",
    "description": "Gate D-04's rule denies people who should pass and lets through people who should be stopped. Fix the conditions without changing the output: UNLOCKED or DENIED.",
    "narrative": "Lia reached Gate D-04 with the insulin. The reader accepted her badge and the barrier stayed down. Minutes earlier, an unregistered badge went through the same barrier. Proxy-01 pulled the rule that runs at the gate.",
    "concept": "Debugging Conditions",
    "conceptExplanation": "Debugging means finding out why a program does something other than what was expected. The professional path has four steps: (1) reproduce the failure with a known input, (2) compare the actual behavior with the expected one, (3) isolate the responsible line, (4) fix it and test again with several inputs. Condition bugs tend to live at the boundaries: `>` and `>=` only give different results when both sides are equal. Watch out for `not` as well: it only flips the value right after it. When a rule mixes `and` and `or`, use parentheses, because `and` is evaluated before `or`.",
    "hints": [
      "Compare each row of the reading history with the official rule. A condition with and is only true when both parts are; not flips the value that comes right after it.",
      "Both bugs are in the if and elif conditions. Work through Lia's case (level 3) in the first condition and the unregistered badge in the second one.",
      "Level 3 must pass: change > to >=. Medical cargo only counts with a valid badge: remove the not from the elif. Or put everything in a single condition:\nif badge_valid and (level >= 3 or medical_cargo):"
    ],
    "successStory": "Rule fixed. The D-04 barrier opened for Lia, and the unregistered badge is blocked again.",
    "brief": {
      "learningObjectives": [
        "Reproduce a failure from the reading history",
        "Compare expected behavior with actual behavior",
        "Fix a boundary value (> vs >=) and an inverted negation",
        "Validate the fix with many input combinations"
      ],
      "prerequisites": [
        "py-cond-04",
        "py-cond-05",
        "py-cond-06"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "rule",
          "title": "Official D-04 rule",
          "author": "Proxy-01, Packet Validator",
          "text": "1. An invalid badge never passes.\n2. With a valid badge, level 3 or higher passes.\n3. With a valid badge, medical cargo passes at any level."
        },
        {
          "kind": "runs",
          "id": "readings",
          "title": "Latest D-04 readings",
          "columns": [
            "Person",
            "Badge",
            "Level",
            "Medical cargo",
            "Expected",
            "Actual"
          ],
          "rows": [
            {
              "cells": [
                "Lia",
                "valid",
                "3",
                "yes",
                "UNLOCKED",
                "DENIED"
              ],
              "ok": false
            },
            {
              "cells": [
                "Benedito",
                "valid",
                "5",
                "no",
                "UNLOCKED",
                "UNLOCKED"
              ],
              "ok": true
            },
            {
              "cells": [
                "Vicente",
                "valid",
                "2",
                "no",
                "DENIED",
                "DENIED"
              ],
              "ok": true
            },
            {
              "cells": [
                "Unregistered",
                "invalid",
                "0",
                "yes",
                "DENIED",
                "UNLOCKED"
              ],
              "ok": false
            }
          ]
        },
        {
          "kind": "report",
          "id": "lia",
          "title": "Docks radio",
          "author": "Lia",
          "text": "The reader lit green on my badge and the barrier didn't open. On the other side, a cart with no ID went through. The insulin can't stay out of the cooler for long."
        }
      ],
      "checks": {
        "reader-vars": {
          "label": "Reader values preserved",
          "hint": "Don't assign badge_valid, level or medical_cargo: they come from the reader on every pass."
        },
        "lia": {
          "label": "Lia: valid badge, level 3, medical cargo",
          "hint": "Level 3 sits on the rule's boundary. Check whether the comparison includes 3 itself.",
          "review": "comparison operators (> and >=)"
        },
        "benedito": {
          "label": "Benedito: valid badge, level 5"
        },
        "vicente": {
          "label": "Vicente: valid badge, level 2, no medical cargo"
        },
        "intruder": {
          "label": "Unregistered badge with medical cargo",
          "hint": "Medical cargo only counts with a valid badge. Look at what the not is flipping.",
          "review": "the not operator"
        },
        "invalid-badge": {
          "label": "Hidden cases: invalid badges",
          "hint": "No invalid badge may pass, with or without medical cargo.",
          "review": "the and operator"
        },
        "level-boundary": {
          "label": "Hidden cases: level exactly 3",
          "hint": "The boundary value must pass too.",
          "review": "comparison operators (> and >=)"
        },
        "medical-cargo": {
          "label": "Hidden cases: medical cargo at a low level",
          "hint": "A valid badge with medical cargo passes even below level 3.",
          "review": "combining and with or"
        },
        "general": {
          "label": "Hidden cases: remaining combinations"
        }
      },
      "consequence": {
        "title": "Gate D-04 fixed",
        "message": "[D-04] UNLOCKED: Lia, medical cargo · unregistered badges are blocked again"
      },
      "debrief": "There were two bugs. The first was a boundary bug: `level > 3` leaves level 3 out, and the rule says 'level 3 or higher'. Bugs like this show up exactly at the boundary value, which is why professional tests always include the boundary and its neighbors (2, 3 and 4). The second one inverted security: `not badge_valid` unlocked medical cargo precisely to invalid badges. One way to avoid both is to write the rule as one expression that mirrors the official text: `badge_valid and (level >= 3 or medical_cargo)`. The parentheses matter: without them, `and` is evaluated before `or`, and medical cargo would open the barrier for any badge again. Security code also often uses a guard clause: first `if not badge_valid:` prints DENIED, and only then come the other rules. Rejecting early makes the dangerous path explicit. Finally, the check ran your code with 24 different readings, not just Lia's: a fix is only done when it doesn't break the other cases."
    }
  },
  "py-cond-14": {
    "title": "Compact Routing",
    "description": "Use the ternary conditional operator. Assign to the variable 'status' the value 'Online' if 'ping' is less than 100, otherwise 'Offline'. Then, print 'status'.",
    "narrative": "In ultra-low-latency networks, clean and concise code matters. Compress your branching decision into a single line with Python's conditional expression.",
    "concept": "Ternary Operator",
    "conceptExplanation": "Python enables writing an entire if/else construct as a single-line expression when assigning values.\n\nSyntax:\nresult = value_A if condition else value_B\n\nRead as: 'assign value_A if condition is True, else assign value_B'. Handy for simple either/or assignments.",
    "hints": [
        "The syntax is: <true_value> if <condition> else <false_value>",
        "status = 'Online' if ping < 100 else 'Offline'"
    ],
    "successStory": "Low latency verified. The node is online and responding within operational thresholds."
},
  "py-cond-15": {
    "title": "Type Sniffer",
    "description": "Use 'isinstance()' to check if 'value' is of type int. If so, print 'Integer'. Otherwise, print 'Unknown Type'.",
    "narrative": "Unidentified packets arrive through an open socket. Before feeding them to downstream routines, verify payload type to prevent fatal exceptions in the Central System.",
    "concept": "Type Inspection (isinstance)",
    "conceptExplanation": "The `isinstance(object, classinfo)` function returns True if the target matches the specified type. It is the safe, PEP-compliant approach for type validation in Python.\n\nCommon built-in types: int (integer), float (decimal), str (string), list (list), bool (boolean).\n\nUse this to sanitize and validate input payloads before executing type-sensitive operations.",
    "hints": [
        "isinstance() accepts two arguments: the variable and the expected type (int, str, list...).",
        "if isinstance(value, int):"
    ],
    "successStory": "Packet typed successfully. Payload dispatched to arithmetic processing unit."
},
  "py-cond-16": {
    "title": "Command Dispatcher",
    "description": "Use match/case. For 'command' = 'start', print 'Starting'. For 'stop', print 'Stopping'. For 'reboot', print 'Rebooting'. For any other, print 'Unknown Command'.",
    "narrative": "The Central System terminal receives administrative directives. Implement a dispatcher that routes commands to corresponding actions using Python's structural pattern matching.",
    "concept": "Pattern Matching (match/case)",
    "conceptExplanation": "Since Python 3.10, `match/case` lets you compare a value against several patterns, replacing long `if/elif/else` chains.\n\nBasic syntax:\nmatch value:\n    case 'a':\n        ...\n    case 'b':\n        ...\n    case _:\n        ... # default case\n\nThe wildcard underscore `_` acts as a catch-all default branch.",
    "hints": [
        "Syntax: match variable: followed by indented 'case value:' branches.",
        "Use 'case _:' as the fallback default handler.",
        "match command:\n    case 'start':\n        print('Starting')\n    case 'stop':\n        print('Stopping')\n    case 'reboot':\n        print('Rebooting')\n    case _:\n        print('Unknown Command')"
    ],
    "successStory": "Dispatcher operational. The Central System responds to terminal instructions with near-zero latency."
},
  "py-cond-17": {
    "title": "Empty Buffer Detector",
    "description": "In Python, empty lists are considered 'falsy'. If the list 'queue' is empty (without using len()), print 'Buffer Empty'. Otherwise, print 'Buffer Has Data'.",
    "narrative": "Before batch processing, the pipeline must know if tasks await execution. Use Python's truthiness: an empty list evaluates to False.",
    "concept": "Truthy and Falsy Values",
    "conceptExplanation": "In Python, various empty values evaluate as falsy in boolean contexts: 0, '', [], {}, None, and False. Everything else evaluates as truthy. This allows clean, idiomatic idioms like `if not queue:` instead of verbose checks like `if len(queue) == 0:`.",
    "hints": [
        "An empty list [] is Falsy. Simply check 'if not queue:' to detect an empty buffer.",
        "if not queue:\n    print('Buffer Empty')\nelse:\n    print('Buffer Has Data')"
    ],
    "successStory": "Buffer verified empty. The CPU idles cleanly without wasting processing cycles."
},
  "py-cond-18": {
    "title": "Missing Signal Verification (is None)",
    "description": "Use 'is None' to check if 'answer' is missing (is None). If so, print 'No Response'. Otherwise, print its value.",
    "narrative": "A remote telemetry sensor dropped connection. Detect the 'None' state using the identity operator rather than equality.",
    "concept": "Identity Operator (is)",
    "conceptExplanation": "'is' checks object identity (whether both sides reference the exact same memory address), whereas '==' checks equality of values. Singletons like None, True, and False should always be compared using 'is'/'is not' as mandated by PEP 8.",
    "hints": [
        "By convention, singleton checks with None use 'is' and 'is not', never '==' or '!='.",
        "if answer is None:"
    ],
    "successStory": "Missing signal detected. Rescheduling polling request to remote sensor."
},
  "py-cond-19": {
    "title": "Exclusion List (not in)",
    "description": "Check if 'ip' is NOT in the list 'banned_ips' using 'not in'. If not present, print 'Connection Allowed'.",
    "narrative": "Before accepting an inbound socket connection, confirm that the source IP does not appear on the firewall's blacklist.",
    "concept": "Negative Membership (not in)",
    "conceptExplanation": "'not in' is the counterpart of 'in': it returns True if an element does not belong to a collection. While equivalent to 'not (x in list)', it is significantly more readable and idiomatic.",
    "hints": [
        "The 'not in' operator checks whether an item is absent from a collection.",
        "if ip not in banned_ips:"
    ],
    "successStory": "IP not on blacklist. Packet forwarded to next verification stage."
},
  "py-cond-20": {
    "title": "Command Normalization",
    "description": "Compare 'command' against 'EXIT' case-insensitively using .lower(). If equivalent, print 'Exiting'.",
    "narrative": "Fatigued operators enter keystrokes erratically. Standardize input casing before evaluating: 'exit', 'Exit', and 'EXIT' must all trigger the shutdown handler.",
    "concept": "Case-Insensitive Comparison",
    "conceptExplanation": "To perform case-insensitive comparisons, normalize both sides using .lower() or .upper(). This is standard procedure for handling user input, terminal commands, and external network payloads.",
    "hints": [
        "Use 'command.lower() == \"exit\"' for case-insensitive matching.",
        "if command.lower() == 'exit':"
    ],
    "successStory": "Command identified regardless of casing. Session terminating gracefully."
},
  "py-cond-21": {
    "title": "Boolean Conversion",
    "description": "Use bool() to convert the value 'value' (an empty string) and print the result. Next, do the same with 'other' (the string 'ok'). Expected output: False / True.",
    "narrative": "To determine if a payload field was populated, explicitly cast it to a boolean flag. Empty strings become False; populated strings become True.",
    "concept": "bool() Built-in Function",
    "conceptExplanation": "The bool() function casts any value to a boolean according to Python's truth value testing rules. Useful when you need to log or store an explicit True/False flag. Note: bool(0) → False, bool(1) → True, bool([]) → False.",
    "hints": [
        "bool('') evaluates to False; bool('text') evaluates to True following truthy/falsy rules.",
        "print(bool(value))\nprint(bool(other))"
    ],
    "successStory": "Explicit conversion executed. Boolean flags ready for serialization."
},
  "py-cond-22": {
    "title": "At Least One Alert (any)",
    "description": "The list 'alerts' contains boolean values from grid sensors. Use any() to check if AT LEAST ONE sensor triggered. If so, print 'Alert Active'.",
    "narrative": "If any perimeter sensor flags an intrusion, the defensive lockdown must engage immediately. Sweep all sensors simultaneously using any().",
    "concept": "any() Function",
    "conceptExplanation": "any(iterable) functions as a collective 'OR' gate: it evaluates to True if any element in the collection is truthy. Far cleaner than chaining 'a or b or c'. Pair with generator expressions for complex conditions: any(x > 100 for x in values).",
    "hints": [
        "any(iterable) returns True if at least one item evaluates to truthy.",
        "if any(alerts):\n    print('Alert Active')"
    ],
    "successStory": "Sensor 3 triggered. Defense protocol activated across all perimeter nodes."
},
  "py-cond-23": {
    "title": "All Sensors OK (all)",
    "description": "The list 'checks' contains the status flags of critical systems. Use all() to confirm that ALL systems are operational. If so, print 'System Ready'. Otherwise, print 'Failure Detected'.",
    "narrative": "Before initiating payload injection, EVERY subsystem must report green simultaneously. Check every item with all().",
    "concept": "all() Function",
    "conceptExplanation": "all(iterable) functions as a collective 'AND' gate: returning True only if every element in the collection is truthy. Note: an empty iterable returns True (vacuous truth). Keep this edge case in mind.",
    "hints": [
        "all(iterable) returns True only if EVERY item evaluates to truthy.",
        "if all(checks):\n    print('System Ready')\nelse:\n    print('Failure Detected')"
    ],
    "successStory": "All subsystems report green. Authorization granted for next operational phase."
},
  "py-cond-24": {
    "title": "Temperature Threshold",
    "description": "Given 'temperature', use if/elif/else. If > 80 print 'CRITICAL'. If between 50 and 80 (inclusive) print 'HIGH'. If between 20 and 49 print 'NORMAL'. Otherwise, print 'LOW'.",
    "narrative": "The reactor operates across strict thermal thresholds. Classify the telemetry reading into the proper operational band to trigger correct coolant pumps.",
    "concept": "Chained elif Thresholds",
    "conceptExplanation": "When categorizing values across numeric ranges, chain elif blocks in monotonic order (descending or ascending). Since prior conditions filter out preceding bands, each elif only needs to evaluate one boundary.",
    "hints": [
        "Remember that an elif branch only executes if previous conditions failed: chaining ranges is straightforward.",
        "if temperature > 80:\n    print('CRITICAL')\nelif temperature >= 50:\n    print('HIGH')\nelif temperature >= 20:\n    print('NORMAL')\nelse:\n    print('LOW')"
    ],
    "successStory": "Temperature classified as HIGH. Preventative cooling protocol activated."
},
  "py-cond-25": {
    "title": "Telemetry Peak",
    "description": "Given 'readings = [12, 89, 34, 67, 91, 23]', use max() to find the highest value. If it exceeds 80, print 'PICO_PERIGOSO followed by a space and the value'. Expected output: 'DANGEROUS_PEAK 91'.",
    "narrative": "Telemetry streams log dozens of sensor readings every second. Pinpoint the burst peak and raise an alert if it breaches safe limits.",
    "concept": "max/min in Decision Making",
    "conceptExplanation": "max() and min() are built-in functions accepting any iterable. Combined with conditionals, they enable evaluations over extremes without writing manual loop logic. They also accept key= functions for custom metrics.",
    "hints": [
        "max(list) returns the maximum value. Use this expression inside your if statement.",
        "peak = max(readings)\nif peak > 80:\n    print(f'DANGEROUS_PEAK {peak}')"
    ],
    "successStory": "Peak 91 isolated and flagged as dangerous. Incident response team alerted."
},
  "py-cond-26": {
    "title": "Inline Capture (Walrus)",
    "description": "Use the walrus operator ':=' to assign 'len(data)' to the variable 'n' directly within the if condition. If n > 5, print f'Packets:{n}'. Expected output: 'Packets:7'.",
    "narrative": "Keep it short: evaluate and assign the packet buffer count in a single expression. The walrus operator cuts redundancy in intermediate calculations.",
    "concept": "Walrus Operator (:=)",
    "conceptExplanation": "Introduced in Python 3.8, the assignment expression ':=' allows assigning and evaluating within the same expression. Helpful when the calculated value is needed both in the conditional check and inside the body.",
    "hints": [
        "Syntax: if (variable := expression) condition:",
        "if (n := len(data)) > 5:\n    print(f'Packets:{n}')"
    ],
    "successStory": "Inline assignment successful. Denser code with clear intent."
},
  "py-cond-27": {
    "title": "Match with Guard Clause",
    "description": "Use match/case with a guard (if inside case). Given 'status_code = 200', if 200 with guard 'if status_code < 300', print 'OK'. If 500+, print 'SERVER_ERROR'. Otherwise, print 'OTHER'.",
    "narrative": "HTTP status codes span semantic ranges. Combine pattern matching with guards to categorize status bands cleanly without nested elif statements.",
    "concept": "Match with Guard",
    "conceptExplanation": "In pattern matching, you can append an 'if' clause after a pattern (called a 'guard') to refine when the case fires. Useful for sorting numeric values into ranges.",
    "hints": [
        "Syntax: case value if extra_condition:",
        "match status_code:\n    case n if n < 300:\n        print('OK')\n    case n if n >= 500:\n        print('SERVER_ERROR')\n    case _:\n        print('OTHER')"
    ],
    "successStory": "Status code 200 classified as successful. HTTP flow proceeds normally."
},
  "py-cond-28": {
    "title": "Match Multiple Patterns",
    "description": "Use match/case with the '|' operator to combine patterns. For 'method' = 'GET' OR 'HEAD', print 'read'. For 'POST' OR 'PUT' OR 'PATCH', print 'write'. Otherwise, print 'other'.",
    "narrative": "HTTP verbs group into operational families. Use alternate pattern syntax to handle multiple verbs within shared handler blocks.",
    "concept": "Match with OR (|)",
    "conceptExplanation": "The '|' symbol within a case pattern allows grouping multiple candidate values that share identical handling. Far cleaner than repeating blocks across multiple cases.",
    "hints": [
        "case 'A' | 'B': groups values that trigger the same execution block.",
        "match method:\n    case 'GET' | 'HEAD':\n        print('read')\n    case 'POST' | 'PUT' | 'PATCH':\n        print('write')\n    case _:\n        print('other')"
    ],
    "successStory": "Verb classified as write operation. Enhanced payload validation enabled."
},
  "py-cond-29": {
    "title": "Defensive Short-Circuit",
    "description": "Print 'user' IF it is not None AND has more than 3 characters. Use 'and' for short-circuit evaluation (the second check only runs if the first passes). Expected output: 'admin'.",
    "narrative": "To prevent an AttributeError when invoking len() on None, chain your checks defensively. Python evaluates 'and' left-to-right and halts on the first False.",
    "concept": "Short-Circuit Evaluation",
    "conceptExplanation": "Logical 'and' and 'or' operators evaluate lazily from left to right. In 'A and B', if A is False, B is never evaluated. In 'A or B', if A is True, B is never evaluated. Use this for defensive gating.",
    "hints": [
        "In 'A and B', if A is False, B is never evaluated: preventing errors in B.",
        "if user is not None and len(user) > 3:\n    print(user)"
    ],
    "successStory": "Chained validation executed without raising an exception. Operator authenticated with full defense."
},
  "py-cond-30": {
    "title": "Protocol Identifier",
    "description": "Given 'url', use .startswith() to detect the protocol. If it starts with 'https://', print 'SECURE'. If with 'http://', print 'INSECURE'. Otherwise, print 'UNKNOWN'.",
    "narrative": "The ingress scanner must determine how to handle each target URL: secure connections route to an encrypted tunnel, insecure ones to an inspection sandbox.",
    "concept": "startswith / endswith",
    "conceptExplanation": "str.startswith(prefix) and str.endswith(suffix) return booleans testing the beginning or end of a string. Far more idiomatic and safe than manual slicing ('s[:5] == \"https\"'). They also accept tuples to test multiple prefixes: `url.startswith((\"http://\", \"https://\"))`.",
    "hints": [
        "Order matters: test 'https://' BEFORE 'http://' (otherwise the latter would match first if tested improperly).",
        "if url.startswith('https://'):\n    print('SECURE')\nelif url.startswith('http://'):\n    print('INSECURE')\nelse:\n    print('UNKNOWN')"
    ],
    "successStory": "URL classified as secure. Encrypted pipeline activated for this session."
},
};
