import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_DS1A: Record<string, LocalizedChallengeFields> = {
  "ds-pandas-01": {
    introStory: "Operator, AURORA reads this sector's tables before issuing orders. I want to find out which requests reach her. Start with the warehouse records and keep a copy for comparison.",
    "title": "The First DataFrame",
    "description": "Import pandas as pd. Create a DataFrame from the dictionary 'data' and print it.",
    "narrative": "The Refinery stored three operators’ access levels in lists. Arrange the records in a table so they can be compared.",
    "concept": "DataFrames",
    "conceptExplanation": "Each dictionary key becomes a column. The lists supply row values and must be the same length.\n\n```python\nimport pandas as pd\nreadings = pd.DataFrame({\"gate\": [\"A\", \"B\"], \"volts\": [11, 12]})\nprint(readings)\n```",
    "hints": [
      "Import the library using the standard alias: 'import pandas as pd'. This 'pd' alias is a universal convention across all pandas documentation.",
      "Pass the dictionary directly to pd.DataFrame(...). Each dictionary key becomes a column name; the values (lists) become the column data.",
      "import pandas as pd\ndf = pd.DataFrame(data)\nprint(df)"
    ],
    "successStory": "Each operator now has a row in the table, with their level alongside it."
  },
  "ds-pandas-02": {
    "title": "Select Column",
    "description": "The DataFrame 'df' has the columns 'IP' and 'Risk'. Print only the 'IP' column.",
    "narrative": "Security needs only the IPs: discard the rest of the payload.",
    "concept": "Column Selection (Series)",
    "conceptExplanation": "df[\"column\"] selects one column as a Series. It retains the row index.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df[\"volts\"].tolist())\n```\n\n```text\n[11, 12, 14]\n```",
    "hints": [
      "To access a column, use square brackets with its name in quotes: df['col_name']. The return value is a Series (an isolated column).",
      "Alternatively, you can use attribute notation: df.IP, but this only works if the column name has no spaces or special characters.",
      "print(df['IP'])"
    ],
    "successStory": "Just the IP column. For this report, the rest doesn't matter."
  },
  "ds-pandas-03": {
    "title": "Multiple Columns",
    "description": "Select and print the columns 'IP' and 'Risk' simultaneously.",
    "narrative": "The analysts asked for a subset with IPs and risk. The other columns are noise in this report.",
    "concept": "Multiple Column Selection",
    "conceptExplanation": "Pass a list of labels inside the brackets to select columns while keeping a DataFrame.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df[[\"gate\", \"volts\"]].columns.tolist())\n```\n\n```text\n['gate', 'volts']\n```",
    "hints": [
      "For multiple columns, pass a list of names inside the brackets. Note the double brackets: df[[...]].",
      "Unlike a single column (which returns a Series), selecting multiple columns returns a DataFrame.",
      "print(df[['IP', 'Risk']])"
    ],
    "successStory": "IP and risk side by side. The analysts get exactly what they asked for."
  },
  "ds-pandas-04": {
    "title": "Anomaly Filtering",
    "description": "Print only the rows where 'Risk' is greater than 8.",
    "narrative": "The firewall intercepted suspicious packets. Isolate only the high-risk threats.",
    "concept": "Boolean Indexing",
    "conceptExplanation": "Comparing a column produces a Boolean mask. Apply it to the table to keep the matching rows.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df[df[\"volts\"] > 12][\"gate\"].tolist())\n```\n\n```text\n['A']\n```",
    "hints": [
      "Filtering uses square brackets with a CONDITION: df[df['col'] > value]. The condition evaluates to True/False per row; pandas keeps only the True rows.",
      "To combine conditions, use & (and) and | (or) with parentheses: df[(df['a'] > 5) & (df['b'] < 10)]. Do NOT use Python's 'and'/'or' here.",
      "print(df[df['Risk'] > 8])"
    ],
    "successStory": "Only the rows with risk above 8. Those go straight to the security team."
  },
  "ds-pandas-05": {
    "title": "Derived Column",
    "description": "Create the column 'Balance' = Attacks - Defenses and print the DataFrame.",
    "narrative": "Lia and Vicente logged incidents at two posts. Calculate the difference between Attacks and Defenses for each record.",
    "concept": "Feature Engineering",
    "conceptExplanation": "A derived column can combine values from existing columns row by row without an explicit loop.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\ndf[\"difference\"] = df[\"volts\"] - 12\nprint(df[\"difference\"].tolist())\n```\n\n```text\n[-1, 0, 2]\n```",
    "hints": [
      "Assign to a new key: df['new_column'] = ... Pandas creates the column automatically.",
      "Operations between columns are vectorized: df['A'] - df['B'] returns a Series computed row by row, with no explicit loop.",
      "df['Balance'] = df['Attacks'] - df['Defenses']\nprint(df)"
    ],
    "successStory": "The Balance column contains the differences for Lia and Vicente."
  },
  "ds-pandas-06": {
    "title": "GroupBy",
    "description": "Group by Sector, calculate sum and mean of Accesses with agg, and print the sum for sector Core.",
    "narrative": "Find out which CorpHQ sector gets the most suspicious traffic.",
    "concept": "GroupBy (Split-Apply-Combine)",
    "conceptExplanation": "groupby splits rows by a key. agg applies one or more operations to each group.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.groupby(\"gate\")[\"volts\"].agg([\"sum\", \"mean\"]).loc[\"A\"].tolist())\n```\n\n```text\n[25.0, 12.5]\n```",
    "hints": [
      "Use df.groupby('Sector')['Accesses'].agg(['sum', 'mean']).",
      "Then access row Core and column sum with .loc.",
      "summary = df.groupby('Sector')['Accesses'].agg(['sum', 'mean'])\nprint(summary.loc['Core', 'sum'])"
    ],
    "successStory": "I grouped the accesses by sector. The Core holds most of the suspicious traffic, right where AURORA makes her decisions."
  },
  "ds-pandas-07": {
    "title": "Inspection with .head()",
    "description": "DataFrame 'df' has 100 rows. Print only the first 5 rows using .head().",
    "narrative": "Before working on a large dataset, look at the first rows to understand its structure.",
    "concept": "Initial Inspection",
    "conceptExplanation": "head(n) shows the first n rows in their current order. Use it to inspect columns and values after loading a table.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.head(2)[\"volts\"].tolist())\n```\n\n```text\n[11, 12]\n```",
    "hints": [
      "df.head() returns the first N rows. Without arguments, it defaults to 5. The equivalent for the end is df.tail().",
      "For a specific count: df.head(10) returns 10 rows.",
      "print(df.head())"
    ],
    "successStory": "The first five rows already show how the table is laid out."
  },
  "ds-pandas-08": {
    "title": "Statistical Summary",
    "description": "Use .describe() to print summary statistics for the DataFrame.",
    "narrative": "Before any analysis, check the mean, standard deviation and quartiles of the numeric columns.",
    "concept": "Descriptive Statistics (describe)",
    "conceptExplanation": "describe summarizes numeric columns by default. Its results include counts, means, and percentiles.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.describe().loc[\"mean\", \"volts\"].round(2))\n```\n\n```text\n12.33\n```",
    "hints": [
      "df.describe() is a method that takes no required arguments. It returns mean, std, min, max, and quartiles for numeric columns.",
      "To include text columns as well, use df.describe(include='all').",
      "print(df.describe())"
    ],
    "successStory": "Mean, deviation and quartiles for each numeric column. Now we know what's normal in this data."
  },
  "ds-pandas-09": {
    "title": "DataFrame Shape",
    "description": "Print the shape (rows, columns) of DataFrame 'df'.",
    "narrative": "Check the size of the dataset before loading everything into memory.",
    "concept": "DataFrame Attributes",
    "conceptExplanation": "shape is a tuple containing the row and column counts in that order. It is an attribute.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.shape)\n```\n\n```text\n(3, 2)\n```",
    "hints": [
      "df.shape is an ATTRIBUTE (no parentheses) returning a tuple (rows, columns).",
      "Other handy attributes: df.columns (names), df.dtypes (types), df.size (total cell count).",
      "print(df.shape)"
    ],
    "successStory": "Now we know how many rows and columns the table has before loading it all."
  },
  "ds-pandas-10": {
    "title": "Rename Columns",
    "description": "Rename column 'IP' to 'Address' and print the resulting DataFrame.",
    "narrative": "The old log system used different names. Make the column names consistent.",
    "concept": "Column Renaming",
    "conceptExplanation": "Pass rename a dictionary from old labels to new labels. It returns a new table by default.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nrenamed = df.rename(columns={\"volts\": \"voltage\"})\nprint(renamed.columns.tolist())\n```\n\n```text\n['gate', 'voltage']\n```",
    "hints": [
      "df.rename(columns={...}) accepts a dictionary mapping old_name->new_name. By default, it returns a NEW DataFrame without modifying the original.",
      "df = df.rename(columns={'IP': 'Address'}). Reassign to persist changes, or pass inplace=True.",
      "df = df.rename(columns={'IP': 'Address'})\nprint(df)"
    ],
    "successStory": "The column now has the name the new system uses. That way the old and new tables line up."
  },
  "ds-pandas-11": {
    "title": "Sorting",
    "description": "Sort by Risk in descending order, save to ranking, and print the most hazardous IP.",
    "narrative": "The dashboard needs to show the most dangerous IPs first.",
    "concept": "Sorting (sort_values)",
    "conceptExplanation": "sort_values orders rows by the given values. Set ascending=False to start with the largest.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.sort_values(\"volts\", ascending=False)[\"volts\"].tolist())\n```\n\n```text\n[14, 12, 11]\n```",
    "hints": [
      "sort_values('Risk', ascending=False) puts the highest risk entries first.",
      "Use .iloc[0] to grab the top row after sorting.",
      "ranking = df.sort_values('Risk', ascending=False)\nprint(ranking.iloc[0]['IP'])"
    ],
    "successStory": "I sorted by risk. The most dangerous IP shows up at the top of the dashboard."
  },
  "ds-pandas-12": {
    "title": "Detect Missing Values",
    "description": "Use df.isna().sum() to count nulls in each column and print the result.",
    "narrative": "Missing fields cause trouble in any analysis. Find where they are.",
    "concept": "Missing Value Detection",
    "conceptExplanation": "isna marks missing data as True. Summing those flags by column counts the missing entries.\n\n```python\nimport pandas as pd\nreadings = pd.Series([12, None, 11, None])\nprint(readings.isna().sum())\n```\n\n```text\n2\n```",
    "hints": [
      "df.isna() returns a boolean DataFrame (True where values are NaN/None). Note that 'isnull' is an identical alias.",
      "Sum the booleans per column using .sum(): True counts as 1, False as 0. Result: count of nulls per column.",
      "print(df.isna().sum())"
    ],
    "successStory": "Now we know how many empty fields each column has. Empty isn't zero, and that matters."
  },
  "ds-pandas-13": {
    "title": "Fill Missing Values",
    "description": "Use fillna(0) to replace all NaN with zero and print the DataFrame.",
    "narrative": "Before the data goes into the ML model, fill the gaps with neutral values.",
    "concept": "Imputation (fillna)",
    "conceptExplanation": "fillna fills only missing entries in a Series or table. Choose a value that makes sense for the measurement.\n\n```python\nimport pandas as pd\nreadings = pd.Series([12.0, None, 10.0])\nprint(readings.fillna(readings.median()).tolist())\n```\n\n```text\n[12.0, 11.0, 10.0]\n```",
    "hints": [
      "df.fillna(val) replaces every NaN with 'val'. Returns a new DataFrame; reassign or pass inplace=True.",
      "You can provide distinct strategies per column: df.fillna({'A': 0, 'B': df['B'].mean()}).",
      "print(df.fillna(0))"
    ],
    "successStory": "The gaps became zero. The table can go to the model, but remember: we're the ones who put those zeros there."
  },
  "ds-pandas-14": {
    "title": "Drop Missing Values",
    "description": "Use dropna() to eliminate rows containing any NaN and print the result.",
    "narrative": "In critical cases, it is better to drop incomplete rows than to guess the values.",
    "concept": "Row/Column Removal (dropna)",
    "conceptExplanation": "dropna removes rows with missing data. Use subset to specify which columns determine removal.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\"], \"volts\": [12, None]})\nprint(df.dropna(subset=[\"volts\"])[\"gate\"].tolist())\n```\n\n```text\n['A']\n```",
    "hints": [
      "df.dropna() removes ALL rows having at least one NaN. Returns a new DataFrame (reassign or use inplace=True).",
      "To drop only when an ENTIRE row is NaN, use how='all'. To drop columns instead of rows, pass axis=1.",
      "print(df.dropna())"
    ],
    "successStory": "The incomplete rows are out of the table. Better less data than made-up data."
  },
  "ds-pandas-15": {
    "title": "Drop Duplicates",
    "description": "Use drop_duplicates() to eliminate duplicate rows and print the result.",
    "narrative": "Duplicate logs inflate the metrics. Clean them up before any aggregation.",
    "concept": "Deduplication",
    "conceptExplanation": "drop_duplicates keeps the first occurrence by default. subset defines which columns must match.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.drop_duplicates(subset=[\"gate\"])[\"volts\"].tolist())\n```\n\n```text\n[11, 12]\n```",
    "hints": [
      "df.drop_duplicates() keeps the first occurrence of each duplicate row. Returns a new DataFrame.",
      "To check duplicates on specific columns only: drop_duplicates(subset=['col']). To keep the last occurrence: keep='last'.",
      "print(df.drop_duplicates())"
    ],
    "successStory": "The repeated rows are gone. Each record counts only once now."
  },
  "ds-pandas-16": {
    "title": "Convert Types",
    "description": "The 'Value' column is stored as string. Convert it to int using astype and print the resulting dtype.",
    "narrative": "Wrong types break numeric operations. Convert the column.",
    "concept": "Type Casting (astype)",
    "conceptExplanation": "astype converts values to the requested type. Strings that do not represent numbers prevent direct conversion to integers.\n\n```python\nimport pandas as pd\ncodes = pd.Series([\"11\", \"7\"]).astype(int)\nprint(codes.sum())\n```\n\n```text\n18\n```",
    "hints": [
      "Series.astype(type) converts the data type: int, float, str, 'category'. Reassign: df['Value'] = df['Value'].astype(int).",
      "To print the resulting type, use print(df['Value'].dtype). Note: dtype (singular attribute), not dtypes.",
      "df['Value'] = df['Value'].astype(int)\nprint(df['Value'].dtype)"
    ],
    "successStory": "The value column holds real numbers now. We can do math with it."
  },
  "ds-pandas-17": {
    "title": "Apply on Column",
    "description": "Use apply with lambda to create the column Double = Value*2 and print the sum of column Double.",
    "narrative": "Each item needs its own transformation: apply is the Swiss Army knife for that.",
    "concept": "Apply",
    "conceptExplanation": "Series.apply calls a function on each value. Pass a function or a lambda.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df[\"gate\"].apply(lambda name: f\"DOCK-{name}\").tolist())\n```\n\n```text\n['DOCK-A', 'DOCK-B', 'DOCK-A']\n```",
    "hints": [
      "Create a new column rather than just printing the transformed Series.",
      "Then compute df['Double'].sum().",
      "df['Double'] = df['Value'].apply(lambda x: x * 2)\nprint(df['Double'].sum())"
    ],
    "successStory": "Every value doubled with apply. When the rule is your own, apply handles it."
  },
  "ds-pandas-18": {
    "title": "Value Counts",
    "description": "Use value_counts(normalize=True) on the Status column, save to proportions, and print round(proportions['OK'], 2).",
    "narrative": "How many packets were blocked and how many were allowed? value_counts is the quickest way to find out.",
    "concept": "value_counts",
    "conceptExplanation": "value_counts counts occurrences of each value. Missing entries are excluded by default.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df[\"gate\"].value_counts().to_dict())\n```\n\n```text\n{'A': 2, 'B': 1}\n```",
    "hints": [
      "value_counts(normalize=True) returns relative proportions.",
      "The proportion for OK is located at proportions['OK'].",
      "proportions = df['Status'].value_counts(normalize=True)\nprint(round(proportions['OK'], 2))"
    ],
    "successStory": "Now we know what share of the packets came back OK. A proportion says more than a raw number."
  },
  "ds-pandas-19": {
    "title": "Access with .loc",
    "description": "Use df.loc[0] to print the first row (label 0).",
    "narrative": "To get a row by its index LABEL, .loc is the right tool.",
    "concept": "Label-based Indexing (.loc)",
    "conceptExplanation": ".loc uses row and column labels. An integer label is still a label.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nby_gate = df.set_index(\"gate\")\nprint(by_gate.loc[\"B\", \"volts\"])\n```\n\n```text\n12\n```",
    "hints": [
      ".loc works with labels: pass the index label or column name. For the first row (label 0): df.loc[0].",
      "Advanced syntax: df.loc[row, col]. Example: df.loc[0, 'IP'] gets a specific cell. df.loc[:, 'IP'] extracts the entire column.",
      "print(df.loc[0])"
    ],
    "successStory": "I pulled the row labeled 0. With .loc, you ask by the index label."
  },
  "ds-pandas-20": {
    "title": "Access with .iloc",
    "description": "Use df.iloc[1] to print the SECOND row (position 1).",
    "narrative": "When the index isn't numeric, or you want a row by its position, use iloc.",
    "concept": "Positional Indexing (.iloc)",
    "conceptExplanation": ".iloc uses zero-based integer positions. A slice excludes its stop position.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nprint(df.iloc[0:2, 1].tolist())\n```\n\n```text\n[11, 12]\n```",
    "hints": [
      ".iloc works with integer positions, always starting at 0, whatever the index labels are.",
      "Syntax: df.iloc[row, column]. iloc slicing is EXCLUSIVE of the endpoint (standard Python): df.iloc[0:5] grabs positions 0 through 4.",
      "print(df.iloc[1])"
    ],
    "successStory": "Second row, position 1. With .iloc, you ask by position."
  },
  "ds-pandas-21": {
    "title": "Concatenate DataFrames",
    "description": "Concatenate df1 and df2 with ignore_index=True, save to logs, and print logs.shape[0].",
    "narrative": "The logs came from two servers. Stack both files into a single dataset.",
    "concept": "Concatenation",
    "conceptExplanation": "concat stacks DataFrames by default. With ignore_index=True, rows receive a fresh sequential index.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nbackup = pd.DataFrame({\"gate\": [\"C\"], \"volts\": [10]})\nprint(pd.concat([df, backup], ignore_index=True)[\"gate\"].tolist())\n```\n\n```text\n['A', 'B', 'A', 'C']\n```",
    "hints": [
      "ignore_index=True resets the index to 0..N after stacking.",
      "shape[0] returns the total row count.",
      "logs = pd.concat([df1, df2], ignore_index=True)\nprint(logs.shape[0])"
    ],
    "successStory": "The records from both servers are now one table."
  },
  "ds-pandas-22": {
    "title": "Dispatches vs Deliveries",
    "description": "The stockroom logged medicine dispatches that the wards say they never received. Cross dispatches.csv with deliveries.csv in audit(dispatches, deliveries) and return the batches with a gap, following the audit rules.",
    "narrative": "The Medicine Center closed the month with numbers that don't add up: the stockroom says the insulin went out, and the Docks ward says it never arrived. The Data Engineer exported both tables. Before blaming anyone, you need to know where the gap is and whether it's real or just dirty data.",
    "concept": "Merge (Relational JOIN)",
    "conceptExplanation": "merge joins tables on a key. An inner join keeps only keys with matches on both sides.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nnames = pd.DataFrame({\"gate\": [\"B\"], \"label\": [\"backup\"]})\nprint(df.merge(names, on=\"gate\")[\"label\"].tolist())\n```\n\n```text\n['backup']\n```",
    "hints": [
      "Explore before calculating: look for repeated confirmations, empty quantities and batches that appear in one table but not the other. Each finding matches one of the audit rules.",
      "Three steps: drop the repeated confirmations (drop_duplicates), add up the delivered quantity per batch (groupby) and join with the dispatches keeping every stockroom batch (merge with how='left'). A batch with no delivery ends up with NaN: replace it with 0.",
      "confirmed = deliveries.drop_duplicates(subset='confirmation')\ndelivered = confirmed.groupby('batch', as_index=False)['quantity'].sum()\ndelivered = delivered.rename(columns={'quantity': 'delivered'})\ntable = pd.merge(dispatches, delivered, on='batch', how='left')\ntable['delivered'] = table['delivered'].fillna(0).astype(int)\ntable['gap'] = table['recorded_out'] - table['delivered']"
    ],
    "successStory": "Audit closed. Insulin batch L-105 left the stockroom with no confirmed delivery, and L-104 has 12 units of antibiotic with no destination. The rest was dirty data.",
    "brief": {
      "learningObjectives": [
        "Explore data before calculating: duplicates, nulls and unmatched keys",
        "Aggregate with groupby and cross tables with merge",
        "Pick the join type that doesn't hide records",
        "Turn business rules into cleaning steps"
      ],
      "prerequisites": [
        "ds-pandas-06",
        "ds-pandas-12",
        "ds-pandas-15"
      ],
      "evidence": [
        {
          "kind": "table",
          "id": "out",
          "title": "dispatches.csv",
          "file": "dispatches.csv"
        },
        {
          "kind": "table",
          "id": "deliveries",
          "title": "deliveries.csv",
          "file": "deliveries.csv"
        },
        {
          "kind": "report",
          "id": "rules",
          "title": "Audit rules",
          "author": "Data Engineer",
          "text": "1. Each confirmation counts only once: the ward reader sometimes writes the same confirmation twice.\n2. A delivery with no quantity wasn't confirmed: it counts as 0.\n3. A batch with no deliveries has delivered = 0.\n4. gap = recorded_out - delivered.\n5. Return only the batches with a gap other than 0, sorted by batch, with the columns batch, recorded_out, delivered and gap."
        }
      ],
      "questions": [
        {
          "id": "insulin-lot",
          "kind": "text",
          "prompt": "Which insulin batch left the stockroom and has no delivery recorded at all?"
        },
        {
          "id": "duplicate-rule",
          "kind": "choice",
          "prompt": "Confirmation C-03 appears twice. How does it count?",
          "options": [
            {
              "id": "a",
              "label": "Adding both rows: each row is a delivery.",
              "feedback": "Same confirmation, same batch, same quantity: it's the repeated write described in rule 1."
            },
            {
              "id": "b",
              "label": "Only once: it's the same confirmation written twice."
            },
            {
              "id": "c",
              "label": "The whole L-102 batch leaves the audit for having dirty data.",
              "feedback": "Dropping the batch would hide a possible gap. The rule says how to clean the data."
            }
          ]
        }
      ],
      "answerKey": {
        "insulin-lot": "L-105",
        "duplicate-rule": "b"
      },
      "checks": {
        "sample": {
          "label": "Gaps in this month's files",
          "hint": "Check the columns, the batch order and whether the batch with no deliveries shows up in the result.",
          "review": "merge with how='left'"
        },
        "duplicates": {
          "label": "Hidden case: repeated confirmations",
          "hint": "A repeated confirmation can't be added twice (rule 1).",
          "review": "drop_duplicates(subset=...)"
        },
        "nulls": {
          "label": "Hidden case: empty quantity",
          "hint": "An empty quantity counts as 0 (rule 2).",
          "review": "NaN in sums"
        },
        "missing-lot": {
          "label": "Hidden case: batch with no deliveries",
          "hint": "A stockroom batch with no deliveries must show up with delivered = 0. Which merge keeps every dispatch row?",
          "review": "merge how='left' and fillna"
        },
        "clean": {
          "label": "Hidden case: no batch with a gap",
          "hint": "With no gaps, return an empty table with the same columns."
        },
        "sorted": {
          "label": "Hidden case: result sorted by batch",
          "review": "sort_values"
        },
        "insulin-lot": {
          "label": "Insulin batch with no delivery",
          "review": "exploratory analysis"
        },
        "duplicate-rule": {
          "label": "Handling the repeated confirmation",
          "review": "data quality"
        }
      },
      "consequence": {
        "title": "Medicine Center audit",
        "message": "[CENTRAL] L-105 (insulin, 20 units) never delivered · L-104 (antibiotic) has 12 units with no destination · investigation opened"
      },
      "debrief": "Of the five apparent gaps, only two were real. The repeated C-03 confirmation would make L-102 look like it received 35 out of 25: that was dirt from the reader, fixed with drop_duplicates. The C-05 delivery with no quantity, if treated as missing data and dropped without a rule, could hide a record; the audit rule defined that it counts as 0. The decisive point was the join type. An 'inner' merge between dispatches and deliveries would drop L-105, because it has no row at all in deliveries, and the lost insulin would vanish from the report. With how='left', every batch that left the stockroom stays in the table, and the missing delivery shows up as NaN, turned into 0. That's the pattern of any reconciliation: start from the side that should have everything (the stockroom) and bring in the other side. Other solutions pass too, like using map() with the per-batch sum or concatenating the tables. The check verifies the result of the rules on several datasets, not the path."
    }
  },
  "ds-pandas-23": {
    "title": "Pivot Table",
    "description": "Create a pivot_table by City/Category, save to matrix, and print matrix.loc['RJ', 'B'].",
    "narrative": "Turn the long-format data into a summary table for the dashboard.",
    "concept": "Pivot Tables",
    "conceptExplanation": "A pivot table groups by keys and summarizes values. Use aggfunc to choose the calculation.\n\n```python\nimport pandas as pd\ndf = pd.DataFrame({\"gate\": [\"A\", \"B\", \"A\"], \"volts\": [11, 12, 14]})\nsummary = df.pivot_table(index=\"gate\", values=\"volts\", aggfunc=\"sum\")\nprint(summary.loc[\"A\", \"volts\"])\n```\n\n```text\n25\n```",
    "hints": [
      "Use index='City', columns='Category', values='Sales', aggfunc='sum'.",
      "Then retrieve the cell with matrix.loc['RJ', 'B'].",
      "matrix = df.pivot_table(index='City', columns='Category', values='Sales', aggfunc='sum')\nprint(matrix.loc['RJ', 'B'])"
    ],
    "successStory": "The table became a grid: city in the rows, category in the columns. The dashboard reads it at a glance."
  },
  "ds-numpy-01": {
    "title": "NumPy Array",
    "description": "Import numpy as np. Create an array from [1,2,3,4,5], multiply by 10, and print.",
    "narrative": "Python lists are too slow for heavy math. Switch to NumPy arrays.",
    "concept": "NumPy Arrays",
    "conceptExplanation": "NumPy array arithmetic works element by element when the shapes are compatible.\n\n```python\nimport numpy as np\nvolts = np.array([11, 12, 14])\nprint(volts + 1)\n```\n\n```text\n[12 13 15]\n```",
    "hints": [
      "Import using the standard alias: 'import numpy as np'. This is the universal scientific computing standard.",
      "np.array(lst) converts the list. Unlike Python lists (where list * 10 duplicates items), NumPy arrays perform element-wise arithmetic.",
      "arr = np.array(items)\nprint(arr * 10)"
    ],
    "successStory": "The array multiplied everything by 10 in one go, no loop. That's why I work with NumPy."
  },
  "ds-numpy-02": {
    "title": "NumPy Statistics",
    "description": "Given the array 'temp' = np.array([22,28,35,19,41]), print its mean and standard deviation (one per line).",
    "narrative": "The temperature sensors sent their readings. Calculate the mean and standard deviation to spot anomalies.",
    "concept": "Statistics with NumPy",
    "conceptExplanation": "NumPy functions summarize an array. In a matrix, axis=0 works down the rows and gives one result per column.\n\n```python\nimport numpy as np\nreadings = np.array([[10, 12], [14, 16]])\nprint(readings.mean(axis=0))\n```\n\n```text\n[12. 14.]\n```",
    "hints": [
      "np.mean(arr) calculates the mean; np.std(arr) calculates the standard deviation. Both return a scalar.",
      "Print on separate lines using two distinct print() calls.",
      "print(np.mean(temp))\nprint(np.std(temp))"
    ],
    "successStory": "Mean and deviation of the temperatures. A reading far from the mean deserves a closer look."
  },
  "ds-numpy-03": {
    "title": "Special Arrays",
    "description": "Create an array of zeros with shape (3,) using np.zeros and print it.",
    "narrative": "To set up buffers or model weights, start with zeros.",
    "concept": "Array Initialization",
    "conceptExplanation": "zeros, ones, and full create arrays of a known size. Pass a tuple for multiple dimensions.\n\n```python\nimport numpy as np\nprint(np.full((2, 3), 7))\n```\n\n```text\n[[7 7 7]\n [7 7 7]]\n```",
    "hints": [
      "np.zeros(shape) creates an array pre-filled with zeros. shape can be an int (1D) or a tuple (multi-D).",
      "For a 1D 3-element array, pass 3 or (3,). Elements default to float. Related: np.ones, np.full.",
      "print(np.zeros(3))"
    ],
    "successStory": "Three zeros, ready to receive data."
  },
  "ds-numpy-04": {
    "title": "Sequences with arange",
    "description": "Create an array with numbers 0,1,2,...,9 using np.arange(10) and print it.",
    "narrative": "To generate sequences (timestamps, IDs), arange is the quick option.",
    "concept": "Sequences (arange/linspace)",
    "conceptExplanation": "arange takes a step and excludes the end. linspace takes a point count and includes the end by default.\n\n```python\nimport numpy as np\nprint(np.arange(0, 5, 2))\nprint(np.linspace(0, 1, 3))\n```\n\n```text\n[0 2 4]\n[0.  0.5 1. ]\n```",
    "hints": [
      "np.arange(N) behaves like range(N) but returns a NumPy array: [0, 1, ..., N-1].",
      "Full syntax: np.arange(start, stop, step), exclusive of stop. For float intervals, prefer np.linspace.",
      "print(np.arange(10))"
    ],
    "successStory": "From 0 to 9, without typing each one."
  },
  "ds-numpy-05": {
    "title": "Reshape",
    "description": "Given arr = np.arange(6), reshape it to (2, 3) and print the resulting matrix.",
    "narrative": "A neural network expects an exact shape. Reshape the array.",
    "concept": "Reshape and Tensor Shapes",
    "conceptExplanation": "reshape reorganizes the same elements. The product of the new dimensions must preserve the total count.\n\n```python\nimport numpy as np\nvalues = np.arange(6).reshape(2, 3)\nprint(values)\n```\n\n```text\n[[0 1 2]\n [3 4 5]]\n```",
    "hints": [
      "arr.reshape(rows, cols) alters geometry without changing values. Total elements must match (2*3=6, matching len).",
      "For automatic dimension inference, pass -1: arr.reshape(2, -1) lets NumPy resolve the missing dimension.",
      "print(arr.reshape(2, 3))"
    ],
    "successStory": "Six values, now in 2 rows and 3 columns. Same numbers, new shape."
  },
  "ds-numpy-06": {
    "title": "Boolean Mask",
    "description": "Given arr = np.array([1,5,3,8,2]), print only elements greater than 3.",
    "narrative": "Vectorized filters in NumPy follow the same logic as in pandas.",
    "concept": "Boolean Mask",
    "conceptExplanation": "Indexing an array with a Boolean mask returns only elements where the mask is True.\n\n```python\nimport numpy as np\nvolts = np.array([11, 12, 14])\nprint(volts[volts >= 12])\n```\n\n```text\n[12 14]\n```",
    "hints": [
      "Direct comparison yields a boolean array: arr > 3 evaluates to [False, True, False, True, False].",
      "Index the array with that boolean mask: arr[arr > 3] extracts only entries satisfying the condition.",
      "print(arr[arr > 3])"
    ],
    "successStory": "Only the values greater than 3. The mask filtered them all at once."
  },
  "ds-numpy-07": {
    "title": "Random Numbers",
    "description": "After np.random.seed(0), generate 3 uniform random numbers in [0,1) with np.random.rand(3) and print them.",
    "narrative": "For simulations, synthetic data or weight initialization, generate controlled random noise.",
    "concept": "Random Number Generation",
    "conceptExplanation": "Use a seed to repeat a pseudorandom sequence. integers excludes its upper bound by default.\n\n```python\nimport numpy as np\nrng = np.random.default_rng(7)\nprint(rng.integers(1, 7, size=4))\n```",
    "hints": [
      "np.random.rand(N) generates N uniform random floats in [0, 1). For Gaussian/normal distributions: np.random.randn(N).",
      "After np.random.seed(0), the pseudo-random sequence is fully deterministic: yielding identical values on every run.",
      "print(np.random.rand(3))"
    ],
    "successStory": "Three random numbers, but with a fixed seed. Anyone who runs it again will see the same values."
  },
  "ds-viz-01": {
    introStory: "This is the room AURORA watches the city from. Dashboards, charts, heatmaps. If we learn to read what she reads, we'll see the city through her eyes.",
    "title": "First Plot",
    "description": "Import matplotlib.pyplot as plt. Plot [1,2,3] and display it with plt.show().",
    "narrative": "Start the defense system's chart renderer.",
    "concept": "Matplotlib and Pyplot",
    "conceptExplanation": "pyplot provides functions to create and display plots. In plot(x, y), each x pairs with the y at the same position.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([1, 2, 3], [11, 12, 14])\nplt.show()\n```",
    "hints": [
      "The alias 'plt' is the universal standard for matplotlib.pyplot.",
      "plt.plot(data) constructs the line chart; plt.show() renders the output canvas.",
      "plt.plot([1, 2, 3])\nplt.show()"
    ],
    "successStory": "The first chart is on screen. Now we can show what the numbers hide."
  },
  "ds-viz-02": {
    "title": "Title and Labels",
    "description": "Set title 'Attacks per Hour', xlabel 'Hour', ylabel 'Count' and display.",
    "narrative": "A chart without context says nothing.",
    "concept": "Plot Annotation",
    "conceptExplanation": "Give the chart a title and use axis labels to describe what each dimension measures and in what units.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2], [11, 12, 14])\nplt.title(\"Radio power\")\nplt.xlabel(\"Time (s)\")\nplt.ylabel(\"Voltage (V)\")\nplt.show()\n```",
    "hints": [
      "Each function takes a string: plt.title (title), plt.xlabel (X axis), plt.ylabel (Y axis).",
      "Call order between title/xlabel/ylabel does not matter; just ensure plt.show() is the FINAL call.",
      "plt.title('Attacks per Hour')\nplt.xlabel('Hour')\nplt.ylabel('Count')\nplt.show()"
    ],
    "successStory": "With a title and labels, anyone can read the chart without me there to explain it."
  },
  "ds-viz-03": {
    "title": "Bar Chart",
    "description": "Plot bars with categories=['Core','Edge','DMZ'] and values=[12,7,4]. Display the chart.",
    "narrative": "Compare the number of intrusions across sectors.",
    "concept": "Bar Chart",
    "conceptExplanation": "A bar chart compares categories. Each label gets a bar whose height represents its value.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.bar([\"north\", \"south\"], [8, 5])\nplt.ylabel(\"Repairs\")\nplt.show()\n```",
    "hints": [
      "plt.bar(x_axis, heights). x can contain strings or numbers: matplotlib handles both.",
      "Both lists must share identical lengths.",
      "plt.bar(categories, values)\nplt.show()"
    ],
    "successStory": "The Core has the tallest bar, well above the others."
  },
  "ds-viz-04": {
    "title": "Scatter Plot",
    "description": "Plot points with x=[1,2,3,4], y=[10,15,13,20] using scatter. Display the chart.",
    "narrative": "Each point is a detected operator. A scatter plot shows clusters and outliers.",
    "concept": "Scatter Plot",
    "conceptExplanation": "Use scatter to compare two measurements per observation. Each point gets its own x-y pair.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.scatter([6, 10, 14], [3, 4, 7])\nplt.xlabel(\"Distance (m)\")\nplt.ylabel(\"Delay (ms)\")\nplt.show()\n```",
    "hints": [
      "plt.scatter(x, y) plots one point per (x[i], y[i]) coordinate pair. Unlike plot(), it does NOT connect points with lines.",
      "It is the standard diagnostic tool for examining correlation between dual numeric features.",
      "plt.scatter(x, y)\nplt.show()"
    ],
    "successStory": "Each dot is a record. The ones far from the group are the first to look into."
  },
  "ds-viz-05": {
    "title": "Histogram",
    "description": "Plot the histogram of data=[1,2,2,3,3,3,4,4,5] and display it.",
    "narrative": "See how the values spread across ranges.",
    "concept": "Histogram",
    "conceptExplanation": "A histogram groups numeric values into intervals. The height of each bar counts observations in that interval.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.hist([3, 4, 4, 6, 9, 11], bins=[0, 5, 10, 15])\nplt.show()\n```",
    "hints": [
      "plt.hist(data) groups values into 'bins' and plots frequency counts per bucket.",
      "Parameter bins configures bucket granularity: plt.hist(data, bins=20). Default is 10.",
      "plt.hist(data)\nplt.show()"
    ],
    "successStory": "The histogram shows where the values pile up. An average alone would hide that."
  },
  "ds-viz-06": {
    "title": "Pie Chart",
    "description": "Plot a pie chart with values=[30,20,50] and display it.",
    "narrative": "Show the share of each traffic source.",
    "concept": "Pie Chart",
    "conceptExplanation": "In a pie chart, each wedge represents a value's share of the sum. Use parts of the same total.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.pie([8, 2], labels=[\"ready\", \"offline\"], autopct=\"%1.0f%%\")\nplt.show()\n```",
    "hints": [
      "plt.pie(values) draws proportional wedges that together comprise the complete circle.",
      "Useful arguments: labels=[...] (wedge labels), autopct='%.1f%%' (displays percentage numbers).",
      "plt.pie(values)\nplt.show()"
    ],
    "successStory": "The pie shows each source's share. The biggest is half the traffic."
  },
  "ds-viz-07": {
    "title": "Boxplot",
    "description": "Plot the boxplot of data=[1,2,3,4,5,100] and display it. (Visually detects outliers.)",
    "narrative": "Show the quartiles and find the outliers in a single figure.",
    "concept": "Boxplot",
    "conceptExplanation": "The box spans the middle quartiles and the inner line marks the median. Points beyond the whiskers are shown separately.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.boxplot([7, 8, 9, 10, 11, 30])\nplt.show()\n```",
    "hints": [
      "plt.boxplot(data) renders the central 'box' representing the 25%-75% quartiles with the median line inside.",
      "Points extending past the whiskers (typically 1.5*IQR) are rendered as isolated outlier dots.",
      "plt.boxplot(data)\nplt.show()"
    ],
    "successStory": "The 100 sits alone, far from the box. A boxplot shows at once what breaks the pattern."
  },
  "ds-viz-08": {
    "title": "Multiple Lines",
    "description": "Plot two series on the same chart: series1=[1,3,2,4] and series2=[2,1,3,5]. Display the chart.",
    "narrative": "Compare two trends overlaid on the same figure.",
    "concept": "Multiple Data Series",
    "conceptExplanation": "Plot comparable series on the same axes. Label each series so the legend can distinguish them.\n\n```python-external\nimport matplotlib.pyplot as plt\nhours = [1, 2, 3]\nplt.plot(hours, [5, 6, 8], label=\"Inbound\")\nplt.plot(hours, [4, 5, 5], label=\"Outbound\")\nplt.legend()\nplt.show()\n```",
    "hints": [
      "Every plt.plot() call adds a new series to the active canvas: do not call show() until all lines are drawn.",
      "Execute plt.plot(series1), then plt.plot(series2), and conclude with plt.show().",
      "plt.plot(series1)\nplt.plot(series2)\nplt.show()"
    ],
    "successStory": "Both series on the same chart. It's easy to see where they cross."
  },
  "ds-viz-09": {
    "title": "Line Color",
    "description": "Plot [1,2,3] in red using parameter color='red'. Display it.",
    "narrative": "Use color to highlight the critical points.",
    "concept": "Plot Styling with Color",
    "conceptExplanation": "The color argument controls the color. A recognized name or a hexadecimal code is valid.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.bar([\"A\", \"B\"], [6, 8], color=[\"#476f83\", \"#91684c\"])\nplt.show()\n```",
    "hints": [
      "Pass color='color_name' into plt.plot(). Accepted names include 'red', 'blue', 'green', 'black', etc.",
      "Hex codes are also supported: color='#FF5733', as well as normalized RGB tuples.",
      "plt.plot([1, 2, 3], color='red')\nplt.show()"
    ],
    "successStory": "The line is red now. Color draws the eye to what matters."
  },
  "ds-viz-10": {
    "title": "Dashed Line",
    "description": "Plot [1,2,3] with linestyle='--' (dashed). Display it.",
    "narrative": "Dashed lines show forecasts or targets, as opposed to real data.",
    "concept": "Line Styles",
    "conceptExplanation": "Use linestyle to distinguish series even when viewed without color. The \"--\" option draws a dashed line.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2], [12, 12, 12], linestyle=\"--\")\nplt.show()\n```",
    "hints": [
      "Pass linestyle='--' for dashed line rendering. Alternatives: '-' (solid, default), ':' (dotted), '-.' (dash-dot).",
      "Shorthand syntax: pass formatting as a positional string: plt.plot(data, '--').",
      "plt.plot([1, 2, 3], linestyle='--')\nplt.show()"
    ],
    "successStory": "A dashed line is a forecast, a solid line is real data. Readers won't mix them up."
  },
  "ds-viz-11": {
    "title": "Markers",
    "description": "Plot [1,2,3] with marker='o' (circular markers on points). Display it.",
    "narrative": "Mark each observed point, especially when there are few samples.",
    "concept": "Data Markers",
    "conceptExplanation": "A marker identifies individual observations along a line. The \"o\" option draws circles.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2], [9, 12, 11], marker=\"o\")\nplt.show()\n```",
    "hints": [
      "marker='o' embeds circle markers at each point coordinate. Alternatives: 's' (square), '^' (triangle), '*' (star), 'x' (x).",
      "Scale size with markersize=10. Without markers (default), only the connecting line is drawn.",
      "plt.plot([1, 2, 3], marker='o')\nplt.show()"
    ],
    "successStory": "Each measurement has its own circle. With so few points, you can see every one."
  },
  "ds-viz-12": {
    "title": "Legend",
    "description": "Plot two series with label='A' and label='B', add plt.legend(), and display.",
    "narrative": "Without a legend, nobody knows which line is which.",
    "concept": "Legend",
    "conceptExplanation": "legend uses the labels supplied to the series. Use loc to place it away from the data.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([1, 2], [4, 8], label=\"Gate A\")\nplt.legend(loc=\"upper left\")\nplt.show()\n```",
    "hints": [
      "Pass label='name' into each plot call. Afterwards, invoke plt.legend(): it reads the labels and renders the legend box.",
      "plt.legend(loc='upper left') anchors placement; 'best' (default) automatically finds an unobtrusive corner.",
      "plt.plot([1,2,3], label='A')\nplt.plot([3,2,1], label='B')\nplt.legend()\nplt.show()"
    ],
    "successStory": "With a legend, nobody has to guess which line is which."
  },
  "ds-viz-13": {
    "title": "Grid",
    "description": "Plot [1,2,3], add plt.grid(True), and display.",
    "narrative": "A background grid makes the values easier to read for the field technicians.",
    "concept": "Grid",
    "conceptExplanation": "A grid helps you follow a tick mark to the data. Use axis to limit it to one direction.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.bar([\"A\", \"B\"], [4, 8])\nplt.grid(axis=\"y\", alpha=0.25)\nplt.show()\n```",
    "hints": [
      "plt.grid(True) enables reference gridlines. False (default) leaves background clean.",
      "Customize style: plt.grid(True, linestyle='--', alpha=0.5), for a subtle semi-transparent dashed grid.",
      "plt.plot([1,2,3])\nplt.grid(True)\nplt.show()"
    ],
    "successStory": "The background grid helps read each point's exact value."
  },
  "ds-viz-14": {
    "title": "Axis Limits",
    "description": "Plot [1,2,3] and force the Y-axis bounds between 0 and 10 with plt.ylim(0, 10). Display it.",
    "narrative": "Control the scale to avoid misleading charts.",
    "concept": "Axis Limits (xlim/ylim)",
    "conceptExplanation": "Axis limits control the visible range of the plot. The data remain in the plot object.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2, 3], [11, 12, 13, 14])\nplt.xlim(1, 3)\nplt.ylim(10, 15)\nplt.show()\n```",
    "hints": [
      "plt.ylim(min, max) locks Y-axis boundaries; plt.xlim(min, max) locks X-axis boundaries.",
      "By default, matplotlib auto-scales to data bounds. Enforcing limits is vital for standardizing comparison across charts.",
      "plt.plot([1,2,3])\nplt.ylim(0, 10)\nplt.show()"
    ],
    "successStory": "The axis runs from 0 to 10. A trimmed scale makes a small difference look huge. I know. I've done it."
  },
  "ds-viz-15": {
    "title": "Tick Rotation",
    "description": "Plot categories=['January','February','March'] as bars and rotate the X-axis ticks by 45 degrees.",
    "narrative": "Long labels on the X axis overlap. Rotate them so they can be read.",
    "concept": "Tick Customization",
    "conceptExplanation": "Supply tick positions and their matching labels. Positions remain in the plot's coordinates.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2], [5, 8, 6])\nplt.xticks([0, 1, 2], [\"Mon\", \"Tue\", \"Wed\"])\nplt.show()\n```",
    "hints": [
      "After plt.bar(), call plt.xticks(rotation=45). You can use -45 to angle in the opposite direction.",
      "To assign custom labels simultaneously: plt.xticks(positions, labels, rotation=45).",
      "plt.bar(categories, values)\nplt.xticks(rotation=45)\nplt.show()"
    ],
    "successStory": "Tilted labels, none overlapping."
  },
  "ds-viz-16": {
    "title": "Subplots",
    "description": "Create 1 figure with 2 subplots side by side using plt.subplots(1, 2) and print 'Subplots created.'.",
    "narrative": "The dashboard needs several charts in the same figure.",
    "concept": "Subplots",
    "conceptExplanation": "subplots returns a figure and its axes. Call each axis's methods to control its panel.\n\n```python-external\nimport matplotlib.pyplot as plt\nfig, (left, right) = plt.subplots(1, 2)\nleft.bar([\"A\", \"B\"], [4, 7])\nright.plot([1, 2], [12, 11])\nplt.show()\n```",
    "hints": [
      "fig, axes = plt.subplots(nrows, ncols) generates ONE figure with a grid of subplots, returning both figure and axes handles.",
      "axes is an array (for multiple panels) or a single Axes instance. Call axes[0].plot(...) to render onto individual subplots.",
      "fig, axes = plt.subplots(1, 2)\nprint('Subplots created.')"
    ],
    "successStory": "Two charts side by side in one figure. That's the start of a dashboard."
  },
  "ds-viz-17": {
    "title": "Figure Size",
    "description": "Create a figure with figsize=(10, 4) using plt.figure and print 'Figure customized.'.",
    "narrative": "For reports, use the same chart size every time.",
    "concept": "Figure Dimensions",
    "conceptExplanation": "figsize sets width and height in inches. Along with DPI, it determines raster image dimensions.\n\n```python-external\nimport matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(6, 3), dpi=100)\nax.plot([0, 1], [9, 12])\nplt.show()\n```",
    "hints": [
      "plt.figure(figsize=(width, height)): specified in inches. Default is typically (6.4, 4.8).",
      "Invoke BEFORE executing plotting routines: subsequent plot commands bind to this initialized canvas.",
      "plt.figure(figsize=(10, 4))\nprint('Figure customized.')"
    ],
    "successStory": "The figure now has the standard report size."
  },
  "ds-viz-18": {
    "title": "Save Figure",
    "description": "After plotting, call plt.savefig('chart.png') to save the file.",
    "narrative": "Export the charts to use in reports and presentations.",
    "concept": "Figure Export",
    "conceptExplanation": "savefig writes the figure to a file. The extension indicates the format and DPI controls pixel density for formats such as PNG.\n\n```python-external\nimport matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([0, 1], [9, 12])\nfig.savefig(\"readings.png\", dpi=150, bbox_inches=\"tight\")\n```",
    "hints": [
      "plt.savefig('filename.ext') serializes output matching the chosen file extension: .png, .pdf, .svg, .jpg.",
      "For high fidelity: dpi=300. For transparent backgrounds: transparent=True.",
      "plt.savefig('chart.png')"
    ],
    "successStory": "The chart is a file now. We can attach it to the report and send it to whoever needs it."
  },
  "ds-viz-19": {
    "title": "Annotation",
    "description": "Add an annotation 'Peak' at coordinate (2, 10) with plt.annotate.",
    "narrative": "Mark the important events right on the chart.",
    "concept": "Annotations",
    "conceptExplanation": "Use annotate to connect text to a point. xy marks the data and xytext positions the label.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([0, 1, 2], [2, 7, 3])\nplt.annotate(\"peak\", xy=(1, 7), xytext=(1.25, 6), arrowprops={\"arrowstyle\": \"->\"})\nplt.show()\n```",
    "hints": [
      "plt.annotate('text', xy=(x, y)) anchors text at coordinates. xy represents data coordinates.",
      "To add a pointer arrow: arrowprops=dict(arrowstyle='->'). To offset text from the target vertex: xytext=(x2, y2).",
      "plt.annotate('Peak', xy=(2, 10))"
    ],
    "successStory": "The peak is marked now. Nobody will skim past it."
  },
  "ds-viz-20": {
    "title": "Log Scale",
    "description": "Use plt.yscale('log') to set the Y-axis to a logarithmic scale.",
    "narrative": "Data that spans several orders of magnitude needs a log scale.",
    "concept": "Logarithmic Scale",
    "conceptExplanation": "On a log scale, equal distances correspond to equal ratios. Use positive values on a standard log axis.\n\n```python-external\nimport matplotlib.pyplot as plt\nplt.plot([1, 2, 3], [10, 100, 1000])\nplt.yscale(\"log\")\nplt.show()\n```",
    "hints": [
      "plt.yscale('log') switches the Y-axis to logarithmic scaling. Equivalent for horizontal: plt.xscale('log').",
      "Vital when data spans several orders of magnitude (1 to 1,000,000): on linear axes, smaller values flatten out completely.",
      "plt.yscale('log')\nplt.show()"
    ],
    "successStory": "On a log scale, small values don't vanish next to the big ones."
  },
  "ds-viz-21": {
    "title": "Heatmap (Seaborn)",
    "description": "Use sns.heatmap(matrix, annot=True, cmap='coolwarm'), display it, and print cell [0][1].",
    "narrative": "See the correlations between 50 variables in one chart.",
    "concept": "Seaborn Heatmap",
    "conceptExplanation": "A heatmap represents matrix values with color. Read the color scale to interpret the shades.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.heatmap([[2, 8], [5, 4]], annot=True, cmap=\"Blues\")\nplt.show()\n```",
    "hints": [
      "annot=True prints values inside cells; cmap='coolwarm' highlights high and low values.",
      "After displaying the chart, index the matrix as a 2D list: matrix[row][column].",
      "sns.heatmap(matrix, annot=True, cmap='coolwarm')\nplt.show()\nprint(matrix[0][1])"
    ],
    "successStory": "The heatmap shows which variables move together. The stronger the color, the stronger the link."
  },
  "ds-viz-22": {
    "title": "Seaborn Countplot",
    "description": "Use sns.countplot(x=values), display it, and print the sorted unique categories.",
    "narrative": "Count the occurrences of each category automatically.",
    "concept": "Seaborn Countplot",
    "conceptExplanation": "countplot counts observations in each category. The input has one row per observation.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.countplot(x=[\"north\", \"south\", \"north\", \"north\"])\nplt.show()\n```",
    "hints": [
      "Use sns.countplot(x=values) to construct the chart.",
      "set(values) removes duplicates; sorted(...) arranges the unique categories in order.",
      "categories = sorted(set(values))\nprint(categories)"
    ],
    "successStory": "One bar per category, counted automatically."
  },
  "ds-viz-23": {
    "title": "Seaborn Barplot",
    "description": "With sns.barplot, plot x and y. Then identify and print the category with the highest value.",
    "narrative": "Compare aggregated metrics per category with statistical bars.",
    "concept": "Seaborn Barplot",
    "conceptExplanation": "In Seaborn, barplot estimates a numeric summary by category. Its default estimator is the mean.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.barplot(x=[\"A\", \"A\", \"B\", \"B\"], y=[10, 12, 8, 16], errorbar=None)\nplt.show()\n```",
    "hints": [
      "max(y) locates the highest numeric value.",
      "y.index(max(y)) returns the index position of that peak; use that index on x.",
      "largest = x[y.index(max(y))]\nprint(largest)"
    ],
    "successStory": "The bars compare the categories, and the tallest one stands out."
  },
  "ds-viz-24": {
    "title": "Seaborn Histplot",
    "description": "Plot data with sns.histplot using bins=3. Then print the range max(data)-min(data).",
    "narrative": "A modern histogram with more statistical control than matplotlib's.",
    "concept": "Seaborn Histplot",
    "conceptExplanation": "histplot groups numeric data into intervals. binwidth controls the width of those intervals.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.histplot(x=[3, 4, 4, 6, 9, 11], binwidth=3)\nplt.show()\n```",
    "hints": [
      "Pass bins=3 inside sns.histplot(...).",
      "Range is the difference between maximum and minimum values.",
      "sns.histplot(data, bins=3)\nplt.show()\nprint(max(data) - min(data))"
    ],
    "successStory": "Three bins and the data's range. Now we know how low and how high the values go."
  },
  "ds-viz-25": {
    "title": "Seaborn Boxplot",
    "description": "Plot the boxplot of data=[1,2,3,4,5,100] with sns.boxplot. Display it.",
    "narrative": "Seaborn's boxplot is common in statistical reports.",
    "concept": "Seaborn Boxplot",
    "conceptExplanation": "A box plot by category helps compare medians and spread on the same scale.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.boxplot(x=[\"A\", \"A\", \"A\", \"B\", \"B\", \"B\"], y=[9, 11, 12, 4, 8, 16])\nplt.show()\n```",
    "hints": [
      "sns.boxplot(y=lst) generates a vertical boxplot. Use x= for horizontal orientation.",
      "With a DataFrame: sns.boxplot(data=df, x='category', y='value') generates side-by-side comparative boxplots.",
      "sns.boxplot(y=[1,2,3,4,5,100])\nplt.show()"
    ],
    "successStory": "The same boxplot, now with seaborn. The 100 is still out there on its own."
  },
  "ds-viz-26": {
    "title": "Seaborn Violinplot",
    "description": "Plot the violin of data=[1,2,3,4,5] with sns.violinplot. Display it.",
    "narrative": "The violin plot combines a box and a density curve in one shape.",
    "concept": "Seaborn Violinplot",
    "conceptExplanation": "A violin shows an estimated density. Wider regions indicate a higher concentration of observations.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.violinplot(x=[\"A\"] * 5 + [\"B\"] * 5, y=[3, 4, 4, 5, 7, 5, 7, 8, 8, 10], cut=0)\nplt.show()\n```",
    "hints": [
      "sns.violinplot(y=lst) plots the 'violin': shape mirrors density distribution; width corresponds to frequency.",
      "Combines boxplot statistics (quartiles at the core) with KDE (density contours along borders).",
      "sns.violinplot(y=[1,2,3,4,5])\nplt.show()"
    ],
    "successStory": "The violin shows where values cluster and where they thin out."
  },
  "ds-viz-27": {
    "title": "Seaborn Lineplot",
    "description": "Use sns.lineplot(x=[1,2,3], y=[1,4,9]) and display it.",
    "narrative": "A modern line plot with automatic confidence intervals.",
    "concept": "Seaborn Lineplot",
    "conceptExplanation": "Use lineplot to connect measurements along an order, such as time or distance. By default, points at the same x are aggregated.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.lineplot(x=[0, 1, 2], y=[11, 12, 14], marker=\"o\")\nplt.show()\n```",
    "hints": [
      "sns.lineplot(x=..., y=...): signature mirrors plt.plot while adding automated statistical features.",
      "When multiple y values exist for a single x coordinate, it calculates the mean and renders a shaded confidence interval.",
      "sns.lineplot(x=[1,2,3], y=[1,4,9])\nplt.show()"
    ],
    "successStory": "The line shows the trend: the values climb faster and faster."
  },
  "ds-viz-28": {
    "title": "Seaborn Scatterplot",
    "description": "Use sns.scatterplot(x=[1,2,3], y=[4,5,6]) and display it.",
    "narrative": "Seaborn's scatter plot can show more variables at once.",
    "concept": "Seaborn Scatterplot",
    "conceptExplanation": "scatterplot can use hue to show groups while keeping the same two measurements on the axes.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.scatterplot(x=[3, 5, 6, 8], y=[6, 10, 4, 7], hue=[\"A\", \"A\", \"B\", \"B\"])\nplt.show()\n```",
    "hints": [
      "sns.scatterplot(x=..., y=...): Seaborn's scatter implementation. Accepts hue, size, and style to map features to aesthetics.",
      "Using DataFrames: sns.scatterplot(data=df, x='col1', y='col2', hue='category').",
      "sns.scatterplot(x=[1,2,3], y=[4,5,6])\nplt.show()"
    ],
    "successStory": "Points on the chart, with seaborn's look. Color and size can come later."
  },
  "ds-viz-29": {
    "title": "Pairplot",
    "description": "Use sns.pairplot(df, hue='species') and print how many columns exist in df.",
    "narrative": "Every relationship between the variables in a single call. One of the most useful tools for exploring data.",
    "concept": "Pairplot",
    "conceptExplanation": "A pair plot puts individual distributions on the diagonal and pairwise comparisons in the other cells.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nimport pandas as pd\nreadings = pd.DataFrame({\"volts\": [11, 12, 14, 15], \"delay\": [8, 7, 7, 5]})\nsns.pairplot(readings, diag_kind=\"hist\")\nplt.show()\n```",
    "hints": [
      "hue='species' stratifies points by class color.",
      "Since df here is a dictionary, len(df) counts the keys/columns.",
      "sns.pairplot(df, hue='species')\nprint(len(df))"
    ],
    "successStory": "One call, and every pair of columns shows up side by side."
  },
  "ds-viz-30": {
    "title": "Regression (regplot)",
    "description": "Use sns.regplot with x and y. Calculate the simple slope between the first and last point and print it.",
    "narrative": "Show the correlation AND the linear trend in one chart.",
    "concept": "Regplot (Visual Regression)",
    "conceptExplanation": "regplot overlays a fitted line on the points. The line summarizes a trend and cannot establish causation by itself.\n\n```python-external\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nsns.regplot(x=[1, 2, 3, 4], y=[5, 7, 8, 11], ci=None)\nplt.show()\n```",
    "hints": [
      "The slope between two points is delta_y / delta_x.",
      "Use list indices: y[-1] - y[0] and x[-1] - x[0].",
      "slope = (y[-1] - y[0]) / (x[-1] - x[0])\nprint(slope)"
    ],
    "successStory": "The line shows the trend, and the slope says how much y rises with each step in x."
  }
};
