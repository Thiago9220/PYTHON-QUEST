import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_1B: Record<string, LocalizedChallengeFields> = {
  "li-01": {
    introStory: "Watch the order of the packets, Operator. Every time a request from the Docks moves up the queue, it disappears. Preserve the original order. If it changes again, we'll have something to compare.",
    "title": "Reconnaissance Buffer",
    "description": "Create a list called 'servers' with the strings 'Nginx', 'Apache', and 'IIS', and print the list.",
    "narrative": "Your probe intercepted the names of active servers. Store them in a list for downstream processing.",
    "concept": "Creating Lists",
    "conceptExplanation": "A list stores items in order. Use brackets and separate items with commas.\n\n```python\nprint([\"gate\", \"lift\", \"relay\"])\n```\n\n```text\n['gate', 'lift', 'relay']\n```",
    "hints": [
      "Lists in Python are defined using square brackets [ ].",
      "Separate items with commas.",
      "servers = ['Nginx', 'Apache', 'IIS']\nprint(servers)"
    ],
    "successStory": "The three servers are stored in a list. Now we can look up each one by position."
  },
  "li-02": {
    "title": "Priority Target",
    "description": "Given the list 'ips', print the first and last element (one on each line).",
    "narrative": "In a target list, the first and last entries are typically the gateway and backup node. Identify them quickly.",
    "concept": "List Indexing",
    "conceptExplanation": "In a list, index 0 means the first item and -1 means the last. Check that the list contains items before indexing it.\n\n```python\nlabels = [\"gate\", \"lift\", \"relay\"]\nprint(labels[0], labels[-1])\n```\n\n```text\ngate relay\n```",
    "hints": [
      "The index of the first element is 0: items[0].",
      "The index of the last element can be -1: items[-1].",
      "print(ips[0])\nprint(ips[-1])"
    ],
    "successStory": "The first and last in the list: the main gateway and the backup. We know both ends of the network now."
  },
  "li-03": {
    "title": "Buffer Slicing",
    "description": "Given the list 'data', print the first 3 elements using slicing.",
    "narrative": "The memory dump is too large. Extract only the header (the first 3 bytes) for rapid analysis.",
    "concept": "Slicing",
    "conceptExplanation": "A slice [start:end] creates a list of the items in the range. The end index is excluded.\n\n```python\nprint([2, 4, 6, 8][1:3])\n```\n\n```text\n[4, 6]\n```",
    "hints": [
      "Slicing uses the syntax: items[start:end].",
      "The item at the 'end' index is excluded. Use :3 to get 0, 1, and 2.",
      "print(data[:3])"
    ],
    "successStory": "The first three items are enough to tell what kind of file this is. No need to read the rest."
  },
  "li-04": {
    "title": "Host Count",
    "description": "Given the list 'connections', use the len() function to print the number of active connections.",
    "narrative": "How many devices are connected to our network right now? The system needs an exact figure to allocate bandwidth.",
    "concept": "len() Function",
    "conceptExplanation": "`len()` counts list items. For a list of lists, it counts only items at the outermost level.\n\n```python\nprint(len([[1, 2], [3, 4]]))\n```\n\n```text\n2\n```",
    "hints": [
      "The len(items) function returns the number of items.",
      "print(len(connections))"
    ],
    "successStory": "There are 5 active connections right now. With that number, the system can split the bandwidth between them."
  },
  "li-05": {
    "title": "Packet Injection",
    "description": "Given the list 'blacklist', add the string '10.0.0.1' to the end of the list using append() and print the full list.",
    "narrative": "A suspicious new IP was detected attempting brute force. Append it to our blacklist immediately.",
    "concept": "append() Method",
    "conceptExplanation": ".append(item) adds one item to the end of the existing list. Read the list after calling it.\n\n```python\nqueue = [\"gauze\"]\nqueue.append(\"water\")\nprint(queue)\n```\n\n```text\n['gauze', 'water']\n```",
    "hints": [
      "Use items.append(item) to add an element to the end.",
      "Note that append() mutates the original list in-place; no '=' assignment is needed.",
      "blacklist.append('10.0.0.1')\nprint(blacklist)"
    ],
    "successStory": "The suspicious IP went to the end of the blocklist. It won't get through anymore."
  },
  "li-06": {
    "title": "The Order That Never Leaves the Queue",
    "description": "Find out why the Docks insulin order never leaves the queue. Read the evidence, answer the analysis and fix the dispatcher so orders leave in the order they arrived.",
    "narrative": "Central dispatches one order every five minutes. The other sectors are being served, but the insulin order Lia placed before 06:00 is still stuck. AI-7 pulled the cycle code and the history of the latest dispatches.",
    "concept": "pop() Method",
    "conceptExplanation": ".`pop()` returns the removed item. With no index, it removes the last one. Pass an index when service order matters.\n\n```python\nboxes = [\"red\", \"green\", \"blue\"]\nprint(boxes.pop(1))\nprint(boxes)\n```\n\n```text\ngreen\n['red', 'blue']\n```",
    "hints": [
      "Compare the 'Arrived' column with the 'Dispatched' column in the history. Which order leaves each cycle: the oldest or the newest?",
      "The problem is on the pop() line. With no argument, pop() removes the last item of the list, and the last one is the order that just came in with append().",
      "Pass the index of the first item: dispatched = queue.pop(0). That way the order that has waited longest always leaves first."
    ],
    "successStory": "Arrival order restored. The Docks insulin order left on the next cycle.",
    "brief": {
      "learningObjectives": [
        "Compare expected and actual behavior in a run history",
        "Tell symptom, cause and consequence apart",
        "Pick the hypothesis that explains all the evidence",
        "Use pop(0) to serve a queue in arrival order"
      ],
      "prerequisites": [
        "li-02",
        "li-05"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "lia",
          "title": "Docks ticket",
          "author": "Lia",
          "text": "I ordered insulin at 05:58. Three dispatch cycles have gone by and nothing has arrived. The Power crew said their order went out right away."
        },
        {
          "kind": "report",
          "id": "ai7",
          "title": "Technical note",
          "author": "AI-7",
          "text": "Each cycle the dispatcher does two things: it puts the order that arrived at the end of the queue and dispatches one order. Central's rule is to serve by arrival order."
        },
        {
          "kind": "runs",
          "id": "history",
          "title": "Dispatcher history",
          "columns": [
            "Cycle",
            "Arrived",
            "Expected",
            "Dispatched",
            "Queue after"
          ],
          "rows": [
            {
              "cells": [
                "06:00",
                "Power-turbine",
                "Docks-insulin",
                "Power-turbine",
                "['Docks-insulin']"
              ],
              "ok": false
            },
            {
              "cells": [
                "06:05",
                "Transit-line4",
                "Docks-insulin",
                "Transit-line4",
                "['Docks-insulin']"
              ],
              "ok": false
            },
            {
              "cells": [
                "06:10",
                "Water-pump2",
                "Docks-insulin",
                "Water-pump2",
                "['Docks-insulin']"
              ],
              "ok": false
            }
          ]
        }
      ],
      "questions": [
        {
          "id": "hypothesis",
          "kind": "choice",
          "prompt": "Which hypothesis explains all the evidence?",
          "options": [
            {
              "id": "a",
              "label": "The queue has a size limit and drops old orders.",
              "feedback": "If old orders were dropped, the Docks order would vanish from the queue. It is still there every cycle."
            },
            {
              "id": "b",
              "label": "pop() with no index removes the last item, which is exactly the order that just arrived."
            },
            {
              "id": "c",
              "label": "append() puts the new order at the start of the list.",
              "feedback": "append() always adds at the end. The new order leaves right away because pop() also takes from the end."
            },
            {
              "id": "d",
              "label": "The Docks order has low priority.",
              "feedback": "The cycle code doesn't use priority: it only adds and removes list items."
            }
          ]
        },
        {
          "id": "class-queue",
          "kind": "choice",
          "group": "classify",
          "prompt": "The Docks order has been in the queue since before 06:00.",
          "options": [
            {
              "id": "symptom",
              "label": "Symptom"
            },
            {
              "id": "cause",
              "label": "Cause"
            },
            {
              "id": "consequence",
              "label": "Consequence"
            }
          ]
        },
        {
          "id": "class-pop",
          "kind": "choice",
          "group": "classify",
          "prompt": "queue.pop() removes the most recent order.",
          "options": [
            {
              "id": "symptom",
              "label": "Symptom"
            },
            {
              "id": "cause",
              "label": "Cause"
            },
            {
              "id": "consequence",
              "label": "Consequence"
            }
          ]
        },
        {
          "id": "class-insulin",
          "kind": "choice",
          "group": "classify",
          "prompt": "The insulin didn't reach the Docks.",
          "options": [
            {
              "id": "symptom",
              "label": "Symptom"
            },
            {
              "id": "cause",
              "label": "Cause"
            },
            {
              "id": "consequence",
              "label": "Consequence"
            }
          ]
        }
      ],
      "answerKey": {
        "hypothesis": "b",
        "class-queue": "symptom",
        "class-pop": "cause",
        "class-insulin": "consequence"
      },
      "checks": {
        "first-cycle": {
          "label": "06:00 cycle: the Docks order leaves",
          "hint": "The order that has waited longest is at position 0 of the list.",
          "review": "pop() with an index"
        },
        "arrival-order": {
          "label": "Hidden cases: three cycles in a row, in arrival order",
          "hint": "Each cycle must dispatch the oldest item, not the one that just came in.",
          "review": "queues: first in, first out"
        },
        "single-item": {
          "label": "Hidden case: empty queue before the cycle",
          "hint": "With an empty queue, the order that just arrived is the only one and must leave."
        },
        "hypothesis": {
          "label": "Cause hypothesis",
          "review": "pop() with no argument"
        },
        "class-queue": {
          "label": "Classification: order stuck in the queue",
          "hint": "It's what you can observe in the history."
        },
        "class-pop": {
          "label": "Classification: pop() removes the most recent",
          "hint": "It's the reason, in the code, why the order never leaves."
        },
        "class-insulin": {
          "label": "Classification: insulin not delivered",
          "hint": "It's the effect of the problem outside the system."
        }
      },
      "consequence": {
        "title": "Central queue back to normal",
        "message": "[CENTRAL] Dispatched: Docks-insulin · orders leave in arrival order again"
      },
      "debrief": "A list becomes a stack or a queue depending on which end you take from. append() + pop() takes from the same end it adds to (stack: the last in leaves first). append() + pop(0) takes from the opposite end (queue: the first in leaves first). The history showed exactly that: the incoming order left in the same cycle, and the oldest one never did. This bug is tricky because the system looks like it works: some order leaves every cycle. That's why the investigation compares the behavior with the rule (arrival order), not just with 'something left'. Separating the symptom (order stuck), the cause (pop() with no index) and the consequence (late insulin) avoids fixing only the effect, for example by dispatching the Docks order by hand. In real systems with many messages, pop(0) gets slow on large lists, because every item shifts one position. In those cases you use collections.deque, which has a fast popleft(). For a queue of a few orders, pop(0) does the job."
    }
  },
  "li-07": {
    "title": "Port Sorting",
    "description": "Given the list 'ports', sort it in ascending order using sort() and print the result.",
    "narrative": "The scanned ports are jumbled. Organize them numerically so we can coordinate a sequential exploit.",
    "concept": "sort() Method",
    "conceptExplanation": ".`sort()` reorders the existing list. Print the variable after calling the method.\n\n```python\ntimes = [9, 1, 4]\ntimes.sort()\nprint(times)\n```\n\n```text\n[1, 4, 9]\n```",
    "hints": [
      "The items.sort() method organizes the list in-place (mutating the variable itself).",
      "ports.sort()\nprint(ports)"
    ],
    "successStory": "Ports in ascending order. Now we can check them one by one, starting from the lowest."
  },
  "li-08": {
    "title": "Latency Analysis",
    "description": "Given the list 'pings', print the lowest and highest values using the min() and max() functions.",
    "narrative": "Find the fastest and slowest servers on the local network to determine where to deploy our backdoor.",
    "concept": "min() and max() Functions",
    "conceptExplanation": "`min()` and `max()` get the extremes without sorting or changing the list. The sequence must contain at least one item.\n\n```python\ntimes = [9, 2, 14]\nprint(min(times), max(times))\n```\n\n```text\n2 14\n```",
    "hints": [
      "Use min(items) for the lowest value and max(items) for the highest."
    ],
    "successStory": "I found the fastest and the slowest server. We'll work through the fastest one."
  },
  "li-09": {
    "title": "Total Data Payload",
    "description": "Given the list 'packets' (sizes in KB), print the total sum of all elements using sum().",
    "narrative": "Calculate the total size of the payload we are about to exfiltrate from CorpHQ's servers.",
    "concept": "sum() Function",
    "conceptExplanation": "`sum()` adds the numeric items in an iterable. An empty list produces zero with the default initial value.\n\n```python\nprint(sum([12, 3, 5]))\n```\n\n```text\n20\n```",
    "hints": [
      "The sum(items) function automatically sums all numbers in the list."
    ],
    "successStory": "The load adds up to 960 KB. Knowing the size, we can copy all of it without losing anything on the way."
  },
  "li-10": {
    "title": "Intruder Filter",
    "description": "Check if '192.168.1.50' is in the list 'allowed' using the 'in' operator and print the result (True or False).",
    "narrative": "An inbound request has arrived. Verify whether the source IP is listed on our allowed whitelist.",
    "concept": "'in' Operator",
    "conceptExplanation": "in tests whether the list contains an item equal to the requested value. The result is True or False.\n\n```python\nprint(\"pump\" in [\"lift\", \"pump\"])\n```\n\n```text\nTrue\n```",
    "hints": [
      "Use the syntax: item in items.",
      "This returns a boolean value (True or False)."
    ],
    "successStory": "That IP isn't on the allowed list, so the request stays out."
  },
  "li-11": {
    "title": "Data Matrix",
    "description": "Given the 3x3 matrix 'grid', access and print the center element (the number 5).",
    "narrative": "This sector's security grid is a layered matrix. To reach its center, index the middle coordinate.",
    "concept": "Nested Lists (Matrices)",
    "conceptExplanation": "In a matrix represented by lists, the first index selects a row and the second selects a column.\n\n```python\ngrid = [[7, 8], [9, 10]]\nprint(grid[1][0])\n```\n\n```text\n9\n```",
    "hints": [
      "To access lists inside lists, use two pairs of brackets: grid[row][column].",
      "Remember: indices start at 0. The center element is at row 1, column 1.",
      "print(grid[1][1])"
    ],
    "successStory": "Middle row, middle column: the 5. In a list of lists, it takes two indexes to reach the center."
  },
  "li-12": {
    "title": "Final Challenge: Key Swap",
    "description": "Given the list 'keys' containing two elements, swap their order (exchange the first for the second and vice versa) and print the list.",
    "narrative": "To deceive the firewall, we must invert the order of cryptographic keys in the output buffer. Move fast, time is running out!",
    "concept": "Swapping Values (Swap)",
    "conceptExplanation": "Pair assignment evaluates the items on the right before writing to the positions on the left.\n\n```python\nitems = [\"a\", \"b\", \"c\"]\nitems[0], items[2] = items[2], items[0]\nprint(items)\n```\n\n```text\n['c', 'b', 'a']\n```",
    "hints": [
      "You can use a temporary variable or Python's multiple assignment.",
      "Multiple assignment: a, b = b, a",
      "keys[0], keys[1] = keys[1], keys[0]\nprint(keys)"
    ],
    "successStory": "The two keys swapped places. The system read them in the order it expected and opened the next area."
  },
  "li-13": {
    "title": "Strategic Insertion",
    "description": "Use insert() to insert the IP '0.0.0.0' at position 0 (the beginning) of the list 'blacklist' and print the list.",
    "narrative": "A critical priority IP has been detected. It must go straight to the top of the blacklist, guaranteeing it gets checked first by the firewall.",
    "concept": "insert() Method",
    "conceptExplanation": ".insert(index, item) places the item before that position and shifts the remaining items.\n\n```python\nqueue = [\"red\", \"blue\"]\nqueue.insert(1, \"green\")\nprint(queue)\n```\n\n```text\n['red', 'green', 'blue']\n```",
    "hints": [
      "items.insert(index, item) places the item at the specified position.",
      "Elements from that index onward are shifted one position forward.",
      "blacklist.insert(0, '0.0.0.0')\nprint(blacklist)"
    ],
    "successStory": "The IP went into position 0, at the top of the list. It will be checked before all the others."
  },
  "li-14": {
    "title": "Selective Quarantine",
    "description": "Use remove() to excise the node 'COMPROMISED' from the list 'cluster' and print the updated list.",
    "narrative": "A cluster node has been infected by malware. Quarantine it from the active pool before the contagion spreads to the remaining nodes.",
    "concept": "remove() Method",
    "conceptExplanation": ".remove(value) removes the first matching value. It raises ValueError if the item is absent.\n\n```python\nitems = [\"a\", \"b\", \"a\"]\nitems.remove(\"a\")\nprint(items)\n```\n\n```text\n['b', 'a']\n```",
    "hints": [
      "items.remove(value) removes the first occurrence of the specified value.",
      "cluster.remove('COMPROMISED')"
    ],
    "successStory": "The compromised node is out of the list. The others keep working without it."
  },
  "li-15": {
    "title": "Target Triangulation",
    "description": "Use index() to find the position of the IP '172.16.0.5' in the list 'tracking' and print that index.",
    "narrative": "Locate exactly where the intruder surfaces in the intercepted log sequence to correlate with the attack timestamp.",
    "concept": "index() Method",
    "conceptExplanation": ".index(value) returns the index of the first match. If the value is absent, it raises ValueError.\n\n```python\nprint([\"open\", \"hold\", \"open\"].index(\"hold\"))\n```\n\n```text\n1\n```",
    "hints": [
      "items.index(value) returns the index of the first occurrence of the value.",
      "print(tracking.index('172.16.0.5'))"
    ],
    "successStory": "I found the IP's position in the logs. With it, we can tell when it showed up."
  },
  "li-16": {
    "title": "Frequency Analysis",
    "description": "Use count() to determine how many times the IP '5.5.5.5' appears in the list 'attempts' and print the result.",
    "narrative": "Defense protocols detected recurring requests from the same IP. Quantify the frequency to classify it as a brute-force assault or an isolated probe.",
    "concept": "count() Method",
    "conceptExplanation": ".count(value) counts the elements equal to that value. An absent value produces zero.\n\n```python\nprint([4, 2, 4, 4].count(4))\n```\n\n```text\n3\n```",
    "hints": [
      "items.count(value) returns how many times the value appears in the list.",
      "print(attempts.count('5.5.5.5'))"
    ],
    "successStory": "The same IP tried 3 times in a few seconds. That's no accident; someone is trying to force their way in."
  },
  "li-17": {
    "title": "Buffer Fusion",
    "description": "Use extend() to append all elements from 'new_targets' to the end of 'targets' and print 'targets'.",
    "narrative": "Two parallel recon sweeps returned distinct target lists. Merge them into a single master buffer prior to the coordinated strike.",
    "concept": "extend() Method",
    "conceptExplanation": ".extend(iterable) adds each element from the iterable to the existing list. It can add several items at once.\n\n```python\nqueue = [\"gauze\"]\nqueue.extend([\"water\", \"ice\"])\nprint(queue)\n```\n\n```text\n['gauze', 'water', 'ice']\n```",
    "hints": [
      "lista_a.extend(lista_b) adds ALL elements of lista_b to the end of lista_a.",
      "Caution: append(lista_b) would add the entire list as a SINGLE nested item. Use extend() to unpack."
    ],
    "successStory": "The two lists are now one. We have every address in the same place."
  },
  "li-18": {
    "title": "Reverse Decipher",
    "description": "Given the list 'secret_code', reverse the order of its elements using slicing [::-1] and print the resulting list.",
    "narrative": "The transmission was intercepted in reverse order. Flip the buffer to reconstruct the payload's original sequence.",
    "concept": "Reverse Slicing",
    "conceptExplanation": "A slice with step -1 walks the sequence backward and creates a new list.\n\n```python\nprint([10, 20, 30][::-1])\n```\n\n```text\n[30, 20, 10]\n```",
    "hints": [
      "In slicing, the third parameter is the step. Using -1 reverses the sequence.",
      "items[::-1] creates a new reversed list without mutating the original."
    ],
    "successStory": "The message was backwards. Reversed, it makes sense again."
  },
  "li-19": {
    "title": "Batch Compiler",
    "description": "Use list comprehension to generate a new list 'doubled' with each value from 'numbers' multiplied by 2, and print it.",
    "narrative": "Data packets must have their header value doubled to bypass the updated validation filter. Compress the entire transformation into a single expression.",
    "concept": "List Comprehension",
    "conceptExplanation": "A comprehension applies the expression at the start of the brackets to each item in the iterable.\n\n```python\nprint([n + 1 for n in [2, 5]])\n```\n\n```text\n[3, 6]\n```",
    "hints": [
      "Syntax: [expression for item in items]",
      "doubled = [n * 2 for n in numbers]"
    ],
    "successStory": "Every value doubled in a single line. All the packets passed the new check."
  },
  "li-20": {
    "title": "Threat Ranking",
    "description": "Use sorted() with reverse=True to create 'ranking' containing the values of 'threats' in descending order, and print it.",
    "narrative": "Threat intelligence evaluated every attacking IP with a threat score. Rank them from most dangerous to least dangerous to prioritize countermeasures.",
    "concept": "sorted() Function with reverse",
    "conceptExplanation": "`sorted()` builds a sorted list. reverse=True reverses the sort direction.\n\n```python\nprint(sorted([8, 3, 5], reverse=True))\n```\n\n```text\n[8, 5, 3]\n```",
    "hints": [
      "sorted() returns a NEW sorted list (does not mutate the original like sort()).",
      "ranking = sorted(threats, reverse=True)"
    ],
    "successStory": "Ranking ready, from highest risk to lowest. The first on the list gets handled first."
  },
  "li-21": {
    "title": "Path Assembly",
    "description": "Given the list 'parts' containing path fragments, use .join() with the '/' separator to construct a single string. Print the result.",
    "narrative": "The path fragments are scattered. Stitch them together with separators to reconstruct the complete address of the target file.",
    "concept": "join() Method",
    "conceptExplanation": "Call .`join()` on the separator. The items you join must be strings.\n\n```python\nprint(\"-\".join([\"dock\", \"gate\", \"7\"]))\n```\n\n```text\ndock-gate-7\n```",
    "hints": [
      "Syntax: separator.join(items), the method belongs to the string, not the list.",
      "print('/'.join(parts))"
    ],
    "successStory": "The pieces became a full path, separated by slashes. Now we know where the file is."
  },
  "li-22": {
    "title": "Header Fragmentation",
    "description": "Given the string 'csv' with comma-separated values, use .split(',') to break it into a list of tokens. Assign to 'tokens' and print.",
    "narrative": "A CSV header reached the buffer as a single line. Fragment it into individual tokens for field-by-field processing.",
    "concept": "split() Method",
    "conceptExplanation": ".`split()` divides text into a list. With an explicit separator, adjacent separators leave an empty field.\n\n```python\nprint(\"red;;blue\".split(\";\"))\n```\n\n```text\n['red', '', 'blue']\n```",
    "hints": [
      "string.split(separator) returns a list with the pieces.",
      "tokens = csv.split(',')"
    ],
    "successStory": "The line became a list of fields. We can read each column on its own."
  },
  "li-23": {
    "title": "Compact Filter (Comprehension with if)",
    "description": "Given the list 'numbers', use list comprehension with 'if' to create 'pairs' containing ONLY even numbers. Print the list.",
    "narrative": "The system only processes packets with even identifiers. Filter the batch in a single expression, dropping odds immediately.",
    "concept": "Filtered List Comprehension",
    "conceptExplanation": "An if at the end of a comprehension decides which items go into the new list.\n\n```python\nprint([n for n in [1, 4, 6] if n > 3])\n```\n\n```text\n[4, 6]\n```",
    "hints": [
      "Syntax: [expression for item in items if condition]",
      "pairs = [n for n in numbers if n % 2 == 0]"
    ],
    "successStory": "Only the even numbers stayed. The odd ones were dropped in a single expression."
  },
  "li-24": {
    "title": "Total Purge (clear)",
    "description": "Use the .clear() method to empty the list 'cache' completely, then print the list (should display []).",
    "narrative": "The cache contains sensitive payloads. Flush it completely before the audit system synchronizes with backup storage.",
    "concept": "clear() Method",
    "conceptExplanation": ".`clear()` removes every item from the existing list. Other names for the same list see the change.\n\n```python\nitems = [1, 2]\nalias = items\nitems.clear()\nprint(alias)\n```\n\n```text\n[]\n```",
    "hints": [
      "items.clear() removes ALL items without destroying the variable reference.",
      "cache.clear()\nprint(cache)"
    ],
    "successStory": "The cache is empty. The sensitive data won't end up in the backup."
  },
  "li-25": {
    "title": "Independent Backup (copy)",
    "description": "Use .copy() to create 'backup' as a shallow copy of 'original'. Then execute backup.append('NEW'). Print 'original' (it must remain unchanged).",
    "narrative": "You need to test mutations without corrupting the core dataset. Create an isolated clone before executing destructive modifications.",
    "concept": "Copy vs. Reference",
    "conceptExplanation": ".`copy()` creates an independent outer list. Nested objects are still shared in a shallow copy.\n\n```python\nfirst = [1, 2]\nsecond = first.copy()\nsecond.append(3)\nprint(first, second)\n```\n\n```text\n[1, 2] [1, 2, 3]\n```",
    "hints": [
      "Without copy(), 'backup = original' would only create an alias: changes would affect both!",
      "backup = original.copy()\nbackup.append('NEW')\nprint(original)"
    ],
    "successStory": "The copy got a new item, and the original didn't change. We can test without ruining the data."
  },
  "li-26": {
    "title": "Buffer Concatenation (+)",
    "description": "Given 'header' and 'payload', use the '+' operator to create a NEW list 'packet' combining both. Print 'packet' (originals MUST NOT be modified).",
    "narrative": "Merge the protocol header with the data payload without altering either original buffer: they remain needed for retransmissions.",
    "concept": "Concatenation with +",
    "conceptExplanation": "Adding two lists with + creates another list with the left items followed by the right items.\n\n```python\nprint([\"start\"] + [\"middle\", \"end\"])\n```\n\n```text\n['start', 'middle', 'end']\n```",
    "hints": [
      "The '+' operator on lists creates a NEW concatenated list (leaving originals untouched).",
      "packet = header + payload\nprint(packet)"
    ],
    "successStory": "The new packet combines both lists, and the originals are untouched. We'll need them again."
  },
  "li-27": {
    "title": "Pattern Replication (*)",
    "description": "Create a list 'pattern' containing the number 0 repeated 5 times using the '*' operator. Print it.",
    "narrative": "Initialize a buffer of 5 zeroed slots to receive incoming telemetry. Multiply the list to avoid manual repetition.",
    "concept": "* Operator on Lists",
    "conceptExplanation": "The * operator repeats list elements. If an item is mutable, the repeated entries refer to the same object.\n\n```python\nprint([\"idle\"] * 3)\n```\n\n```text\n['idle', 'idle', 'idle']\n```",
    "hints": [
      "[item] * n creates a list with the item repeated n times.",
      "pattern = [0] * 5\nprint(pattern)"
    ],
    "successStory": "Five slots set to zero, ready for the sensor's next reading."
  },
  "li-28": {
    "title": "Coordinate Unpacking",
    "description": "Given the list 'coord' with 3 elements, unpack them into three variables 'x', 'y', and 'z' in a single assignment. Print x, y, and z (each on its own line).",
    "narrative": "Coordinates arrive formatted as a list. Assign each axis to an independent variable in a single atomic operation.",
    "concept": "Sequence Unpacking",
    "conceptExplanation": "Unpacking assigns names in item order. With no *, the number of names and items must match.\n\n```python\nitem, status = [\"relay\", \"ready\"]\nprint(status)\n```\n\n```text\nready\n```",
    "hints": [
      "Multiple assignment: a, b, c = items. Works if variable count matches length.",
      "x, y, z = coord\nprint(x)\nprint(y)\nprint(z)"
    ],
    "successStory": "Each coordinate went into its own variable in a single line: x, y and z."
  },
  "li-29": {
    "title": "Head and Tail (Starred Unpacking)",
    "description": "Given 'packet', use starred unpacking with '*' to separate the first element into 'header' and the REST into 'body' (list). Print header (line 1) and body (line 2).",
    "narrative": "The first byte is the protocol header; the remainder is payload. Split them in a single expression using the star operator.",
    "concept": "Starred Unpacking",
    "conceptExplanation": "A starred name receives a list of the leftover items when unpacking. It can also be in the middle.\n\n```python\nfirst, *middle, last = [1, 2, 3, 4]\nprint(middle)\n```\n\n```text\n[2, 3]\n```",
    "hints": [
      "Syntax: a, *rest = items (a becomes first item, rest becomes list of remaining items).",
      "header, *body = packet\nprint(header)\nprint(body)"
    ],
    "successStory": "The first item is the header, the rest is the content. The star split them in one go."
  },
  "li-30": {
    "title": "Sorting by Length (key)",
    "description": "Given 'names' with strings of varying lengths, use sorted() with key=len to sort from SHORTEST to longest. Print the list.",
    "narrative": "The Nest’s panel needs to show the names that take up the least space first. Sort the records by name length.",
    "concept": "sorted() with key",
    "conceptExplanation": "key accepts the function that computes each item's sort key. The result still contains the original values.\n\n```python\nprint(sorted([\"terminal\", \"io\", \"relay\"], key=len))\n```\n\n```text\n['io', 'relay', 'terminal']\n```",
    "hints": [
      "The key= parameter accepts a function that computes the sort key for each item.",
      "print(sorted(names, key=len))"
    ],
    "successStory": "Lia appears first and Benedito last, in order of name length."
  },
  "py-loop-01": {
    introStory: "Iter-8 is the automaton that measures this sector's cycles. He showed me the pattern. Each pass renews the locks at the Docks. He marked the interval. Let's repeat the reading and save the timestamps.",
    "title": "Sequence Sweep",
    "description": "Use a for loop and the range() function to print numbers from 0 to 4.",
    "narrative": "The network scanner needs to sweep five consecutive ports. Automate the scan using a 'for' loop so you don't have to trigger each probe manually.",
    "concept": "'for' Loop",
    "conceptExplanation": "range(n) yields the integers from 0 to n - 1. The for loop runs once for each value.\n\n```python\nfor step in range(3):\n    print(step)\n```\n\n```text\n0\n1\n2\n```",
    "hints": [
      "The range(5) function creates a sequence from 0 up to 4.",
      "The print(i) statement must be indented inside the for loop.",
      "for i in range(5):\n    print(i)"
    ],
    "successStory": "Five passes, from 0 to 4. Every port got checked without anyone typing the command five times."
  },
  "py-loop-02": {
    "title": "Security Countdown",
    "description": "Use a for loop and range() to print a countdown from 5 down to 1.",
    "narrative": "The self-destruct protocol triggered prematurely. Synchronize the override timer by transmitting abort signals from 5 to 1 in descending order.",
    "concept": "Range with Negative Step",
    "conceptExplanation": "A negative step counts down. The stop value is still excluded.\n\n```python\nfor step in range(3, 0, -1):\n    print(step)\n```\n\n```text\n3\n2\n1\n```",
    "hints": [
      "The range(5, 0, -1) function starts at 5, stops before 0 (exclusive), and decrements by 1 each step.",
      "for i in range(5, 0, -1):"
    ],
    "successStory": "5, 4, 3, 2, 1. The cancel signal arrived in time. Nothing was destroyed."
  },
  "py-loop-03": {
    "title": "Data Accumulator",
    "description": "Given the list 'loads', use a for loop to calculate the total sum of the values and print the result.",
    "narrative": "Multiple data packets arrived fragmented. Traverse all of them, summing their payloads to reconstruct the original file.",
    "concept": "Accumulators",
    "conceptExplanation": "An accumulator starts before the loop and receives one contribution per iteration.\n\n```python\ntotal = 0\nfor weight in [3, 5, 2]:\n    total += weight\nprint(total)\n```\n\n```text\n10\n```",
    "hints": [
      "Create a total variable starting at 0 and add each load to it inside the loop.",
      "for c in loads:\n    total = total + c"
    ],
    "successStory": "I added up every load: 100 bytes. The file is whole again."
  },
  "py-loop-04": {
    "title": "Maintenance 'while' Loop",
    "description": "Use a while loop to print the value of 'attempts' while it is greater than 0. Decrement by 1 on each iteration.",
    "narrative": "The brute-force rig is cracking cipher keys. Run the attempt loop until remaining attempts are exhausted.",
    "concept": "Conditional 'while' Loop",
    "conceptExplanation": "A while loop checks its condition before each iteration. Update what it reads so the loop can end.\n\n```python\ncharge = 2\nwhile charge > 0:\n    print(charge)\n    charge -= 1\n```\n\n```text\n2\n1\n```",
    "hints": [
      "The while loop keeps repeating as long as the condition holds true.",
      "Don't forget to decrement the counter: attempts = attempts - 1",
      "while attempts > 0:\n    print(attempts)\n    attempts -= 1"
    ],
    "successStory": "The while loop ran until the attempts ran out and stopped on its own at zero. Not one extra pass."
  },
  "py-loop-05": {
    "title": "Intruder Scanner",
    "description": "Iterate through the list 'ips' and print each one. If you encounter '192.168.1.100', print 'ALERT' and terminate the loop with break.",
    "narrative": "A rogue IP address was flagged on the network. Sweep active connections and halt the cycle immediately once the intruder is located.",
    "concept": "Loop Interruption (break)",
    "conceptExplanation": "break stops the loop as soon as you find what you are looking for.\n\n```python\nfor gate in [\"A\", \"B\", \"C\"]:\n    if gate == \"B\":\n        break\n    print(gate)\n```\n\n```text\nA\n```",
    "hints": [
      "Use if inside the for loop to check the IP.",
      "The break statement terminates the loop immediately."
    ],
    "successStory": "I found the suspicious IP and stopped right there. With break, I don't need to read the rest of the list."
  },
  "py-loop-06": {
    "title": "Empty Packet Filter",
    "description": "Iterate through the list 'data'. If the value is 0, use continue to skip it. Otherwise, print the value.",
    "narrative": "The stream is clogged with empty packets (noise). Optimize processing by bypassing all zero values to process only actionable payloads.",
    "concept": "Skipping Iterations (continue)",
    "conceptExplanation": "continue skips the rest of the current iteration and goes to the next item.\n\n```python\nfor reading in [4, -1, 7]:\n    if reading < 0:\n        continue\n    print(reading)\n```\n\n```text\n4\n7\n```",
    "hints": [
      "The continue statement jumps to the next cycle without running the statements beneath it.",
      "if value == 0:\n    continue"
    ],
    "successStory": "I skipped the zeros with continue. Only the real values got processed."
  },
  "py-loop-07": {
    "title": "Direct Collection Iteration",
    "description": "Given the list 'users', use a for loop to print each name (one per line) without using range().",
    "narrative": "Iter-8 found three names queued for the night shift. Print one per line to review the list.",
    "concept": "Direct Iteration",
    "conceptExplanation": "When you only need the values in a list, iterate over the list directly.\n\n```python\nfor dock in [\"north\", \"south\"]:\n    print(dock)\n```\n\n```text\nnorth\nsouth\n```",
    "hints": [
      "You can write 'for name in users:' directly.",
      "for u in users:\n    print(u)"
    ],
    "successStory": "All three names printed in queue order."
  },
  "py-loop-08": {
    "title": "Synchronized Indexer",
    "description": "Use enumerate() to print 'index: value' for each item in the list 'modules'. Example: '0: AUTH'.",
    "narrative": "The module loader requires a status dump pairing the index and label of each component. Synchronize index and value in a single loop traversal.",
    "concept": "enumerate() Function",
    "conceptExplanation": "enumerate gives you an index and a value. Use start to choose the first index.\n\n```python\nfor number, dock in enumerate([\"east\", \"west\"], start=1):\n    print(number, dock)\n```\n\n```text\n1 east\n2 west\n```",
    "hints": [
      "for i, value in enumerate(items): yields both index and value simultaneously.",
      "Use an f-string to format: f'{i}: {value}'"
    ],
    "successStory": "Each module came out with its position beside it. enumerate() does the counting for me."
  },
  "py-loop-09": {
    "title": "Matrix Sweep",
    "description": "Given the matrix 'grid' (list of lists), use nested loops to print each number (one per line).",
    "narrative": "The scanner needs to traverse every node of a 2x2 security grid. Nest one loop within another to cover all rows and columns with zero blind spots.",
    "concept": "Nested Loops",
    "conceptExplanation": "In nested loops, the inner loop runs through all its items for each outer iteration.\n\n```python\nfor row in [1, 2]:\n    for column in [\"A\", \"B\"]:\n        print(row, column)\n```\n\n```text\n1 A\n1 B\n2 A\n2 B\n```",
    "hints": [
      "The outer for loop traverses the rows (sublists). The inner for loop visits each value in the row.",
      "for line in grid:\n    for value in line:\n        print(value)"
    ],
    "successStory": "One loop inside another: each row, then each column. No cell was left out."
  },
  "py-loop-10": {
    "title": "Surveillance Loop",
    "description": "Use 'while True' with break. On each cycle, print 'energy' and decrement it by 25. When 'energy' is less than 25, terminate the loop with break.",
    "narrative": "The surveillance drone operates in an infinite cycle until battery reserves reach critical status. Implement an infinite loop with exit controlled by an internal condition.",
    "concept": "Controlled Infinite Loop",
    "conceptExplanation": "while True starts a loop with no built-in stopping condition. Define an exit inside it.\n\n```python\nattempt = 0\nwhile True:\n    attempt += 1\n    if attempt == 2:\n        break\nprint(attempt)\n```\n\n```text\n2\n```",
    "hints": [
      "while True: creates an infinite loop. break provides the exit latch.",
      "Print first, then decrement, then test the break condition.",
      "while True:\n    print(energy)\n    energy -= 25\n    if energy < 25:\n        break"
    ],
    "successStory": "Power dropped below 25 and the loop stopped. A while True always needs a way out."
  },
  "py-loop-11": {
    "title": "Character Dissector",
    "description": "Iterate over each character of the string 'token' and print it (one per line).",
    "narrative": "An encrypted auth token arrived in the buffer. Dissect each character individually prior to executing a dictionary attack.",
    "concept": "String Iteration",
    "conceptExplanation": "A string is iterable. Each for iteration receives one character.\n\n```python\nfor character in \"RX\":\n    print(character)\n```\n\n```text\nR\nX\n```",
    "hints": [
      "Strings are iterable in Python. You can write 'for char in string:' directly.",
      "for c in token:\n    print(c)"
    ],
    "successStory": "The token came out one character at a time. Now each one can be analyzed."
  },
  "py-loop-12": {
    "title": "Selective Cataloger",
    "description": "Given the list 'values', use a for loop combined with if to count how many numbers are even. Print the final count.",
    "narrative": "The packet collector must flag only packets bearing even identifiers. Tally how many clear the filter during the complete sweep.",
    "concept": "Conditional Counting",
    "conceptExplanation": "Start the counter at zero and increment it only when an item passes the condition.\n\n```python\ncount = 0\nfor value in [6, 2, 8]:\n    if value > 5:\n        count += 1\nprint(count)\n```\n\n```text\n2\n```",
    "hints": [
      "Use 'if v % 2 == 0:' inside the loop to identify even numbers.",
      "Add 1 to the counter for each even number discovered."
    ],
    "successStory": "Four even numbers in the list. I counted each one as it went by."
  },
  "py-loop-13": {
    "title": "Stream Synchronizer",
    "description": "Use zip() to iterate over the lists 'ips' and 'ports' in parallel, printing 'ip:port' on each line.",
    "narrative": "Two parallel data feeds arrived: target IPs and corresponding port numbers. Pair them in lockstep to build complete network socket endpoints.",
    "concept": "zip() Function",
    "conceptExplanation": "zip pairs items by position. By default it stops when the shortest input runs out.\n\n```python\nfor dock, open_now in zip([\"A\", \"B\"], [True, False]):\n    print(dock, open_now)\n```\n\n```text\nA True\nB False\n```",
    "hints": [
      "for ip, p in zip(ips, ports): provides a pair on each iteration.",
      "Use an f-string: f'{ip}:{p}'"
    ],
    "successStory": "Each IP found its port. zip() walked both lists at the same time."
  },
  "py-loop-14": {
    "title": "One-Line Compiler",
    "description": "Use list comprehension to create 'squares' containing the square (n*n) of each number in the list 'numbers'. Print the resulting list.",
    "narrative": "High-throughput processing requires squaring every numerical sample. Condense the entire operation into a single, high-performance line of code.",
    "concept": "Advanced List Comprehension",
    "conceptExplanation": "A comprehension builds a list by applying an expression to each item of an iterable.\n\n```python\nvalues = [n ** 2 for n in range(4)]\nprint(values)\n```\n\n```text\n[0, 1, 4, 9]\n```",
    "hints": [
      "Syntax: [expression for item in iterable]",
      "squares = [n ** 2 for n in numbers]"
    ],
    "successStory": "Every square in a single line. Less code, same result."
  },
  "py-loop-15": {
    "title": "Bounded Range",
    "description": "Use range(2, 7) in a for loop to print numbers from 2 up to 6 (each on its own line).",
    "narrative": "The port scan must begin at port 2 and halt before reaching port 7. Calibrate the range with the exact bounds.",
    "concept": "range(start, stop)",
    "conceptExplanation": "In range(start, stop), start is included and stop is excluded.\n\n```python\nprint(list(range(4, 7)))\n```\n\n```text\n[4, 5, 6]\n```",
    "hints": [
      "range(start, stop) includes the start but EXCLUDES the stop.",
      "for i in range(2, 7):\n    print(i)"
    ],
    "successStory": "From 2 to 6. range stops before 7, just as I wanted."
  },
  "py-loop-16": {
    "title": "Custom Stride",
    "description": "Use range(0, 21, 5) to print multiples of 5 between 0 and 20 (inclusive).",
    "narrative": "Memory registers are aligned on 5-byte boundaries. Configure iterator stride to jump directly from one valid block to the next.",
    "concept": "range with Step",
    "conceptExplanation": "The third argument to range sets how much the value advances per iteration.\n\n```python\nprint(list(range(2, 10, 3)))\n```\n\n```text\n[2, 5, 8]\n```",
    "hints": [
      "Syntax: range(start, stop, step)",
      "for i in range(0, 21, 5):\n    print(i)"
    ],
    "successStory": "0, 5, 10, 15, 20. With a step of 5, I jumped straight from one block to the next."
  },
  "py-loop-17": {
    "title": "Stream Reversal",
    "description": "Given the list 'stack', use reversed() in a for loop to print each item in reverse order (each on its own line).",
    "narrative": "The event stack arrived chronologically; process it from newest to oldest to triage the most recent incident first.",
    "concept": "reversed() Function",
    "conceptExplanation": "reversed iterates over a sequence backward and leaves its original order intact.\n\n```python\ndocks = [\"A\", \"B\", \"C\"]\nprint(list(reversed(docks)))\n```\n\n```text\n['C', 'B', 'A']\n```",
    "hints": [
      "reversed(iterable) returns an iterator in reverse order without constructing a new list.",
      "for ev in reversed(stack):\n    print(ev)"
    ],
    "successStory": "From newest to oldest. The latest incident got handled first."
  },
  "py-loop-18": {
    "title": "The for-else Construct",
    "description": "Iterate over 'attempts'. If any item equals 'SUCCESS', print 'found_it' and break. If the loop completes WITHOUT breaking, the else block must print 'failure'. Expected output: failure.",
    "narrative": "After verifying every attempt without discovering a success flag, the system must log overall failure. Utilize for-else syntax to handle this terminal logic.",
    "concept": "for/else",
    "conceptExplanation": "The else of a for loop runs when the iterable is exhausted without a break.\n\n```python\nfor item in [\"cable\", \"bolt\"]:\n    if item == \"key\":\n        break\nelse:\n    print(\"key missing\")\n```\n\n```text\nkey missing\n```",
    "hints": [
      "The loop's else block only fires if the loop terminates NATURALLY without hitting break.",
      "for t in attempts:\n    if t == 'SUCCESS':\n        print('found_it')\n        break\nelse:\n    print('failure')"
    ],
    "successStory": "None of the attempts worked, so the for's else ran and logged the failure."
  },
  "py-loop-19": {
    "title": "The Sweep That Skips Gates",
    "description": "Read the sweep routine without running it and answer: how many times the loop runs, whether the else runs, and why the D-04 fault went undetected. The output only shows up once your analysis is right.",
    "narrative": "Every night a routine walks through the Docks gates looking for faults. If it finds none, it renews the automatic locks. Tonight it ended with 'clean sweep', but D-04 is on the fault list. Iter-8 wants to know what the routine actually did before anyone touches it.",
    "concept": "while/else",
    "conceptExplanation": "In a while loop, else runs when the condition becomes false. A break skips that block.\n\n```python\nattempts = 1\nwhile attempts > 0:\n    attempts -= 1\nelse:\n    print(\"no attempts left\")\n```\n\n```text\nno attempts left\n```",
    "hints": [
      "Make a table with columns i, gates[i] and cycles, and fill one row per pass of the loop until the while condition becomes false.",
      "Look at the line that changes i. Which indexes does the loop actually visit? At which index is D-04?",
      "i takes the values 0, 2 and 4: the loop runs 3 times and never reaches index 3 (D-04). With no break, the while's else runs."
    ],
    "successStory": "Reading confirmed. Stepping by 2 skipped D-04, and the sweep renewed locks without checking every gate.",
    "brief": {
      "learningObjectives": [
        "Predict the output of a loop without running it",
        "Track variable values on every pass (desk check)",
        "Explain when a while's else runs",
        "Spot items a loop fails to visit"
      ],
      "prerequisites": [
        "py-loop-04",
        "py-loop-05",
        "py-loop-18"
      ],
      "evidence": [
        {
          "kind": "report",
          "id": "iter8",
          "title": "Review request",
          "author": "Iter-8, Cycle Automaton",
          "text": "The routine below ran at 03:00 and logged 'clean sweep'. Maintenance confirms D-04 has been faulty since yesterday. Don't run the routine again: it renews the locks every time it runs. Read the code and tell me what happened."
        }
      ],
      "questions": [
        {
          "id": "cycles",
          "kind": "text",
          "prompt": "How many times does the while body run? (the value of cycles at the end)"
        },
        {
          "id": "else-runs",
          "kind": "choice",
          "prompt": "Is the line 'Clean sweep: locks renewed' printed?",
          "options": [
            {
              "id": "a",
              "label": "No: a while's else only runs after a break.",
              "feedback": "It's the other way around: break skips the else."
            },
            {
              "id": "b",
              "label": "Yes: the loop ends because the condition became false, with no break."
            },
            {
              "id": "c",
              "label": "No: that else belongs to the if inside the loop.",
              "feedback": "Look at the indentation: the else lines up with the while, not with the if."
            }
          ]
        },
        {
          "id": "skipped",
          "kind": "choice",
          "prompt": "D-04 is in faulty. Why didn't the sweep report the fault?",
          "options": [
            {
              "id": "a",
              "label": "The in operator can't find strings inside lists.",
              "feedback": "'D-04' in ['D-04'] is True. The comparison would work if the loop got to D-04."
            },
            {
              "id": "b",
              "label": "break stopped the loop before D-04.",
              "feedback": "If there had been a break, 'Fault at' would have been printed and the else skipped."
            },
            {
              "id": "c",
              "label": "i goes up by 2: only indexes 0, 2 and 4 are visited, and D-04 is at index 3."
            },
            {
              "id": "d",
              "label": "len(gates) is 4, so the last gate is left out.",
              "feedback": "The list has 5 items: len(gates) is 5."
            }
          ]
        }
      ],
      "answerKey": {
        "cycles": "3",
        "else-runs": "b",
        "skipped": "c"
      },
      "checks": {
        "cycles": {
          "label": "Number of loop passes",
          "hint": "Write down i and cycles on every pass. The loop stops when i is no longer less than 5.",
          "review": "desk check"
        },
        "else-runs": {
          "label": "Running the while's else",
          "review": "while/else and break"
        },
        "skipped": {
          "label": "Why the fault went undetected",
          "review": "counter increments in loops"
        }
      },
      "consequence": {
        "title": "Sweep suspended for review",
        "message": "[ITER-8] Automatic renewal suspended · D-04 flagged for manual inspection"
      },
      "debrief": "Reading code carefully is a separate skill from writing it. Here, three details decided the result. (1) The increment i += 2 makes the loop visit only indexes 0, 2 and 4: D-01, D-03 and D-05. (2) Since none of those is faulty, break never happens. (3) With no break, the while's else runs and the routine declares 'clean sweep'. The real bug is a logic bug: the routine should check every gate, so the right step is i += 1. Better yet, drop the manual index, which is where the bug came from: for gate in gates: ... else: .... for/else has the same semantics and leaves no room to skip items by mistake. Notice the design risk too: the routine renews locks when it finds no faults. When the absence of an alert triggers an action, a bug that hides alerts becomes a security bug. That's why this review was done by reading the code, without running it again."
    }
  },
  "py-loop-20": {
    "title": "Dictionary Key Sweep",
    "description": "Given 'system', use 'for key in system:' to print each key (one per line).",
    "narrative": "The configuration system stores data in key-value pairs. Output the available field names for rapid inventory indexing.",
    "concept": "Dictionary Iteration",
    "conceptExplanation": "A for loop that iterates over a dictionary directly receives its keys.\n\n```python\nsignals = {\"east\": 3, \"west\": 1}\nfor sector in signals:\n    print(sector)\n```\n\n```text\neast\nwest\n```",
    "hints": [
      "Iterating directly over a dict iterates over its keys.",
      "for key in system:\n    print(key)"
    ],
    "successStory": "I listed every field name. Now we know what this system stores."
  },
  "py-loop-21": {
    "title": "Synchronized Iteration with .items()",
    "description": "Given 'config', use .items() to iterate and print 'key=value' (exact format) for each pair.",
    "narrative": "Each configuration parameter must be exported in 'key=value' format to compile the server's .env file.",
    "concept": "Iteration with items()",
    "conceptExplanation": "`items()` yields key-value pairs so the loop can receive both at once.\n\n```python\nfor sector, signal in {\"east\": 3, \"west\": 1}.items():\n    print(sector, signal)\n```\n\n```text\neast 3\nwest 1\n```",
    "hints": [
      ".items() yields (key, value) pairs — unpack them into two loop variables.",
      "for k, v in config.items():\n    print(f'{k}={v}')"
    ],
    "successStory": "Each setting came out as key=value, ready for the server's file."
  },
  "py-loop-22": {
    "title": "Filtered List Comprehension",
    "description": "Given 'values', use list comprehension with if to create 'pairs' containing only multiples of 2. Print the list.",
    "narrative": "Compress an even-number filter into a single expression. The processing pipeline demands optimal code density.",
    "concept": "Comprehension with if",
    "conceptExplanation": "The if at the end of a comprehension filters items before they enter the list.\n\n```python\nsignals = [0, 4, -1, 7]\nprint([n for n in signals if n > 0])\n```\n\n```text\n[4, 7]\n```",
    "hints": [
      "Syntax: [expr for item in iter if condition]",
      "pairs = [v for v in values if v % 2 == 0]"
    ],
    "successStory": "Only the even numbers, in a single expression."
  },
  "py-loop-23": {
    "title": "Generator Expression in sum()",
    "description": "Given 'numbers', use a generator expression INSIDE sum() to sum ONLY numbers greater than 10. Print the result.",
    "narrative": "Calculate total bandwidth consumption ignoring heartbeat packets (which are small keep-alive pings). Use a generator expression to avoid allocating an intermediary list.",
    "concept": "Generator Expression",
    "conceptExplanation": "A parenthesized generator expression yields values on demand. sum can consume them without building a list.\n\n```python\nprint(sum(n * 2 for n in [1, 3, 5]))\n```\n\n```text\n18\n```",
    "hints": [
      "Generator expressions use parentheses (rather than brackets): zero buffer overhead.",
      "print(sum(n for n in numbers if n > 10))"
    ],
    "successStory": "I added only the packets bigger than 10, without building a list along the way."
  },
  "py-loop-24": {
    "title": "Accumulated Product (Factorial)",
    "description": "Calculate the factorial of 6 (6 * 5 * 4 * 3 * 2 * 1) using a for loop. Accumulate inside 'result' initialized to 1. Print the final result.",
    "narrative": "The encryption routine requires a factorial cryptographic seed. Use accumulated multiplication to compute the constant.",
    "concept": "Multiplicative Accumulator",
    "conceptExplanation": "Start a product accumulator at 1. Multiplying a running total initialized to 0 keeps it at 0.\n\n```python\nresult = 1\nfor factor in [2, 3, 4]:\n    result *= factor\nprint(result)\n```\n\n```text\n24\n```",
    "hints": [
      "Initialize result=1 (not 0, otherwise multiplication zeros everything).",
      "for i in range(1, 7):\n    result *= i"
    ],
    "successStory": "6 factorial is 720. The key is ready."
  },
  "py-loop-25": {
    "title": "Fibonacci Sequence",
    "description": "Use while to generate the first 7 terms of the Fibonacci sequence (0, 1, 1, 2, 3, 5, 8). Print each on its own line.",
    "narrative": "Fibonacci progressions mimic natural network traffic patterns. Synthesize the sequence to feed the honeytoken decoy generator.",
    "concept": "Classic Iterative Algorithm",
    "conceptExplanation": "In the Fibonacci sequence, the last two values determine the next. A simultaneous assignment reads both old values before updating them.\n\n```python\na, b = 0, 1\nfor _ in range(4):\n    print(a)\n    a, b = b, a + b\n```\n\n```text\n0\n1\n1\n2\n```",
    "hints": [
      "Use multiple assignment 'a, b = b, a + b' to update both without temporary variables.",
      "a, b = 0, 1\ncount = 0\nwhile count < 7:\n    print(a)\n    a, b = b, a + b\n    count += 1"
    ],
    "successStory": "Seven Fibonacci terms, each one the sum of the two before it. That pattern makes the decoy data look like real traffic."
  },
  "py-loop-26": {
    "title": "Search with Flag",
    "description": "Given 'targets' and 'wanted=\"BACKDOOR\"', use a for loop with a flag 'found=False'. When found, set flag to True. After the loop, print 'found_it' if flag is True, else 'not_found'. Expected output: found_it.",
    "narrative": "Use a flag-based tracking approach to record whether the target was discovered during the sweep: useful when processing must persist past the initial match.",
    "concept": "Flag Pattern",
    "conceptExplanation": "A Boolean flag can remember whether something happened during the loop and be checked afterward.\n\n```python\nfound = False\nfor signal in [0, 1, 0]:\n    if signal == 1:\n        found = True\nprint(found)\n```\n\n```text\nTrue\n```",
    "hints": [
      "Create 'found = False'. Inside the for loop, if matched, set 'found = True'.",
      "After the for loop, use if found: print('found_it') else: print('not_found')."
    ],
    "successStory": "I found the BACKDOOR and marked it in the flag. The sweep kept going to the end instead of stopping at the first match."
  },
  "py-loop-27": {
    "title": "Dict Comprehension",
    "description": "Use dict comprehension to create 'table' with each number from range(1, 4) as key and its cube as value. Print the table.",
    "narrative": "Synthesize a precomputed lookup table for the cryptography module in a single expression.",
    "concept": "Dict Comprehension",
    "conceptExplanation": "A dictionary comprehension uses a key: value expression for each item.\n\n```python\nlengths = {name: len(name) for name in [\"air\", \"water\"]}\nprint(lengths)\n```\n\n```text\n{'air': 3, 'water': 5}\n```",
    "hints": [
      "Syntax: {key: value for item in iter}",
      "table = {n: n**3 for n in range(1, 4)}\nprint(table)"
    ],
    "successStory": "The cube table is ready in one expression. To look one up, just ask for the key."
  },
  "py-loop-28": {
    "title": "Set Comprehension",
    "description": "Given the list 'logs', use set comprehension to create 'unique_values' containing only distinct values. Print the size of the set (len).",
    "narrative": "Audit how many unique IP addresses hit the infrastructure. Employ set comprehension to deduplicate in a single pass.",
    "concept": "Set Comprehension",
    "conceptExplanation": "A set comprehension transforms the items and keeps only distinct values.\n\n```python\ncodes = [\"A1\", \"A2\", \"B1\"]\nprint(sorted({code[0] for code in codes}))\n```\n\n```text\n['A', 'B']\n```",
    "hints": [
      "Set comprehension uses curly braces {} without a ':': expression only.",
      "unique_values = {x for x in logs}\nprint(len(unique_values))"
    ],
    "successStory": "I removed the repeats: 4 different IPs. Those are the ones that matter."
  },
  "py-loop-29": {
    "title": "Reverse Range Iteration",
    "description": "Use range to iterate from 10 down to 1 (inclusive), stepping down by 2. Print each value. Expected output: 10, 8, 6, 4, 2.",
    "narrative": "The shutdown sequencer decrements in strides of 2 to align with the core system clock cycle.",
    "concept": "Reverse Range with Step",
    "conceptExplanation": "In a descending range, a step such as -2 skips one value per iteration. The stop value is excluded.\n\n```python\nprint(list(range(9, 2, -2)))\n```\n\n```text\n[9, 7, 5, 3]\n```",
    "hints": [
      "To stop at 2 inclusive: step towards 0 (exclusive) using step -2.",
      "for i in range(10, 0, -2):\n    print(i)"
    ],
    "successStory": "10, 8, 6, 4, 2. The countdown went down by 2, in step with the clock."
  },
  "py-loop-30": {
    "title": "Cycle Master: Transposed Matrix",
    "description": "Given 'matrix = [[1,2,3],[4,5,6]]' (2 rows, 3 columns), use nested list comprehension to create 'transposed' (3 rows, 2 columns). Print 'transposed'.",
    "narrative": "Computer vision heuristics require rotating the spatial matrix. Construct the transposition in a single dense expression.",
    "concept": "Nested Comprehension",
    "conceptExplanation": "To transpose a rectangular matrix, fix a column and take that column's value from every row.\n\n```python\nmatrix = [[1, 2, 3], [4, 5, 6]]\nprint([[row[i] for row in matrix] for i in range(3)])\n```\n\n```text\n[[1, 4], [2, 5], [3, 6]]\n```",
    "hints": [
      "You need two 'for' clauses. The outer one iterates over column indices; the inner one takes the element from each row.",
      "transposed = [[line[i] for line in matrix] for i in range(len(matrix[0]))]"
    ],
    "successStory": "Rows became columns, in a single expression. You've mastered this sector's loops."
  }
};
