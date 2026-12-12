import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_1A: Record<string, LocalizedChallengeFields> = {
  "py-01": {
    "title": "Calling the Docks",
    "description": "Use print() to transmit 'Docks, do you copy?' from Terminal Alpha.",
    "narrative": "The Docks radio went quiet when the gate locked. Send a test call to find out if Lia can still hear you.",
    "starterCode": "# Write your first message\n",
    "concept": "Output Command (print)",
    "conceptExplanation": "Use `print()` to write a message to the terminal. Put text in quotes.\n\n```python\nprint(\"Docks, do you copy?\")\n```\n\n```text\nDocks, do you copy?\n```",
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
    "conceptExplanation": "An assignment binds a value to a name. Refer to the name to retrieve the value later.\n\n```python\nstation = \"Alpha\"\nprint(station)\n```\n\n```text\nAlpha\n```",
    "hints": [
        "Variables are memory allocations: name = value.",
        "To display the data, pass the variable name to print() without quotes.",
        "name = 'D-04'\nprint(name)"
    ],
    "successStory": "D-04, that's it. I want to know who ordered that gate shut. The clinic is counting on this delivery."
},
  "py-03": {
    "title": "Thread Synchronization",
    "description": "The variable a has the value 5, and b has the value 10. Print the sum of these two values.",
    "narrative": "Two encrypted processing packets have arrived at your thread. Sum their numeric payloads to generate the access key for the next Node.",
    "concept": "Arithmetic Processing (Operators)",
    "conceptExplanation": "Between numbers, + adds the two values. You can store the result in another variable.\n\n```python\ntotal = 12 + 8\nprint(total)\n```\n\n```text\n20\n```",
    "hints": [
        "Use the + operator to add integer values.",
        "The result of the sum should be passed inside print().",
        "print(a + b)"
    ],
    "successStory": "The sum is 15. The terminal accepted it and unlocked the next command."
},
  "py-04": {
    "title": "Protocol Fusion",
    "description": "Concatenate the variable 'base' with the variable 'version' and print the result. The expected result is 'Python3'.",
    "narrative": "To upgrade your intrusion software, you must merge the software name with the version number into a single command string.",
    "concept": "String Concatenation",
    "conceptExplanation": "The + operator joins two strings in order. Include a space in one string if you need a separator.\n\n```python\nprint(\"Terminal \" + \"Alpha\")\n```\n\n```text\nTerminal Alpha\n```",
    "hints": [
        "You can join two strings using the + operator.",
        "Example: 'Cyber' + 'Punk' results in 'CyberPunk'.",
        "print(base + version)"
    ],
    "successStory": "Name and version are now a single command. The terminal recognized the program."
},
  "py-05": {
    "title": "Payload Analysis",
    "description": "Discover the type of the variable 'cargo' using the type() function and print the result.",
    "narrative": "Before processing an intercepted packet, you must identify whether it contains raw text (str) or numeric data (int). Run the system's type scanner.",
    "concept": "Data Types",
    "conceptExplanation": "`type()` reports the class of a value. A number written in quotes has type str.\n\n```python\nprint(type(\"28\"))\n```\n\n```text\n<class 'str'>\n```",
    "hints": [
        "The type(variable) function returns the data type.",
        "Remember to wrap type() inside a print() call to see the output.",
        "print(type(cargo))"
    ],
    "successStory": "It's an int, a whole number. Now we know how to handle this data."
},
  "py-06": {
    "title": "Digital Handshake",
    "description": "Use the input() function to prompt for the user's name and print 'Hello, ' followed by the typed name.",
    "narrative": "Terminal Alpha can still read the Docks intake log. Make the script greet the name it receives in the test.",
    "concept": "Data Input (input)",
    "conceptExplanation": "`input()` displays a prompt and returns the typed line as a string. Store the return value to use it later.\n\n```python\nsector = input(\"Sector: \")\nprint(sector)\n```",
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
    "conceptExplanation": "In an f-string, Python evaluates what's inside each pair of braces and inserts the result into the text.\n\n```python\ngate = \"D-07\"\nprint(f\"Gate {gate}\")\n```\n\n```text\nGate D-07\n```",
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
    "conceptExplanation": "`int()` converts a string that represents an integer. After conversion, addition is numeric.\n\n```python\nprint(int(\"24\") + 3)\n```\n\n```text\n27\n```",
    "hints": [
        "Use int(variable) to convert a string into an integer.",
        "You cannot add a string and a number without converting first.",
        "number = int(text)\nprint(number + 10)"
    ],
    "successStory": "The text is a number now. We can do math with it."
},
  "py-09": {
    "title": "The Remainder Operator",
    "description": "Calculate the remainder of dividing 17 by 3 using the '%' operator and print the result.",
    "narrative": "In cryptography, modulo division is fundamental for generating keys. Extract what 'remains' from this data packet.",
    "concept": "Modulo Operator (%)",
    "conceptExplanation": "The % operator returns the remainder. A remainder of zero means the division was exact.\n\n```python\nprint(14 % 4)\n```\n\n```text\n2\n```",
    "hints": [
        "The % operator returns the remainder of division.",
        "17 % 3 means: what remains after dividing 17 by 3?",
        "print(17 % 3)"
    ],
    "successStory": "That's the remainder of the division. We'll use it to build the next key."
},
  "py-10": {
    "title": "Floor Division",
    "description": "Divide 25 by 4 with the // operator and print the result.",
    "narrative": "The terminal needs to count how many complete blocks of 4 units fit into a 25-unit packet.",
    "concept": "Floor Division (//)",
    "conceptExplanation": "// rounds the quotient down. With negative integers, it goes toward the smaller integer.\n\n```python\nprint(-9 // 4)\n```\n\n```text\n-3\n```",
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
    "conceptExplanation": "In base ** exponent, the number on the right gives the power. The two asterisks form one operator.\n\n```python\nprint(3 ** 4)\n```\n\n```text\n81\n```",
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
    "conceptExplanation": "== compares values and produces True or False. Assignment uses a single = sign.\n\n```python\nprint(\"online\" == \"offline\")\n```\n\n```text\nFalse\n```",
    "hints": [
        "Use the equality operator == to compare two values.",
        "Do not confuse = (assignment) with == (comparison).",
        "print(password == 'admin123')"
    ],
    "successStory": "The terminal answered with True or False, nothing in between. That's how it decides whether a password gets through."
},
  "py-13": {
    "title": "Port Swap",
    "description": "The variables 'p1' and 'p2' represent network ports. Swap the values of p1 and p2 in a single line and print: 'p1: [value], p2: [value]'.",
    "narrative": "To evade CorpHQ's packet sniffer, swiftly swap your ingress and egress ports in the connection buffer.",
    "concept": "Multiple Assignment",
    "conceptExplanation": "Python evaluates the values on the right before assignment. This lets you swap two names in one line.\n\n```python\nleft, right = 1, 8\nleft, right = right, left\nprint(left, right)\n```\n\n```text\n8 1\n```",
    "hints": [
        "In Python, you can write: a, b = b, a.",
        "Use an f-string for the final print statement."
    ],
    "successStory": "Input and output swapped places. CorpHQ's tracker lost our trail."
},
  "py-14": {
    "title": "Payload Rounding",
    "description": "The variable 'fluxo' contains the value 3.14159. Print this value rounded to 2 decimal places using the round() function.",
    "narrative": "Precision telemetry sensors are flooding our buffer with excessive decimal places. Normalize the readout.",
    "concept": "round() Function",
    "conceptExplanation": "round(value, digits) rounds the number. Use string formatting when you need a fixed number of displayed digits.\n\n```python\nprint(round(6.789, 2))\n```\n\n```text\n6.79\n```",
    "hints": [
        "The round(number, decimals) function handles rounding."
    ],
    "successStory": "Reading rounded. Now the number fits the log and is easy to read."
},
  "py-15": {
    "title": "Length Meter",
    "description": "Use the len() function to measure the length of the variable 'hash_key' and print the result.",
    "narrative": "The log shows an identifier as text. Count its characters to check its length.",
    "concept": "String Length (len)",
    "conceptExplanation": "`len()` counts the characters in a string, including spaces. Check the length when validating an identifier.\n\n```python\nprint(len(\"D 07\"))\n```\n\n```text\n4\n```",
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
    "conceptExplanation": ".`upper()` returns a new string with uppercase letters. Digits and punctuation are preserved.\n\n```python\nprint(\"sector 7\".upper())\n```\n\n```text\nSECTOR 7\n```",
    "hints": [
        "String methods are called with a dot after the variable: text.upper()."
    ],
    "successStory": "Command sent in uppercase. The old server understood."
},
  "py-17": {
    "title": "User Normalization",
    "description": "The variable 'login' contains 'AdMiN'. Print the login in all lowercase using .lower().",
    "narrative": "The authentication server is case-sensitive. Normalize the login credentials to lowercase to avoid authentication rejection.",
    "concept": ".lower() Method",
    "conceptExplanation": ".`lower()` returns a lowercase string. Use the result to compare inputs typed with different capitalization.\n\n```python\nprint(\"ReLaY\".lower())\n```\n\n```text\nrelay\n```",
    "hints": [
        "Use login.lower()."
    ],
    "successStory": "Login in lowercase. Now the system recognizes the user however they typed it."
},
  "py-18": {
    "title": "Dynamic Obfuscation",
    "description": "The variable 'ip' contains '10.0.0.1'. Use .replace('.', '[dot]') to obfuscate the IP and print the result.",
    "narrative": "The Docks report needs to display the address as plain text without creating a clickable link. Replace dots with [dot].",
    "concept": ".replace() Method",
    "conceptExplanation": ".replace(old, new) replaces occurrences of a substring and returns a string. The original is still available.\n\n```python\nprint(\"zone-A\".replace(\"-\", \"/\"))\n```\n\n```text\nzone/A\n```",
    "hints": [
        "The syntax is: text.replace('old', 'new')."
    ],
    "successStory": "The address now shows as plain text in the Docks report. Nobody will click it by mistake."
},
  "py-19": {
    "title": "Buffer Purge",
    "description": "The variable 'value' contains extra spaces: '   secret_password   '. Strip these spaces using .strip() and print the result.",
    "narrative": "User inputs frequently introduce invisible trailing whitespace. Clean both ends of the buffer before execution.",
    "concept": ".strip() Method",
    "conceptExplanation": ".`strip()` removes whitespace from both ends. Spaces between words remain part of the text.\n\n```python\nprint(\"  data gate  \".strip())\n```\n\n```text\ndata gate\n```",
    "hints": [
        "The .strip() method trims whitespace from the start and end of a string."
    ],
    "successStory": "The extra spaces at the ends are gone. The text came through clean."
},
  "py-20": {
    "title": "Slicing: Magic Header",
    "description": "The variable 'file_name' contains 'MZ_executable.exe'. Print only the first 2 characters using slicing [start:end].",
    "narrative": "In malware triage, the 'MZ' magic bytes identify a Windows executable binary. Isolate the first two bytes of the signature.",
    "concept": "String Slicing",
    "conceptExplanation": "The slice [start:end] starts at the first index and stops before the last index. Indexing starts at 0.\n\n```python\nprint(\"ZONE-07\"[:4])\n```\n\n```text\nZONE\n```",
    "hints": [
        "Use file_name[0:2] or simply file_name[:2]."
    ],
    "successStory": "The file starts with 'MZ'. That means it's a program, not a document. Better not open it."
},
  "py-21": {
    "title": "Slicing: Hidden Extension",
    "description": "The variable 'payload' contains 'cute_image.jpg.exe'. Print only the last 4 characters to reveal the true file extension.",
    "narrative": "Adversaries rely on double extensions to deceive end-users. Use negative indexing to slice only the trailing extension.",
    "concept": "Negative Slicing",
    "conceptExplanation": "A negative index counts from the end. Index -1 is the last character. A slice with no end continues to the end.\n\n```python\nprint(\"sample.csv\"[-3:])\n```\n\n```text\ncsv\n```",
    "hints": [
        "Negative indices count backwards from the end. Use payload[-4:]."
    ],
    "successStory": "The end of the name gave the trick away. It looked like an image, but it's a program."
},
  "py-22": {
    "title": "Frequency Analysis",
    "description": "The variable 'log' contains a sequence of system events. Print how many times the word 'ERROR' appears using .count().",
    "narrative": "A denial-of-service attack generates bursts of repeated errors. Tally the error occurrences in the event stream.",
    "concept": ".count() Method",
    "conceptExplanation": ".`count()` counts non-overlapping occurrences of a substring. Letter case matters.\n\n```python\nprint(\"up down up\".count(\"up\"))\n```\n\n```text\n2\n```",
    "hints": [
        "The method log.count('word') counts occurrences of that substring."
    ],
    "successStory": "I counted how many times the error shows up in the log. Too many to be chance. Someone is flooding the system."
},
  "py-23": {
    "title": "Signature Search",
    "description": "The variable 'memory' contains mixed system data. Find the numeric index where the word 'root' begins using .find().",
    "narrative": "To inject shellcode, we need the exact memory address offset where the admin signature is stored.",
    "concept": ".find() Method",
    "conceptExplanation": ".`find()` returns the starting index of the first match. It returns -1 when the substring is absent.\n\n```python\nprint(\"gate=07\".find(\"=\"))\n```\n\n```text\n4\n```",
    "hints": [
        "memory.find('root') returns the starting index of the word."
    ],
    "successStory": "I found where 'root' begins. Now we know where the admin access sits in that text."
},
  "py-24": {
    "title": "Packet Splitting",
    "description": "The variable 'connection' is '192.168.0.1:8080'. Use .split(':') to dissect it and store in two variables: 'ip' and 'port'. Print the ip.",
    "narrative": "Network sockets bundle IP and Port separated by a colon ':'. Split these components to route your exploit to the correct port.",
    "concept": ".split() Method",
    "conceptExplanation": ".split(separator) returns a list of pieces. Unpack the list when you know how many pieces to expect.\n\n```python\nkey, value = \"gate=07\".split(\"=\")\nprint(value)\n```\n\n```text\n07\n```",
    "hints": [
        "You can unpack: ip, port = connection.split(':')"
    ],
    "successStory": "Address and port are split apart. Now we know where to send the connection."
},
  "py-25": {
    "title": "Terminal Alpha Overload",
    "description": "input() receives a string containing '  1024  '. 1. Strip whitespace with .strip(). 2. Convert to integer. 3. Multiply by 2. 4. Print with an f-string: 'Max Load: [result]'.",
    "narrative": "This is the ultimate trial of Terminal Alpha. Intercept the firewall's dirty payload, filter interference, double raw capacity, and feed it into the core.",
    "concept": "Method Chaining & Advanced Formatting",
    "conceptExplanation": "Each step uses the previous result. Clean the text, convert it to a number, then do the arithmetic.\n\n```python\nunits = int(\"  21  \".strip())\nprint(f\"Total: {units + 4}\")\n```\n\n```text\nTotal: 25\n```",
    "hints": [
        "You can chain methods: value = int(input().strip())",
        "Then simply print f'Max Load: {value * 2}'"
    ],
    "successStory": "The terminal accepted the cleaned, doubled load. CorpHQ's defenses reacted, but they haven't found us yet. Keep going."
},
  "py-26": {
    "title": "Header Decipherer",
    "description": "The system receives a packet formatted as 'PKT-99-DATA'. Use slicing to extract the number '99', convert it to an integer, add 1, and print: 'Next Packet: PKT-[result]'.",
    "narrative": "To maintain synchronization with the Core, you must predict the ID of the incoming packet. Extract the current ID and compute its successor.",
    "concept": "Data Extraction and Manipulation",
    "conceptExplanation": "Check the field boundaries before converting. A slice returns text even when it contains only digits.\n\n```python\nreading = int(\"R-18-A\"[2:4])\nprint(reading - 2)\n```\n\n```text\n16\n```",
    "hints": [
        "The number 99 lies between indices 4 and 6: packet[4:6].",
        "Use int() to convert and an f-string for the final print."
    ],
    "successStory": "The next packet is number 100. If it arrives out of order, we'll notice."
},
  "py-27": {
    "title": "Terminal Log Sanitization",
    "description": "The variable 'raw_log' contains '  error:failure:critical  '. Strip spaces, replace ':' with ' > ', convert to UPPERCASE, and print the result.",
    "narrative": "Raw system logs are messy. Transform the raw trace into an operational report for your analyst unit.",
    "concept": "Method Chaining",
    "conceptExplanation": "Each method in a chain runs on the previous result. Read the calls from left to right.\n\n```python\nprint(\"  ok/ready  \".strip().replace(\"/\", \" \").upper())\n```\n\n```text\nOK READY\n```",
    "hints": [
        "You can chain the methods: log.strip().replace(':', ' > ').upper()"
    ],
    "successStory": "The log is readable now. Anyone on the crew can see how serious the failure is."
},
  "py-28": {
    "title": "Metadata Extractor",
    "description": "The variable 'meta' is 'FILE_NAME:system.exe'. Use .find() to locate the ':' and slicing to extract only the filename. Print: 'File: [name], Size: [name_length]'.",
    "narrative": "Before injecting code, we must isolate the target binary's name and calculate its digital footprint.",
    "concept": "Dynamic Substring Positioning",
    "conceptExplanation": "Use the separator position to extract fields of varying lengths. Check for -1 from .`find()` before slicing.\n\n```python\nrecord = \"level=debug\"\nposition = record.find(\"=\")\nif position != -1:\n    print(record[position + 1:])\n```\n\n```text\ndebug\n```",
    "hints": [
        "pos = meta.find(':') followed by name = meta[pos+1:]"
    ],
    "successStory": "The file is called system.exe. I saved its name and length so we'll notice if someone swaps it."
},
  "py-29": {
    "title": "Port Knocking",
    "description": "input() receives '10.0.0.1,8000'. Use .split(',') to separate the IP from the port. Convert the port to an int, add 1, and print the destination: 'Accessing 10.0.0.1 on port 8001'.",
    "narrative": "Port knocking is a stealth technique where you probe a sequence of closed ports to trigger a firewall bypass rule. Calculate the next port hop.",
    "concept": "Unpacking and Arithmetic",
    "conceptExplanation": "Fields returned by .`split()` are strings. Convert the field you'll use in arithmetic.\n\n```python\nname, quantity = \"gauze,12\".split(\",\")\nprint(int(quantity) - 2)\n```\n\n```text\n10\n```",
    "hints": [
        "ip, port = info.split(',')"
    ],
    "successStory": "Port 8001, next in the sequence. The system opened a passage for a few seconds."
},
  "py-30": {
    "title": "Terminal Alpha: Final Protocol",
    "description": "Final Challenge: input() receives ' user:ADMIN_V1 '. 1. Strip outer whitespace. 2. Split into two variables using ':'. 3. Convert value to lowercase. 4. Print: 'User: [value], ID: [value_length]'.",
    "narrative": "You've reached Terminal Alpha's last lock. Every skill you learned here will now be needed to generate the final access token.",
    "concept": "Variable and String Mastery",
    "conceptExplanation": "Break parsing into steps so you can inspect intermediate values. Use `len()` on the final normalized field.\n\n```python\nrecord = \" ID=ROOM_5 \".strip()\n_, value = record.split(\"=\")\nprint(len(value.lower()))\n```\n\n```text\n6\n```",
    "hints": [
        "Combine strip(), split(':'), and lower().",
        "Remember: prefix, value = user_input.strip().split(':')"
    ],
    "successStory": "Credential read. Terminal Alpha is responding again, and the way to the next sector is open."
},
  "py-cond-01": {
    introStory: "Proxy-01 decides which requests get through here. He showed me the rule that blocked Lia's request. To find the flaw, first learn how he decides: with if.",
    "title": "Access Firewall",
    "description": "Use an if statement to check if age is greater than or equal to 18. If so, print 'Access Granted'.",
    "narrative": "A primary firewall protects internal server clusters. Only connections carrying a valid 'Access Age' token may pass. Construct the validation script.",
    "concept": "The 'if' Logical Gate",
    "conceptExplanation": "An if block runs when its condition is true. Indentation marks the block.\n\n```python\nstock = 4\nif stock > 0:\n    print(\"Available\")\n```\n\n```text\nAvailable\n```",
    "hints": [
        "The structure begins with if condition: followed by a newline.",
        "The print call must be indented to belong to the if block.",
        "if age >= 18:\n    print('Access Granted')"
    ],
    "successStory": "That's the simplest rule I use: if the condition is true, it passes. You just wrote your first one."
},
  "py-cond-02": {
    "title": "Power Management",
    "description": "Use if and else. If energy is greater than 50, print 'Run'. Otherwise, print 'Rest'.",
    "narrative": "To optimize Node execution, you must balance power draw. If battery levels are high, the system accelerates; if low, it initiates hibernation.",
    "concept": "Branching Paths (if/else)",
    "conceptExplanation": "if and else choose one of two blocks. Use else for the case where the condition is false.\n\n```python\nbattery = 15\nif battery >= 30:\n    print(\"Ready\")\nelse:\n    print(\"Charge\")\n```\n\n```text\nCharge\n```",
    "hints": [
        "The else clause does not take a new condition.",
        "Ensure consistent indentation in both branches.",
        "if energy > 50:\n    print('Run')\nelse:\n    print('Rest')"
    ],
    "successStory": "With if and else, there's always an answer. No case is left without a decision."
},
  "py-cond-03": {
    "title": "Multi-Layer Access Levels",
    "description": "Use if and elif. If 'level' is 1, print 'Low Access'. If 2, print 'Medium Access'. If 3, print 'High Access'.",
    "narrative": "The security perimeter is tiered into multiple clearance strata. Inspect your clearance token level to unlock the matching gateway.",
    "concept": "Sequential Branching (elif)",
    "conceptExplanation": "elif checks another condition after the earlier ones fail. Only the first true block runs.\n\n```python\nlevel = 2\nif level == 0:\n    print(\"Idle\")\nelif level == 2:\n    print(\"Review\")\n```\n\n```text\nReview\n```",
    "hints": [
        "Use elif to test a secondary condition when preceding ones evaluate to False.",
        "You can chain multiple elif statements between if and else.",
        "if level == 1:\n    print('Low Access')\nelif level == 2:\n    print('Medium Access')"
    ],
    "successStory": "Each access level landed in the right tier. That's how I decide who sees what."
},
  "py-cond-04": {
    "title": "Two-Factor Verification",
    "description": "Use the 'and' operator in an if statement. If 'has_token' is True AND 'has_pass' is True, print 'System Unlocked'.",
    "narrative": "Opening this gate takes more than a security token; the master passphrase is also required. Verify that both prerequisites are fulfilled.",
    "concept": "Logical Conjunction (and)",
    "conceptExplanation": "and requires both conditions to be true. If the first fails, the second is skipped.\n\n```python\nprint(6 > 0 and 6 < 10)\n```\n\n```text\nTrue\n```",
    "hints": [
        "The 'and' operator evaluates to True only if BOTH sides are True.",
        "Syntax: if condicao1 and condicao2:",
        "if has_token and has_pass:\n    print('System Unlocked')"
    ],
    "successStory": "Token and password, both together. With 'and', missing either one is enough to block."
},
  "py-cond-05": {
    "title": "Redundancy Protocol",
    "description": "Use the 'or' operator. If 'server_a' is True OR 'server_b' is True, print 'Stable Connection'.",
    "narrative": "To maintain system uptime, at least one of our failover server clusters must remain active. Verify high-availability network health.",
    "concept": "Logical Disjunction (or)",
    "conceptExplanation": "or accepts either condition. Python can stop as soon as it encounters a true value.\n\n```python\nprint(False or True)\n```\n\n```text\nTrue\n```",
    "hints": [
        "The 'or' operator returns True if AT LEAST ONE side evaluates to True.",
        "if server_a or server_b:"
    ],
    "successStory": "One server up is enough to keep the connection going. With 'or', one is all it takes."
},
  "py-cond-06": {
    "title": "Logic Inversion",
    "description": "Use the 'not' operator. If there is NO 'virus', print 'System Clean'.",
    "narrative": "Sometimes the sharpest defense is verifying the absence of hostile signatures. Invert scanner logic to confirm filesystem integrity.",
    "concept": "Logical Negation (not)",
    "conceptExplanation": "not negates the truth value of an expression. It can become True when a collection is empty.\n\n```python\nprint(not [])\n```\n\n```text\nTrue\n```",
    "hints": [
        "The 'not' operator flips boolean polarity: not True becomes False.",
        "if not virus:"
    ],
    "successStory": "No virus, clean system. 'not' flips the question. A rule flipped by accident can block the wrong person."
},
  "py-cond-07": {
    "title": "Port Range Scanner",
    "description": "Check if 'port' is between 1024 and 65535 (inclusive). If so, print 'User Port'.",
    "narrative": "System ports are segmented into distinct tiers. Upper ranges are reserved for userland processes. Determine if packet ingress originates from these ports.",
    "concept": "Chained Comparisons",
    "conceptExplanation": "In start <= value <= end, Python checks both bounds. <= includes the boundary.\n\n```python\nprint(1 <= 5 <= 5)\n```\n\n```text\nTrue\n```",
    "hints": [
        "You can combine conditions with 'and' or use chained syntax: min <= x <= max.",
        "if port >= 1024 and port <= 65535:"
    ],
    "successStory": "The port is in the high range, which belongs to user applications. It can go through."
},
  "py-cond-08": {
    "title": "Access Whitelist",
    "description": "Check if 'user' is present in the list 'allowlist' using the 'in' operator. If so, print 'VIP Access'.",
    "narrative": "Proxy-01 left a list of approved operators. Check whether Vicente appears in the access record.",
    "concept": "Membership Operator (in)",
    "conceptExplanation": "in checks membership in a collection. In a list, it compares against each element.\n\n```python\nprint(\"relay\" in [\"gate\", \"relay\"])\n```\n\n```text\nTrue\n```",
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
    "conceptExplanation": "!= is true when the values differ. It works with numbers, strings and other structures.\n\n```python\nprint(\"ready\" != \"waiting\")\n```\n\n```text\nTrue\n```",
    "hints": [
        "The '!=' operator stands for 'not equal to'.",
        "if signal != 'ERROR':",
        "if signal != 'ERROR':\n    print('Clean Transmission')"
    ],
    "successStory": "The signal isn't an error, so it counts. I'll keep it for analysis."
},
  "py-cond-10": {
    "title": "Parity Analyzer",
    "description": "Use the modulo operator (%). If 'port' is even, print 'Even Port'. Otherwise, print 'Odd Port'.",
    "narrative": "The System balances throughput by segregating packets across odd and even routing channels. Compute port parity to direct flow.",
    "concept": "Modulo and Parity",
    "conceptExplanation": "An integer is even when its remainder modulo 2 is zero. Use % to get the remainder.\n\n```python\nprint(12 % 2 == 0)\n```\n\n```text\nTrue\n```",
    "hints": [
        "The % operator returns division remainder. A number is even if 'number % 2' equals 0.",
        "if port % 2 == 0:",
        "if port % 2 == 0:\n    print('Even Port')\nelse:\n    print('Odd Port')"
    ],
    "successStory": "Even port, even channel. That's how traffic splits between the two channels."
},
  "py-cond-11": {
    "title": "Exact Hash Comparator",
    "description": "Compare 'received_hash' against 'official_hash'. If identical, print 'Integrity OK'. Python strings are case-sensitive.",
    "narrative": "An encrypted packet has landed. To verify cryptographic authenticity, perform an exact match between the received hash and the server's registered checksum.",
    "concept": "String Comparison",
    "conceptExplanation": "== compares the exact text. Differences in capitalization make strings unequal.\n\n```python\nprint(\"Core\" == \"core\")\n```\n\n```text\nFalse\n```",
    "hints": [
        "Strings can be compared directly using '=='.",
        "if received_hash == official_hash:"
    ],
    "successStory": "The two hashes match, character for character. The packet wasn't changed on the way."
},
  "py-cond-12": {
    "title": "Nested Permission Layers",
    "description": "Use nested if statements. If 'authenticated' is True, inspect 'level'. If level is 5, print 'Root Access'. Otherwise, print 'Limited Access'.",
    "narrative": "The mainframe vault features two security barriers: the first validates primary credentials, while the second evaluates clearance tier. Model this defense in depth.",
    "concept": "Nested Conditionals",
    "conceptExplanation": "The inner if is evaluated only after entering the outer block. Indentation shows the dependency.\n\n```python\nready = True\nif ready:\n    if 8 > 6:\n        print(\"Proceed\")\n```\n\n```text\nProceed\n```",
    "hints": [
        "You can place an 'if' inside the indented block of an outer 'if'.",
        "Each level of nesting requires another level of indentation.",
        "if authenticated:\n    if level == 5:\n        print('Root Access')\n    else:\n        print('Limited Access')"
    ],
    "successStory": "First I check that the person is authenticated, then the level. One if inside another, like two gates in a row."
},
  "py-cond-13": {
    "title": "The Barrier That Stops Lia",
    "description": "Gate D-04's rule denies people who should pass and lets through people who should be stopped. Fix the conditions without changing the output: UNLOCKED or DENIED.",
    "narrative": "I reached D-04 with the insulin. The reader accepted my badge and the barrier stayed down. Minutes earlier, someone got through with an unregistered badge. Proxy-01 pulled a copy of the gate rule.",
    "concept": "Debugging Conditions",
    "conceptExplanation": "To debug a rule, use cases where each condition changes on its own. Compare the results with the intended behavior.\n\n```python\nfor stock in [0, 1, 2]:\n    print(stock, stock >= 1)\n```\n\n```text\n0 False\n1 True\n2 True\n```",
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
    "conceptExplanation": "The expression value_a if condition else value_b chooses a value. It can be used on the right of an assignment.\n\n```python\nlabel = \"low\" if 8 < 5 else \"normal\"\nprint(label)\n```\n\n```text\nnormal\n```",
    "hints": [
        "The syntax is: <true_value> if <condition> else <false_value>",
        "status = 'Online' if ping < 100 else 'Offline'"
    ],
    "successStory": "A single line decides whether the node is online or offline."
},
  "py-cond-15": {
    "title": "Type Sniffer",
    "description": "Use 'isinstance()' to check if 'value' is of type int. If so, print 'Integer'. Otherwise, print 'Unknown Type'.",
    "narrative": "Unidentified packets arrive through an open socket. Before feeding them to downstream routines, verify payload type to prevent fatal exceptions in the Central System.",
    "concept": "Type Inspection (isinstance)",
    "conceptExplanation": "isinstance(value, type) checks whether an object belongs to that type or one of its subclasses.\n\n```python\nprint(isinstance(\"ready\", str))\n```\n\n```text\nTrue\n```",
    "hints": [
        "isinstance() accepts two arguments: the variable and the expected type (int, str, list...).",
        "if isinstance(value, int):"
    ],
    "successStory": "I checked the type before using the data. That way a calculation doesn't break halfway."
},
  "py-cond-16": {
    "title": "Command Dispatcher",
    "description": "Use match/case. For 'command' = 'start', print 'Starting'. For 'stop', print 'Stopping'. For 'reboot', print 'Rebooting'. For any other, print 'Unknown Command'.",
    "narrative": "The Central System terminal receives administrative directives. Implement a dispatcher that routes commands to corresponding actions using Python's structural pattern matching.",
    "concept": "Pattern Matching (match/case)",
    "conceptExplanation": "match checks the value against each case in order. case _ covers the cases that remain.\n\n```python\nmatch \"scan\":\n    case \"scan\":\n        print(\"Reading\")\n    case _:\n        print(\"Unknown\")\n```\n\n```text\nReading\n```",
    "hints": [
        "Syntax: match variable: followed by indented 'case value:' branches.",
        "Use 'case _:' as the fallback default handler.",
        "match command:\n    case 'start':\n        print('Starting')\n    case 'stop':\n        print('Stopping')\n    case 'reboot':\n        print('Rebooting')\n    case _:\n        print('Unknown Command')"
    ],
    "successStory": "Each command gets its own response, and anything I don't recognize falls into the default case. Nothing goes unlabeled."
},
  "py-cond-17": {
    "title": "Empty Buffer Detector",
    "description": "In Python, empty lists are considered 'falsy'. If the list 'queue' is empty (without using len()), print 'Buffer Empty'. Otherwise, print 'Buffer Has Data'.",
    "narrative": "Before batch processing, the pipeline must know if tasks await execution. Use Python's truthiness: an empty list evaluates to False.",
    "concept": "Truthy and Falsy Values",
    "conceptExplanation": "Empty collections, zero and None are false in a Boolean context. Use the collection itself to check whether it contains items.\n\n```python\nqueue = [\"box\"]\nif queue:\n    print(\"Pending\")\n```\n\n```text\nPending\n```",
    "hints": [
        "An empty list [] is Falsy. Simply check 'if not queue:' to detect an empty buffer.",
        "if not queue:\n    print('Buffer Empty')\nelse:\n    print('Buffer Has Data')"
    ],
    "successStory": "The queue is empty. In Python an empty list already counts as False, so no counting needed."
},
  "py-cond-18": {
    "title": "Missing Signal Verification (is None)",
    "description": "Use 'is None' to check if 'answer' is missing (is None). If so, print 'No Response'. Otherwise, print its value.",
    "narrative": "A remote telemetry sensor dropped connection. Detect the 'None' state using the identity operator rather than equality.",
    "concept": "Identity Operator (is)",
    "conceptExplanation": "is None checks for the singleton None. This distinguishes absence from a valid value such as zero.\n\n```python\nreading = 0\nprint(reading is None)\n```\n\n```text\nFalse\n```",
    "hints": [
        "By convention, singleton checks with None use 'is' and 'is not', never '==' or '!='.",
        "if answer is None:"
    ],
    "successStory": "The sensor didn't answer: it returned None. I'll try again shortly."
},
  "py-cond-19": {
    "title": "Exclusion List (not in)",
    "description": "Check if 'ip' is NOT in the list 'banned_ips' using 'not in'. If not present, print 'Connection Allowed'.",
    "narrative": "Before accepting an inbound socket connection, confirm that the source IP does not appear on the firewall's blacklist.",
    "concept": "Negative Membership (not in)",
    "conceptExplanation": "not in is true if the collection does not contain the item. It returns a Boolean value.\n\n```python\nprint(\"dock\" not in {\"gate\", \"relay\"})\n```\n\n```text\nTrue\n```",
    "hints": [
        "The 'not in' operator checks whether an item is absent from a collection.",
        "if ip not in banned_ips:"
    ],
    "successStory": "That IP isn't on the banned list. The connection can go through."
},
  "py-cond-20": {
    "title": "Command Normalization",
    "description": "Compare 'command' against 'EXIT' case-insensitively using .lower(). If equivalent, print 'Exiting'.",
    "narrative": "Fatigued operators enter keystrokes erratically. Standardize input casing before evaluating: 'exit', 'Exit', and 'EXIT' must all trigger the shutdown handler.",
    "concept": "Case-Insensitive Comparison",
    "conceptExplanation": "Normalize both strings with .`lower()` before comparing them to ignore basic capitalization differences.\n\n```python\nprint(\"ReAdY\".lower() == \"ready\".lower())\n```\n\n```text\nTrue\n```",
    "hints": [
        "Use 'command.lower() == \"exit\"' for case-insensitive matching.",
        "if command.lower() == 'exit':"
    ],
    "successStory": "Exit, EXIT or exit: they all become the same command now. Spelling can't fool the rule anymore."
},
  "py-cond-21": {
    "title": "Boolean Conversion",
    "description": "Use bool() to convert the value 'value' (an empty string) and print the result. Next, do the same with 'other' (the string 'ok'). Expected output: False / True.",
    "narrative": "To determine if a payload field was populated, explicitly cast it to a boolean flag. Empty strings become False; populated strings become True.",
    "concept": "bool() Built-in Function",
    "conceptExplanation": "`bool()` makes the truth value used by if explicit. A nonempty string is true.\n\n```python\nprint(bool(0), bool(\"0\"))\n```\n\n```text\nFalse True\n```",
    "hints": [
        "bool('') evaluates to False; bool('text') evaluates to True following truthy/falsy rules.",
        "print(bool(value))\nprint(bool(other))"
    ],
    "successStory": "Empty text became False, filled-in text became True. That's how I know if a field came in blank."
},
  "py-cond-22": {
    "title": "At Least One Alert (any)",
    "description": "The list 'alerts' contains boolean values from grid sensors. Use any() to check if AT LEAST ONE sensor triggered. If so, print 'Alert Active'.",
    "narrative": "If any perimeter sensor flags an intrusion, the defensive lockdown must engage immediately. Sweep all sensors simultaneously using any().",
    "concept": "any() Function",
    "conceptExplanation": "`any()` returns True if at least one element is true. For an empty collection it returns False.\n\n```python\nprint(any([False, True, False]))\n```\n\n```text\nTrue\n```",
    "hints": [
        "any(iterable) returns True if at least one item evaluates to truthy.",
        "if any(alerts):\n    print('Alert Active')"
    ],
    "successStory": "At least one sensor went off, and any() caught it. One is enough to trigger the defenses."
},
  "py-cond-23": {
    "title": "All Sensors OK (all)",
    "description": "The list 'checks' contains the status flags of critical systems. Use all() to confirm that ALL systems are operational. If so, print 'System Ready'. Otherwise, print 'Failure Detected'.",
    "narrative": "Before initiating payload injection, EVERY subsystem must report green simultaneously. Check every item with all().",
    "concept": "all() Function",
    "conceptExplanation": "`all()` returns True if every element is true. Handle the empty-list case separately if it matters.\n\n```python\nprint(all([True, True, False]))\n```\n\n```text\nFalse\n```",
    "hints": [
        "all(iterable) returns True only if EVERY item evaluates to truthy.",
        "if all(checks):\n    print('System Ready')\nelse:\n    print('Failure Detected')"
    ],
    "successStory": "Every system is OK. With all(), a single failure would change the answer."
},
  "py-cond-24": {
    "title": "Temperature Threshold",
    "description": "Given 'temperature', use if/elif/else. If > 80 print 'CRITICAL'. If between 50 and 80 (inclusive) print 'HIGH'. If between 20 and 49 print 'NORMAL'. Otherwise, print 'LOW'.",
    "narrative": "The reactor operates across strict thermal thresholds. Classify the telemetry reading into the proper operational band to trigger correct coolant pumps.",
    "concept": "Chained elif Thresholds",
    "conceptExplanation": "Order matters in a series of range checks. Test the exact boundaries to catch gaps.\n\n```python\nscore = 60\nif score >= 80:\n    print(\"High\")\nelif score >= 60:\n    print(\"Medium\")\nelse:\n    print(\"Low\")\n```\n\n```text\nMedium\n```",
    "hints": [
        "Remember that an elif branch only executes if previous conditions failed: chaining ranges is straightforward.",
        "if temperature > 80:\n    print('CRITICAL')\nelif temperature >= 50:\n    print('HIGH')\nelif temperature >= 20:\n    print('NORMAL')\nelse:\n    print('LOW')"
    ],
    "successStory": "Temperature is in the HIGH range. Not critical yet, but cooling can start now."
},
  "py-cond-25": {
    "title": "Telemetry Peak",
    "description": "Given 'readings = [12, 89, 34, 67, 91, 23]', use max() to find the highest value. If it exceeds 80, print 'PICO_PERIGOSO followed by a space and the value'. Expected output: 'DANGEROUS_PEAK 91'.",
    "narrative": "Telemetry streams log dozens of sensor readings every second. Pinpoint the burst peak and raise an alert if it breaches safe limits.",
    "concept": "max/min in Decision Making",
    "conceptExplanation": "`max()` finds the largest item and `min()` the smallest. Compare that extreme to the limit you care about.\n\n```python\npeak = max([6, 14, 9])\nprint(peak >= 12)\n```\n\n```text\nTrue\n```",
    "hints": [
        "max(list) returns the maximum value. Use this expression inside your if statement.",
        "peak = max(readings)\nif peak > 80:\n    print(f'DANGEROUS_PEAK {peak}')"
    ],
    "successStory": "The peak was 91, above the 80 limit. Alert sent."
},
  "py-cond-26": {
    "title": "Inline Capture (Walrus)",
    "description": "Use the walrus operator ':=' to assign 'len(data)' to the variable 'n' directly within the if condition. If n > 5, print f'Packets:{n}'. Expected output: 'Packets:7'.",
    "narrative": "Keep it short: evaluate and assign the packet buffer count in a single expression. The walrus operator cuts redundancy in intermediate calculations.",
    "concept": "Walrus Operator (:=)",
    "conceptExplanation": ":= assigns an expression result so you can use it in the condition. Parentheses make the evaluation order clear.\n\n```python\nif (count := len(\"relay\")) > 3:\n    print(count)\n```\n\n```text\n5\n```",
    "hints": [
        "Syntax: if (variable := expression) condition:",
        "if (n := len(data)) > 5:\n    print(f'Packets:{n}')"
    ],
    "successStory": "The size was calculated and tested in the same line: 7 packets. Less repetition, same clarity."
},
  "py-cond-27": {
    "title": "Match with Guard Clause",
    "description": "Use match/case with a guard (if inside case). Given 'status_code = 200', if 200 with guard 'if status_code < 300', print 'OK'. If 500+, print 'SERVER_ERROR'. Otherwise, print 'OTHER'.",
    "narrative": "HTTP status codes span semantic ranges. Combine pattern matching with guards to categorize status bands cleanly without nested elif statements.",
    "concept": "Match with Guard",
    "conceptExplanation": "A case guard runs after a pattern matches. The case body runs only if the guard also passes.\n\n```python\nmatch (\"rack\", 4):\n    case (\"rack\", slot) if slot > 0:\n        print(slot)\n```\n\n```text\n4\n```",
    "hints": [
        "Syntax: case value if extra_condition:",
        "match status_code:\n    case n if n < 300:\n        print('OK')\n    case n if n >= 500:\n        print('SERVER_ERROR')\n    case _:\n        print('OTHER')"
    ],
    "successStory": "Code 200 passed the guard: the response came through fine."
},
  "py-cond-28": {
    "title": "Match Multiple Patterns",
    "description": "Use match/case with the '|' operator to combine patterns. For 'method' = 'GET' OR 'HEAD', print 'read'. For 'POST' OR 'PUT' OR 'PATCH', print 'write'. Otherwise, print 'other'.",
    "narrative": "HTTP verbs group into operational families. Use alternate pattern syntax to handle multiple verbs within shared handler blocks.",
    "concept": "Match with OR (|)",
    "conceptExplanation": "The | inside a case accepts alternative patterns. Either matching alternative leads to the same body.\n\n```python\nmatch \"pause\":\n    case \"pause\" | \"stop\":\n        print(\"Hold\")\n```\n\n```text\nHold\n```",
    "hints": [
        "case 'A' | 'B': groups values that trigger the same execution block.",
        "match method:\n    case 'GET' | 'HEAD':\n        print('read')\n    case 'POST' | 'PUT' | 'PATCH':\n        print('write')\n    case _:\n        print('other')"
    ],
    "successStory": "That method changes data, so it belongs to the write family. I check those requests twice."
},
  "py-cond-29": {
    "title": "Defensive Short-Circuit",
    "description": "Print 'user' IF it is not None AND has more than 3 characters. Use 'and' for short-circuit evaluation (the second check only runs if the first passes). Expected output: 'admin'.",
    "narrative": "To prevent an AttributeError when invoking len() on None, chain your checks defensively. Python evaluates 'and' left-to-right and halts on the first False.",
    "concept": "Short-Circuit Evaluation",
    "conceptExplanation": "and skips the second condition if the first is false. Place the None check before calling `len()`.\n\n```python\nlabel = None\nprint(label is not None and len(label) > 1)\n```\n\n```text\nFalse\n```",
    "hints": [
        "In 'A and B', if A is False, B is never evaluated: preventing errors in B.",
        "if user is not None and len(user) > 3:\n    print(user)"
    ],
    "successStory": "First I confirmed the user exists, then measured the name. If it were None, the second check wouldn't even run."
},
  "py-cond-30": {
    "title": "Protocol Identifier",
    "description": "Given 'url', use .startswith() to detect the protocol. If it starts with 'https://', print 'SECURE'. If with 'http://', print 'INSECURE'. Otherwise, print 'UNKNOWN'.",
    "narrative": "The ingress scanner must determine how to handle each target URL: secure connections route to an encrypted tunnel, insecure ones to an inspection sandbox.",
    "concept": "startswith / endswith",
    "conceptExplanation": ".`startswith()` and .`endswith()` check exact prefixes and suffixes. Normalize first if capitalization may vary.\n\n```python\nprint(\"report.CSV\".lower().endswith(\".csv\"))\n```\n\n```text\nTrue\n```",
    "hints": [
        "Order matters: test 'https://' BEFORE 'http://' (otherwise the latter would match first if tested improperly).",
        "if url.startswith('https://'):\n    print('SECURE')\nelif url.startswith('http://'):\n    print('INSECURE')\nelse:\n    print('UNKNOWN')"
    ],
    "successStory": "The address starts with https://, so the connection is secure."
},
};
