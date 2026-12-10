import type { LocalizedChallengeFields } from './worlds_en';

export const CHALLENGES_EN_DS1A: Record<string, LocalizedChallengeFields> = {
  "ds-pandas-01": {
    introStory: "Operator... the Bunker logs don't lie. The Core is AURORA, the intelligence that governs the city, and she's the one who isolated the sectors. To reach her, we need to understand how she was built. It all started here, at the Refinery, with the citizens' data.",
    "title": "The First DataFrame",
    "description": "Import pandas as pd. Create a DataFrame from the dictionary 'data' and print it.",
    "narrative": "The Refinery stored three operators’ access levels in lists. Arrange the records in a table so they can be compared.",
    "concept": "DataFrames",
    "conceptExplanation": "The DataFrame is the main data structure in pandas. Think of a spreadsheet or a SQL table: rows (records) and columns (attributes), with a numeric index added automatically. When you build it from a dictionary, each key becomes a column name and each list becomes that column's data. Most data analysis in Python goes through DataFrames, and plotting (matplotlib, seaborn) and ML (scikit-learn) libraries take them as input.",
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
    "conceptExplanation": "Selecting one column of a DataFrame returns a Series: a one-dimensional pandas structure with an index, similar to a NumPy array but with labels. df['col'] always works; df.col is a shortcut that only works when the name is a valid Python identifier. A Series has the column methods you will use all the time: .mean(), .max(), .unique(), .value_counts().",
    "hints": [
      "To access a column, use square brackets with its name in quotes: df['col_name']. The return value is a Series (an isolated column).",
      "Alternatively, you can use attribute notation: df.IP, but this only works if the column name has no spaces or special characters.",
      "print(df['IP'])"
    ],
    "successStory": "IPs extracted. The remaining fields have been purged."
  },
  "ds-pandas-03": {
    "title": "Multiple Columns",
    "description": "Select and print the columns 'IP' and 'Risk' simultaneously.",
    "narrative": "The analysts asked for a subset with IPs and risk. The other columns are noise in this report.",
    "concept": "Multiple Column Selection",
    "conceptExplanation": "To select more than one column, pass a list of names. That is why there are double brackets: df[['a', 'b']]. The outer pair is the indexing operator and the inner pair is the Python list. The result is a new DataFrame (not a Series), so it keeps the table shape. It is the usual way to keep only the columns you need before analysing or plotting.",
    "hints": [
      "For multiple columns, pass a list of names inside the brackets. Note the double brackets: df[[...]].",
      "Unlike a single column (which returns a Series), selecting multiple columns returns a DataFrame.",
      "print(df[['IP', 'Risk']])"
    ],
    "successStory": "Subset created. Lean operational report."
  },
  "ds-pandas-04": {
    "title": "Anomaly Filtering",
    "description": "Print only the rows where 'Risk' is greater than 8.",
    "narrative": "The firewall intercepted suspicious packets. Isolate only the high-risk threats.",
    "concept": "Boolean Indexing",
    "conceptExplanation": "A comparison on a column (>, <, ==, !=) returns a boolean Series: one True or False per row. Put it inside square brackets and the DataFrame keeps only the rows marked True. You will use this pattern all the time: to filter outliers, split groups and isolate errors. To combine conditions, use & and |, with each condition in parentheses. Python's 'and' and 'or' do not work here.",
    "hints": [
      "Filtering uses square brackets with a CONDITION: df[df['col'] > value]. The condition evaluates to True/False per row; pandas keeps only the True rows.",
      "To combine conditions, use & (and) and | (or) with parentheses: df[(df['a'] > 5) & (df['b'] < 10)]. Do NOT use Python's 'and'/'or' here.",
      "print(df[df['Risk'] > 8])"
    ],
    "successStory": "Anomalies isolated. CyberSec alerted."
  },
  "ds-pandas-05": {
    "title": "Derived Column",
    "description": "Create the column 'Balance' = Attacks - Defenses and print the DataFrame.",
    "narrative": "Lia and Vicente logged incidents at two posts. Calculate the difference between Attacks and Defenses for each record.",
    "concept": "Feature Engineering",
    "conceptExplanation": "Feature engineering means creating new columns from the ones you already have, and it is often one of the steps that helps a model most. In pandas, arithmetic between columns is vectorized: it runs in C, element by element, with no loop on your side. Assigning to a new name creates the column; assigning to an existing name replaces it. You can chain operations (df['A'] * df['B'] + 10), apply functions (df['A'].apply(lambda x: x**2)) or use conditions (np.where).",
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
    "conceptExplanation": "groupby() follows split-apply-combine: it splits the DataFrame into groups by a key, applies a function to each group and joins the results into one table. It is the same idea as SQL GROUP BY. Any question like 'what is the total or mean per category?' is a groupby. Common aggregations: sum(), mean(), count(), min(), max(), std(). For several at once, use .agg(['sum', 'mean']). To group by more than one column, pass a list: groupby(['Country', 'City']).",
    "hints": [
      "Use df.groupby('Sector')['Accesses'].agg(['sum', 'mean']).",
      "Then access row Core and column sum with .loc.",
      "summary = df.groupby('Sector')['Accesses'].agg(['sum', 'mean'])\nprint(summary.loc['Core', 'sum'])"
    ],
    "successStory": "Core sector identified as a critical vulnerability hotspot."
  },
  "ds-pandas-07": {
    "title": "Inspection with .head()",
    "description": "DataFrame 'df' has 100 rows. Print only the first 5 rows using .head().",
    "narrative": "Before working on a large dataset, look at the first rows to understand its structure.",
    "concept": "Initial Inspection",
    "conceptExplanation": "Analysis starts with a look at the data: head() shows the first rows and tail() the last ones, without flooding the console. With millions of rows, never print the whole DataFrame; call head() first. Together with df.shape (size), df.columns (names), df.dtypes (types) and df.info() (summary), it tells you how the data is laid out.",
    "hints": [
      "df.head() returns the first N rows. Without arguments, it defaults to 5. The equivalent for the end is df.tail().",
      "For a specific count: df.head(10) returns 10 rows.",
      "print(df.head())"
    ],
    "successStory": "Initial inspection complete. Data schema mapped."
  },
  "ds-pandas-08": {
    "title": "Statistical Summary",
    "description": "Use .describe() to print summary statistics for the DataFrame.",
    "narrative": "Before any analysis, check the mean, standard deviation and quartiles of the numeric columns.",
    "concept": "Descriptive Statistics (describe)",
    "conceptExplanation": "describe() is the fastest numeric summary of a DataFrame. For each numeric column it returns count (non-null values), mean, std (standard deviation), min, max and the quartiles (25%, 50% = median, 75%). On a dataset you don't know yet, it is one of the first commands to run: it shows scale, spread and possible outliers. For text columns, use describe(include=['object']) to see count, unique, top and freq.",
    "hints": [
      "df.describe() is a method that takes no required arguments. It returns mean, std, min, max, and quartiles for numeric columns.",
      "To include text columns as well, use df.describe(include='all').",
      "print(df.describe())"
    ],
    "successStory": "Statistical landscape mapped."
  },
  "ds-pandas-09": {
    "title": "DataFrame Shape",
    "description": "Print the shape (rows, columns) of DataFrame 'df'.",
    "narrative": "Check the size of the dataset before loading everything into memory.",
    "concept": "DataFrame Attributes",
    "conceptExplanation": "DataFrame attributes (no parentheses) describe the table without computing anything: .shape (tuple of rows and columns), .columns (column names), .index (row labels), .dtypes (type of each column), .size (total number of cells). Methods have parentheses and run a computation; attributes are only read. df.shape[0] gives just the number of rows.",
    "hints": [
      "df.shape is an ATTRIBUTE (no parentheses) returning a tuple (rows, columns).",
      "Other handy attributes: df.columns (names), df.dtypes (types), df.size (total cell count).",
      "print(df.shape)"
    ],
    "successStory": "Dataset dimensions verified."
  },
  "ds-pandas-10": {
    "title": "Rename Columns",
    "description": "Rename column 'IP' to 'Address' and print the resulting DataFrame.",
    "narrative": "The old log system used different names. Make the column names consistent.",
    "concept": "Column Renaming",
    "conceptExplanation": "rename() changes column names (columns parameter) or row labels (index parameter) using a mapping dictionary. By default it returns a new DataFrame, so reassign it (df = df.rename(...)) or pass inplace=True. To rename every column at once, assign a list to df.columns: df.columns = ['a', 'b', 'c']. Consistent names matter when you combine data from different sources.",
    "hints": [
      "df.rename(columns={...}) accepts a dictionary mapping old_name->new_name. By default, it returns a NEW DataFrame without modifying the original.",
      "df = df.rename(columns={'IP': 'Address'}). Reassign to persist changes, or pass inplace=True.",
      "df = df.rename(columns={'IP': 'Address'})\nprint(df)"
    ],
    "successStory": "Schema standardized."
  },
  "ds-pandas-11": {
    "title": "Sorting",
    "description": "Sort by Risk in descending order, save to ranking, and print the most hazardous IP.",
    "narrative": "The dashboard needs to show the most dangerous IPs first.",
    "concept": "Sorting (sort_values)",
    "conceptExplanation": "sort_values() sorts the DataFrame by one or more columns. The default is ascending; pass ascending=False for descending. For several columns, each with its own direction, pass lists: sort_values(['a', 'b'], ascending=[True, False]). To sort by the index instead, use sort_index(). sort_values followed by .head() is the usual way to get a top N: df.sort_values('sales', ascending=False).head(10).",
    "hints": [
      "sort_values('Risk', ascending=False) puts the highest risk entries first.",
      "Use .iloc[0] to grab the top row after sorting.",
      "ranking = df.sort_values('Risk', ascending=False)\nprint(ranking.iloc[0]['IP'])"
    ],
    "successStory": "Top threats cataloged."
  },
  "ds-pandas-12": {
    "title": "Detect Missing Values",
    "description": "Use df.isna().sum() to count nulls in each column and print the result.",
    "narrative": "Missing fields cause trouble in any analysis. Find where they are.",
    "concept": "Missing Value Detection",
    "conceptExplanation": "Missing values (NaN, None, NaT) are common in real data. df.isna() returns a boolean DataFrame marking where they are. Add .sum() to count them per column, and .sum().sum() for the overall total. For percentages: df.isna().mean() * 100. Most ML models fail when they receive nulls. Find them first, then decide: fill them (fillna), drop them (dropna) or treat them as a category of their own.",
    "hints": [
      "df.isna() returns a boolean DataFrame (True where values are NaN/None). Note that 'isnull' is an identical alias.",
      "Sum the booleans per column using .sum(): True counts as 1, False as 0. Result: count of nulls per column.",
      "print(df.isna().sum())"
    ],
    "successStory": "Gaps in the dataset mapped."
  },
  "ds-pandas-13": {
    "title": "Fill Missing Values",
    "description": "Use fillna(0) to replace all NaN with zero and print the DataFrame.",
    "narrative": "Before the data goes into the ML model, fill the gaps with neutral values.",
    "concept": "Imputation (fillna)",
    "conceptExplanation": "fillna(value) replaces NaN with the value you give it. Common choices: 0 (when NaN means 'nothing'); the column mean or median (df['col'].fillna(df['col'].mean())) for numeric columns; the mode (most frequent value) for categories; or 'unknown' as an explicit category. To carry values forward or backward, use ffill() (last valid value) or bfill() (next valid value), which is common in time series.",
    "hints": [
      "df.fillna(val) replaces every NaN with 'val'. Returns a new DataFrame; reassign or pass inplace=True.",
      "You can provide distinct strategies per column: df.fillna({'A': 0, 'B': df['B'].mean()}).",
      "print(df.fillna(0))"
    ],
    "successStory": "Gaps patched. Dataset ready for model ingestion."
  },
  "ds-pandas-14": {
    "title": "Drop Missing Values",
    "description": "Use dropna() to eliminate rows containing any NaN and print the result.",
    "narrative": "In critical cases, it is better to drop incomplete rows than to guess the values.",
    "concept": "Row/Column Removal (dropna)",
    "conceptExplanation": "dropna() removes rows or columns that contain nulls. By default it drops every row with at least one NaN (how='any'). how='all' drops only rows where every value is null. axis=1 works on columns. thresh=N keeps rows with at least N non-null values. subset=['a', 'b'] checks only those columns. Careful: on a dataset with many gaps, dropna can remove most of it. Check df.shape before and after.",
    "hints": [
      "df.dropna() removes ALL rows having at least one NaN. Returns a new DataFrame (reassign or use inplace=True).",
      "To drop only when an ENTIRE row is NaN, use how='all'. To drop columns instead of rows, pass axis=1.",
      "print(df.dropna())"
    ],
    "successStory": "Corrupted records eradicated."
  },
  "ds-pandas-15": {
    "title": "Drop Duplicates",
    "description": "Use drop_duplicates() to eliminate duplicate rows and print the result.",
    "narrative": "Duplicate logs inflate the metrics. Clean them up before any aggregation.",
    "concept": "Deduplication",
    "conceptExplanation": "drop_duplicates() removes repeated rows and keeps the first one by default. Useful parameters: subset=['col1', 'col2'] compares only those columns; keep='last' keeps the last occurrence; keep=False removes every copy, including the first. To find duplicates without removing them, use df.duplicated(), which returns a boolean Series. Duplicates often come from joins or from data loaded twice, so check for them before aggregating.",
    "hints": [
      "df.drop_duplicates() keeps the first occurrence of each duplicate row. Returns a new DataFrame.",
      "To check duplicates on specific columns only: drop_duplicates(subset=['col']). To keep the last occurrence: keep='last'.",
      "print(df.drop_duplicates())"
    ],
    "successStory": "Redundancies purged. Telemetry metrics verified."
  },
  "ds-pandas-16": {
    "title": "Convert Types",
    "description": "The 'Value' column is stored as string. Convert it to int using astype and print the resulting dtype.",
    "narrative": "Wrong types break numeric operations. Convert the column.",
    "concept": "Type Casting (astype)",
    "conceptExplanation": "astype() changes the type of a Series. Common targets: 'int', 'float', 'str', 'bool', 'category', 'datetime64[ns]'. pandas guesses the types when it reads data (CSV, JSON), but one unexpected character can make it read a column as text (object). To convert text to numbers safely, use pd.to_numeric(col, errors='coerce'): invalid values become NaN instead of raising an error. For dates, use pd.to_datetime(col).",
    "hints": [
      "Series.astype(type) converts the data type: int, float, str, 'category'. Reassign: df['Value'] = df['Value'].astype(int).",
      "To print the resulting type, use print(df['Value'].dtype). Note: dtype (singular attribute), not dtypes.",
      "df['Value'] = df['Value'].astype(int)\nprint(df['Value'].dtype)"
    ],
    "successStory": "Types corrected. Numeric pipeline unblocked."
  },
  "ds-pandas-17": {
    "title": "Apply on Column",
    "description": "Use apply with lambda to create the column Double = Value*2 and print the sum of column Double.",
    "narrative": "Each item needs its own transformation: apply is the Swiss Army knife for that.",
    "concept": "Apply",
    "conceptExplanation": "apply() runs a function on every element of a Series (or on every row or column of a DataFrame). Use it when the built-in vectorized operations can't express what you need: conditions, string handling, regex. Syntax: series.apply(func), with a named function or a lambda. On a DataFrame, df.apply(func, axis=0) runs once per column and axis=1 once per row (each row arrives as a Series). It is flexible but slower than vectorized operations, so prefer those when they exist.",
    "hints": [
      "Create a new column rather than just printing the transformed Series.",
      "Then compute df['Double'].sum().",
      "df['Double'] = df['Value'].apply(lambda x: x * 2)\nprint(df['Double'].sum())"
    ],
    "successStory": "Custom transformation successfully deployed."
  },
  "ds-pandas-18": {
    "title": "Value Counts",
    "description": "Use value_counts(normalize=True) on the Status column, save to proportions, and print round(proportions['OK'], 2).",
    "narrative": "How many packets were blocked and how many were allowed? value_counts is the quickest way to find out.",
    "concept": "value_counts",
    "conceptExplanation": "value_counts() is one of the most used methods in exploratory analysis. In one call it gives the frequency of each value in a column, sorted from most to least frequent. It does the same as groupby + count. Useful parameters: normalize=True (proportions instead of counts), dropna=False (counts NaN too), ascending=True (reverses the order). For frequencies across two columns, use pd.crosstab() or groupby(...).size().",
    "hints": [
      "value_counts(normalize=True) returns relative proportions.",
      "The proportion for OK is located at proportions['OK'].",
      "proportions = df['Status'].value_counts(normalize=True)\nprint(round(proportions['OK'], 2))"
    ],
    "successStory": "Status distribution breakdown verified."
  },
  "ds-pandas-19": {
    "title": "Access with .loc",
    "description": "Use df.loc[0] to print the first row (label 0).",
    "narrative": "To get a row by its index LABEL, .loc is the right tool.",
    "concept": "Label-based Indexing (.loc)",
    "conceptExplanation": ".loc is pandas' label-based selector: you use index labels and column names, not integer positions. Syntax: df.loc[rows, columns]. It accepts a single label (df.loc[0]), a list of labels (df.loc[[0, 2]]), a slice (df.loc[0:5], which includes both ends, unlike normal Python slicing), or a boolean mask (df.loc[df['a'] > 5]). To pick rows and columns together: df.loc[0:5, ['a', 'b']]. It's the usual choice when you want the selection to be explicit.",
    "hints": [
      ".loc works with labels: pass the index label or column name. For the first row (label 0): df.loc[0].",
      "Advanced syntax: df.loc[row, col]. Example: df.loc[0, 'IP'] gets a specific cell. df.loc[:, 'IP'] extracts the entire column.",
      "print(df.loc[0])"
    ],
    "successStory": "Precise label-based retrieval confirmed."
  },
  "ds-pandas-20": {
    "title": "Access with .iloc",
    "description": "Use df.iloc[1] to print the SECOND row (position 1).",
    "narrative": "When the index isn't numeric, or you want a row by its position, use iloc.",
    "concept": "Positional Indexing (.iloc)",
    "conceptExplanation": ".iloc is pandas' integer-position selector: you use integer positions starting at 0, and the labels are ignored. Useful when the index is made of dates, IDs or strings, or when you just want the first or last row. The syntax is the same as .loc, but with integers: df.iloc[0] (first row), df.iloc[-1] (last row), df.iloc[0:5] (first 5 rows; 5 itself is left out, as in normal Python slicing), df.iloc[:, 0] (first column). Use .iloc when position matters; use .loc when labels matter.",
    "hints": [
      ".iloc works with integer positions, always starting at 0, whatever the index labels are.",
      "Syntax: df.iloc[row, column]. iloc slicing is EXCLUSIVE of the endpoint (standard Python): df.iloc[0:5] grabs positions 0 through 4.",
      "print(df.iloc[1])"
    ],
    "successStory": "Row 2 (position 1) intercepted."
  },
  "ds-pandas-21": {
    "title": "Concatenate DataFrames",
    "description": "Concatenate df1 and df2 with ignore_index=True, save to logs, and print logs.shape[0].",
    "narrative": "The logs came from two servers. Stack both files into a single dataset.",
    "concept": "Concatenation",
    "conceptExplanation": "pd.concat([df1, df2, ...]) stacks DataFrames. The default is axis=0: one below the other, adding rows. Columns are matched by name, and a column missing from one table is filled with NaN. axis=1 puts the tables side by side, aligning rows by index. ignore_index=True builds a new 0..N index, which you need when the original indexes repeat. join='inner' keeps only the columns both tables share. Don't confuse it with merge(): concat stacks tables; merge joins them by a key, like SQL.",
    "hints": [
      "ignore_index=True resets the index to 0..N after stacking.",
      "shape[0] returns the total row count.",
      "logs = pd.concat([df1, df2], ignore_index=True)\nprint(logs.shape[0])"
    ],
    "successStory": "Logs unified into a single coherent stream."
  },
  "ds-pandas-22": {
    "title": "Dispatches vs Deliveries",
    "description": "The stockroom logged medicine dispatches that the wards say they never received. Cross dispatches.csv with deliveries.csv in audit(dispatches, deliveries) and return the batches with a gap, following the audit rules.",
    "narrative": "The Medicine Center closed the month with numbers that don't add up: the stockroom says the insulin went out, and the Docks ward says it never arrived. The Data Engineer exported both tables. Before blaming anyone, you need to know where the gap is and whether it's real or just dirty data.",
    "concept": "Merge (Relational JOIN)",
    "conceptExplanation": "pd.merge() crosses two tables on a shared column, like SQL's JOIN. The how parameter decides what happens to rows without a match:\n- 'inner' (default): only keys present in both tables remain.\n- 'left': every row of the left table remains; where there's no match, NaN appears.\n\nIn an audit, the choice of how changes the conclusion. With 'inner', a batch that left the stockroom and was never delivered simply disappears from the result, and that's exactly the batch that matters.\n\nClean the data before crossing it:\n- drop_duplicates(subset='column') removes rows repeated on the key.\n- groupby('batch')['quantity'].sum() adds up per batch and ignores NaN.\n- fillna(0) replaces NaN with 0 after the merge.\n\nThis first investigation, looking at duplicates, nulls and unmatched keys before calculating, is exploratory data analysis (EDA).",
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
    "conceptExplanation": "pivot_table() works like a pivot table in a spreadsheet: it turns long data (one row per observation) into a wide table of aggregated values. Main parameters: index (rows), columns (columns), values (the numeric field to aggregate), aggfunc ('sum', 'mean', 'count', 'max' or a function). fill_value fills empty cells. It is useful for reports and heatmaps. df.pivot() does the same reshaping without aggregation, and df.melt() does the reverse (wide to long).",
    "hints": [
      "Use index='City', columns='Category', values='Sales', aggfunc='sum'.",
      "Then retrieve the cell with matrix.loc['RJ', 'B'].",
      "matrix = df.pivot_table(index='City', columns='Category', values='Sales', aggfunc='sum')\nprint(matrix.loc['RJ', 'B'])"
    ],
    "successStory": "Analytical matrix generated. Executive dashboard synchronized."
  },
  "ds-numpy-01": {
    "title": "NumPy Array",
    "description": "Import numpy as np. Create an array from [1,2,3,4,5], multiply by 10, and print.",
    "narrative": "Python lists are too slow for heavy math. Switch to NumPy arrays.",
    "concept": "NumPy Arrays",
    "conceptExplanation": "NumPy is the base of Python's scientific stack: pandas, scikit-learn and TensorFlow are built on it. Its core structure is the ndarray, a block of numbers of the same type stored together in memory. That allows vectorized operations that run in C, often 10 to 100 times faster than a Python loop. arr * 10 multiplies every element without a loop. The same goes for addition, comparisons, np.sqrt, np.log and more. A Python list can't do this: list * 10 repeats the list.",
    "hints": [
      "Import using the standard alias: 'import numpy as np'. This is the universal scientific computing standard.",
      "np.array(lst) converts the list. Unlike Python lists (where list * 10 duplicates items), NumPy arrays perform element-wise arithmetic.",
      "arr = np.array(items)\nprint(arr * 10)"
    ],
    "successStory": "Vector acceleration engaged."
  },
  "ds-numpy-02": {
    "title": "NumPy Statistics",
    "description": "Given the array 'temp' = np.array([22,28,35,19,41]), print its mean and standard deviation (one per line).",
    "narrative": "The temperature sensors sent their readings. Calculate the mean and standard deviation to spot anomalies.",
    "concept": "Statistics with NumPy",
    "conceptExplanation": "NumPy computes statistics on whole arrays without loops: np.mean (average), np.median (middle value), np.std (standard deviation: how spread out the values are around the mean), np.var (variance), np.min/np.max and np.percentile. A low std means the values are close to the mean; a high std means they are spread out. On 2D arrays, axis sets the direction: axis=0 per column, axis=1 per row. These are the first numbers to check in any dataset.",
    "hints": [
      "np.mean(arr) calculates the mean; np.std(arr) calculates the standard deviation. Both return a scalar.",
      "Print on separate lines using two distinct print() calls.",
      "print(np.mean(temp))\nprint(np.std(temp))"
    ],
    "successStory": "Variance within operational security thresholds."
  },
  "ds-numpy-03": {
    "title": "Special Arrays",
    "description": "Create an array of zeros with shape (3,) using np.zeros and print it.",
    "narrative": "To set up buffers or model weights, start with zeros.",
    "concept": "Array Initialization",
    "conceptExplanation": "NumPy has functions to create arrays quickly: np.zeros(shape) fills with 0; np.ones(shape) with 1; np.full(shape, val) with any value; np.empty(shape) allocates memory without filling it (fastest, but it holds leftover values); np.eye(N) creates an N×N identity matrix. The shape can be an integer (1D) or a tuple: np.zeros((3, 4)) creates a 3×4 matrix. Set the type with dtype: np.zeros(5, dtype=int). Useful for creating an array before a loop fills it, or for initial weights.",
    "hints": [
      "np.zeros(shape) creates an array pre-filled with zeros. shape can be an int (1D) or a tuple (multi-D).",
      "For a 1D 3-element array, pass 3 or (3,). Elements default to float. Related: np.ones, np.full.",
      "print(np.zeros(3))"
    ],
    "successStory": "Zero buffer primed for ingestion."
  },
  "ds-numpy-04": {
    "title": "Sequences with arange",
    "description": "Create an array with numbers 0,1,2,...,9 using np.arange(10) and print it.",
    "narrative": "To generate sequences (timestamps, IDs), arange is the quick option.",
    "concept": "Sequences (arange/linspace)",
    "conceptExplanation": "np.arange(start, stop, step) generates evenly spaced numbers and, like Python's range, leaves stop out. It returns a NumPy array and accepts decimal steps: np.arange(0, 1, 0.1). When you need an exact number of points between two limits, use np.linspace(start, stop, num), which includes stop. It is good for smooth curves: np.linspace(0, 2*np.pi, 100). Both are common for coordinates, time axes and batch indices.",
    "hints": [
      "np.arange(N) behaves like range(N) but returns a NumPy array: [0, 1, ..., N-1].",
      "Full syntax: np.arange(start, stop, step), exclusive of stop. For float intervals, prefer np.linspace.",
      "print(np.arange(10))"
    ],
    "successStory": "Index sequence materialized."
  },
  "ds-numpy-05": {
    "title": "Reshape",
    "description": "Given arr = np.arange(6), reshape it to (2, 3) and print the resulting matrix.",
    "narrative": "A neural network expects an exact shape. Reshape the array.",
    "concept": "Reshape and Tensor Shapes",
    "conceptExplanation": "reshape() gives an array a new shape without changing its data. The total number of elements must stay the same (6 elements can become 2×3, 3×2 or 6×1). Use -1 to let NumPy work out one dimension: arr.reshape(-1, 4) calculates how many rows are needed for 4 columns. You will do this often before passing data to ML models, which expect shapes like (batch, features) or (batch, height, width, channels). flatten() goes the other way and turns any array into 1D.",
    "hints": [
      "arr.reshape(rows, cols) alters geometry without changing values. Total elements must match (2*3=6, matching len).",
      "For automatic dimension inference, pass -1: arr.reshape(2, -1) lets NumPy resolve the missing dimension.",
      "print(arr.reshape(2, 3))"
    ],
    "successStory": "Tensor reformatted for model input."
  },
  "ds-numpy-06": {
    "title": "Boolean Mask",
    "description": "Given arr = np.array([1,5,3,8,2]), print only elements greater than 3.",
    "narrative": "Vectorized filters in NumPy follow the same logic as in pandas.",
    "concept": "Boolean Mask",
    "conceptExplanation": "Boolean masks are the standard way to filter NumPy arrays. A comparison (arr > 3, arr == 0, np.isnan(arr)) creates an array of True/False, and indexing the original array with it returns only the True elements. To combine conditions, use & and | with parentheses, as in pandas. Related functions: np.where(cond, val_true, val_false) picks values by condition; np.any(arr) checks whether any element is True; np.all() checks whether all of them are.",
    "hints": [
      "Direct comparison yields a boolean array: arr > 3 evaluates to [False, True, False, True, False].",
      "Index the array with that boolean mask: arr[arr > 3] extracts only entries satisfying the condition.",
      "print(arr[arr > 3])"
    ],
    "successStory": "Outliers filtered via vector predicates."
  },
  "ds-numpy-07": {
    "title": "Random Numbers",
    "description": "After np.random.seed(0), generate 3 uniform random numbers in [0,1) with np.random.rand(3) and print them.",
    "narrative": "For simulations, synthetic data or weight initialization, generate controlled random noise.",
    "concept": "Random Number Generation",
    "conceptExplanation": "np.random has several distributions: rand(shape) is uniform in [0, 1); randn(shape) is standard normal (mean 0, std 1); randint(low, high, size) gives integers; choice(arr, size) samples from an array, with or without replacement. For reproducible results, call np.random.seed(N) first: it fixes the generator so every run gives the same numbers, which matters in ML experiments. The newer API uses a generator object: rng = np.random.default_rng(seed).",
    "hints": [
      "np.random.rand(N) generates N uniform random floats in [0, 1). For Gaussian/normal distributions: np.random.randn(N).",
      "After np.random.seed(0), the pseudo-random sequence is fully deterministic: yielding identical values on every run.",
      "print(np.random.rand(3))"
    ],
    "successStory": "Controlled entropy generated."
  },
  "ds-viz-01": {
    introStory: "This is the room AURORA watches the city from. Dashboards, charts, heatmaps. If we learn to read what she reads, we'll see the city through her eyes.",
    "title": "First Plot",
    "description": "Import matplotlib.pyplot as plt. Plot [1,2,3] and display it with plt.show().",
    "narrative": "Start the defense system's chart renderer.",
    "concept": "Matplotlib and Pyplot",
    "conceptExplanation": "Matplotlib is Python's standard plotting library; seaborn and pandas' .plot are built on it. The pyplot module (imported as plt) works step by step: each call (plot, title, xlabel) changes the current figure, and plt.show() displays it. plot() draws a line connecting the points; other charts include bar, scatter, hist, pie and boxplot. In Jupyter with %matplotlib inline the chart often appears without show(), but calling it explicitly is good practice.",
    "hints": [
      "The alias 'plt' is the universal standard for matplotlib.pyplot.",
      "plt.plot(data) constructs the line chart; plt.show() renders the output canvas.",
      "plt.plot([1, 2, 3])\nplt.show()"
    ],
    "successStory": "Graphical display online."
  },
  "ds-viz-02": {
    "title": "Title and Labels",
    "description": "Set title 'Attacks per Hour', xlabel 'Hour', ylabel 'Count' and display.",
    "narrative": "A chart without context says nothing.",
    "concept": "Plot Annotation",
    "conceptExplanation": "A chart without labels is hard to read. Always add a title (what is shown), xlabel (horizontal axis, with units) and ylabel (vertical axis). Related functions: plt.legend() (names the series), plt.grid() (reference lines), plt.figure(figsize=(w, h)) (figure size), plt.savefig('file.png') (saves an image). Clear labels save the reader from guessing.",
    "hints": [
      "Each function takes a string: plt.title (title), plt.xlabel (X axis), plt.ylabel (Y axis).",
      "Call order between title/xlabel/ylabel does not matter; just ensure plt.show() is the FINAL call.",
      "plt.title('Attacks per Hour')\nplt.xlabel('Hour')\nplt.ylabel('Count')\nplt.show()"
    ],
    "successStory": "Report rendered with operational clarity."
  },
  "ds-viz-03": {
    "title": "Bar Chart",
    "description": "Plot bars with categories=['Core','Edge','DMZ'] and values=[12,7,4]. Display the chart.",
    "narrative": "Compare the number of intrusions across sectors.",
    "concept": "Bar Chart",
    "conceptExplanation": "Bar charts are the usual way to compare quantities across categories (sectors, servers, classes). plt.bar(x, height) draws vertical bars; plt.barh(y, width) draws horizontal ones, which work better with long category names. For grouped bars, call bar() several times with an offset on x. For stacked bars, use the bottom parameter. Customize with color='red', edgecolor='black', or plt.xticks(rotation=45) so the labels don't overlap.",
    "hints": [
      "plt.bar(x_axis, heights). x can contain strings or numbers: matplotlib handles both.",
      "Both lists must share identical lengths.",
      "plt.bar(categories, values)\nplt.show()"
    ],
    "successStory": "Sector distribution visualized."
  },
  "ds-viz-04": {
    "title": "Scatter Plot",
    "description": "Plot points with x=[1,2,3,4], y=[10,15,13,20] using scatter. Display the chart.",
    "narrative": "Each point is a detected operator. A scatter plot shows clusters and outliers.",
    "concept": "Scatter Plot",
    "conceptExplanation": "A scatter plot shows the relationship between two numeric variables: positive correlation (y goes up with x), negative (y goes down) or none. It is the usual chart for spotting outliers and clusters. Useful parameters: c= (color shows a third variable), s= (point size shows a fourth), alpha=0.5 (transparency, helpful when points overlap).",
    "hints": [
      "plt.scatter(x, y) plots one point per (x[i], y[i]) coordinate pair. Unlike plot(), it does NOT connect points with lines.",
      "It is the standard diagnostic tool for examining correlation between dual numeric features.",
      "plt.scatter(x, y)\nplt.show()"
    ],
    "successStory": "Scatter anomalies isolated."
  },
  "ds-viz-05": {
    "title": "Histogram",
    "description": "Plot the histogram of data=[1,2,2,3,3,3,4,4,5] and display it.",
    "narrative": "See how the values spread across ranges.",
    "concept": "Histogram",
    "conceptExplanation": "A histogram shows the distribution of a continuous variable: it splits the range into intervals (bins) and counts how many values fall in each. It reveals the shape of the data: normal (bell curve), skewed, bimodal or uniform. Key parameters: bins=N (too many bins add noise, too few hide patterns), density=True (density instead of counts), alpha=0.5 (transparency to compare overlapping distributions).",
    "hints": [
      "plt.hist(data) groups values into 'bins' and plots frequency counts per bucket.",
      "Parameter bins configures bucket granularity: plt.hist(data, bins=20). Default is 10.",
      "plt.hist(data)\nplt.show()"
    ],
    "successStory": "Frequency distribution mapped."
  },
  "ds-viz-06": {
    "title": "Pie Chart",
    "description": "Plot a pie chart with values=[30,20,50] and display it.",
    "narrative": "Show the share of each traffic source.",
    "concept": "Pie Chart",
    "conceptExplanation": "A pie chart shows parts of a whole: each slice is a fraction. plt.pie(values): the values don't need to add up to 100, matplotlib normalizes them. Useful parameters: labels=[...] (slice names), autopct='%.1f%%' (writes the percentages on the slices), colors, explode=[0, 0.1, 0] (pulls one slice out). Pie charts are often discouraged because people compare angles poorly; bar charts are usually clearer. Keep pies for 3 to 5 categories when the share is the only message.",
    "hints": [
      "plt.pie(values) draws proportional wedges that together comprise the complete circle.",
      "Useful arguments: labels=[...] (wedge labels), autopct='%.1f%%' (displays percentage numbers).",
      "plt.pie(values)\nplt.show()"
    ],
    "successStory": "Proportions rendered."
  },
  "ds-viz-07": {
    "title": "Boxplot",
    "description": "Plot the boxplot of data=[1,2,3,4,5,100] and display it. (Visually detects outliers.)",
    "narrative": "Show the quartiles and find the outliers in a single figure.",
    "concept": "Boxplot",
    "conceptExplanation": "A boxplot (Tukey's box-and-whisker plot) is a compact summary of a distribution: the box goes from the 1st to the 3rd quartile (the middle 50% of the data, the IQR); the line inside marks the median; the whiskers reach up to 1.5 × IQR; points beyond them are drawn as outliers. It works well for comparing groups side by side: plt.boxplot([group1, group2, group3]). To spot outliers and compare spread between groups, it is easier to read than a histogram.",
    "hints": [
      "plt.boxplot(data) renders the central 'box' representing the 25%-75% quartiles with the median line inside.",
      "Points extending past the whiskers (typically 1.5*IQR) are rendered as isolated outlier dots.",
      "plt.boxplot(data)\nplt.show()"
    ],
    "successStory": "Quartiles and telemetry anomalies highlighted."
  },
  "ds-viz-08": {
    "title": "Multiple Lines",
    "description": "Plot two series on the same chart: series1=[1,3,2,4] and series2=[2,1,3,5]. Display the chart.",
    "narrative": "Compare two trends overlaid on the same figure.",
    "concept": "Multiple Data Series",
    "conceptExplanation": "To draw several lines on one chart, call plt.plot() more than once before plt.show(): each call adds a line to the same axes. Colors change automatically (blue, orange, green...). To tell the lines apart, add a legend with plt.legend(['Series 1', 'Series 2']), or pass label='name' to each plot() and then call plt.legend(). Typical uses: predicted vs actual, before vs after, test vs control.",
    "hints": [
      "Every plt.plot() call adds a new series to the active canvas: do not call show() until all lines are drawn.",
      "Execute plt.plot(series1), then plt.plot(series2), and conclude with plt.show().",
      "plt.plot(series1)\nplt.plot(series2)\nplt.show()"
    ],
    "successStory": "Trajectories overlaid for comparative analysis."
  },
  "ds-viz-09": {
    "title": "Line Color",
    "description": "Plot [1,2,3] in red using parameter color='red'. Display it.",
    "narrative": "Use color to highlight the critical points.",
    "concept": "Plot Styling with Color",
    "conceptExplanation": "matplotlib accepts colors as names ('red', 'blue', 'navy'), one-letter codes ('r', 'b', 'g'), hex strings ('#FF5733'), RGB tuples ((0.2, 0.5, 0.8)) or colormaps (cmap in scatter plots and heatmaps). Common conventions: red for anomaly or alert, green for normal or success, blue for neutral or reference. Use the same colors across all your charts so readers learn what each one means.",
    "hints": [
      "Pass color='color_name' into plt.plot(). Accepted names include 'red', 'blue', 'green', 'black', etc.",
      "Hex codes are also supported: color='#FF5733', as well as normalized RGB tuples.",
      "plt.plot([1, 2, 3], color='red')\nplt.show()"
    ],
    "successStory": "Visual accent applied."
  },
  "ds-viz-10": {
    "title": "Dashed Line",
    "description": "Plot [1,2,3] with linestyle='--' (dashed). Display it.",
    "narrative": "Dashed lines show forecasts or targets, as opposed to real data.",
    "concept": "Line Styles",
    "conceptExplanation": "linestyle sets the line pattern: '-' (solid), '--' (dashed), ':' (dotted), '-.' (dash-dot). Combine it with color and markers to tell series apart: plt.plot(x, y, '--r') draws a red dashed line. Common conventions: dashed for forecasts or targets, dotted for limits, solid for observed data. Changing the line style as well as the color also helps colorblind readers.",
    "hints": [
      "Pass linestyle='--' for dashed line rendering. Alternatives: '-' (solid, default), ':' (dotted), '-.' (dash-dot).",
      "Shorthand syntax: pass formatting as a positional string: plt.plot(data, '--').",
      "plt.plot([1, 2, 3], linestyle='--')\nplt.show()"
    ],
    "successStory": "Custom line style applied."
  },
  "ds-viz-11": {
    "title": "Markers",
    "description": "Plot [1,2,3] with marker='o' (circular markers on points). Display it.",
    "narrative": "Mark each observed point, especially when there are few samples.",
    "concept": "Data Markers",
    "conceptExplanation": "Markers show the actual data points along a line. Common options: 'o' (circle), 's' (square), '^' (triangle up), 'v' (triangle down), '*' (star), 'D' (diamond), 'x' (cross), '+' (plus). Combine them with color and line style: plt.plot(x, y, 'o-r') draws a solid red line with circles. With only a few samples, markers show where the real measurements are and where the line is just connecting them.",
    "hints": [
      "marker='o' embeds circle markers at each point coordinate. Alternatives: 's' (square), '^' (triangle), '*' (star), 'x' (x).",
      "Scale size with markersize=10. Without markers (default), only the connecting line is drawn.",
      "plt.plot([1, 2, 3], marker='o')\nplt.show()"
    ],
    "successStory": "Observation points accentuated."
  },
  "ds-viz-12": {
    "title": "Legend",
    "description": "Plot two series with label='A' and label='B', add plt.legend(), and display.",
    "narrative": "Without a legend, nobody knows which line is which.",
    "concept": "Legend",
    "conceptExplanation": "A legend says which series is which when a chart has several lines or categories. Pass label='name' to each plot, bar or scatter call, then call plt.legend() to collect the labels and draw the box. Options: loc='upper right' (position), fontsize, title='Series', frameon=False (no frame), ncol=2 (number of columns). On busy charts, change loc so the legend doesn't cover the data. Calling legend() when no series has a label only produces a warning.",
    "hints": [
      "Pass label='name' into each plot call. Afterwards, invoke plt.legend(): it reads the labels and renders the legend box.",
      "plt.legend(loc='upper left') anchors placement; 'best' (default) automatically finds an unobtrusive corner.",
      "plt.plot([1,2,3], label='A')\nplt.plot([3,2,1], label='B')\nplt.legend()\nplt.show()"
    ],
    "successStory": "Telemetry series identified."
  },
  "ds-viz-13": {
    "title": "Grid",
    "description": "Plot [1,2,3], add plt.grid(True), and display.",
    "narrative": "A background grid makes the values easier to read for the field technicians.",
    "concept": "Grid",
    "conceptExplanation": "plt.grid(True) draws horizontal and vertical reference lines at the axis ticks, which makes values easier to read. Parameters: axis='x' or 'y' (one direction only), linestyle and color for the look, alpha=0.3 to keep the lines faint. Use a grid when exact values matter (time series, sensor readings); leave it off on dense charts (heatmaps, large scatter plots), where it only adds clutter.",
    "hints": [
      "plt.grid(True) enables reference gridlines. False (default) leaves background clean.",
      "Customize style: plt.grid(True, linestyle='--', alpha=0.5), for a subtle semi-transparent dashed grid.",
      "plt.plot([1,2,3])\nplt.grid(True)\nplt.show()"
    ],
    "successStory": "Reference grid engaged."
  },
  "ds-viz-14": {
    "title": "Axis Limits",
    "description": "Plot [1,2,3] and force the Y-axis bounds between 0 and 10 with plt.ylim(0, 10). Display it.",
    "narrative": "Control the scale to avoid misleading charts.",
    "concept": "Axis Limits (xlim/ylim)",
    "conceptExplanation": "plt.xlim(min, max) and plt.ylim(min, max) fix the axis limits. By default matplotlib fits the axes to the data, but fixed limits matter in three cases: (1) when comparing charts side by side, so they share the same scale; (2) to stop tiny changes from looking huge because of the automatic zoom; (3) to keep zero visible, which is essential in bar charts, where a baseline other than zero distorts the comparison.",
    "hints": [
      "plt.ylim(min, max) locks Y-axis boundaries; plt.xlim(min, max) locks X-axis boundaries.",
      "By default, matplotlib auto-scales to data bounds. Enforcing limits is vital for standardizing comparison across charts.",
      "plt.plot([1,2,3])\nplt.ylim(0, 10)\nplt.show()"
    ],
    "successStory": "Scale fixed to baseline."
  },
  "ds-viz-15": {
    "title": "Tick Rotation",
    "description": "Plot categories=['January','February','March'] as bars and rotate the X-axis ticks by 45 degrees.",
    "narrative": "Long labels on the X axis overlap. Rotate them so they can be read.",
    "concept": "Tick Customization",
    "conceptExplanation": "Ticks are the marks and labels along each axis. plt.xticks() and plt.yticks() control them: rotation=45 (tilts the text so it doesn't overlap), fontsize, or new labels altogether: plt.xticks([0, 1, 2], ['low', 'medium', 'high']). To hide them: plt.xticks([]). For dates, plt.gcf().autofmt_xdate() tilts them automatically. Readable ticks spare the reader a lot of effort.",
    "hints": [
      "After plt.bar(), call plt.xticks(rotation=45). You can use -45 to angle in the opposite direction.",
      "To assign custom labels simultaneously: plt.xticks(positions, labels, rotation=45).",
      "plt.bar(categories, values)\nplt.xticks(rotation=45)\nplt.show()"
    ],
    "successStory": "Axis labels aligned for readability."
  },
  "ds-viz-16": {
    "title": "Subplots",
    "description": "Create 1 figure with 2 subplots side by side using plt.subplots(1, 2) and print 'Subplots created.'.",
    "narrative": "The dashboard needs several charts in the same figure.",
    "concept": "Subplots",
    "conceptExplanation": "To put several charts in one figure, use plt.subplots(nrows, ncols): it returns the Figure and an array of Axes. Each Axes has its own plotting methods (axes[0].plot(...), axes[1].bar(...)). In a 2D grid, axes is a 2D array: axes[0, 1]. sharex=True or sharey=True makes the subplots share a scale. plt.tight_layout() stops labels from overlapping between panels. For figures with several panels, the Axes methods are easier to control than plain plt calls.",
    "hints": [
      "fig, axes = plt.subplots(nrows, ncols) generates ONE figure with a grid of subplots, returning both figure and axes handles.",
      "axes is an array (for multiple panels) or a single Axes instance. Call axes[0].plot(...) to render onto individual subplots.",
      "fig, axes = plt.subplots(1, 2)\nprint('Subplots created.')"
    ],
    "successStory": "Composite monitoring pane initialized."
  },
  "ds-viz-17": {
    "title": "Figure Size",
    "description": "Create a figure with figsize=(10, 4) using plt.figure and print 'Figure customized.'.",
    "narrative": "For reports, use the same chart size every time.",
    "concept": "Figure Dimensions",
    "conceptExplanation": "plt.figure(figsize=(w, h)) sets the figure size in inches; the size in pixels is figsize × dpi. The default is about (6.4, 4.8). Common proportions: wide (10, 4) for time series; tall (4, 6) for horizontal bar rankings with many categories; square (8, 8) for correlation and confusion matrices. In plt.subplots(), pass figsize as a keyword argument. For printed or PDF reports, 4:3 or 16:9 are common; in notebooks, pick a size that fits the screen without scrolling.",
    "hints": [
      "plt.figure(figsize=(width, height)): specified in inches. Default is typically (6.4, 4.8).",
      "Invoke BEFORE executing plotting routines: subsequent plot commands bind to this initialized canvas.",
      "plt.figure(figsize=(10, 4))\nprint('Figure customized.')"
    ],
    "successStory": "Figure dimensions locked to specification."
  },
  "ds-viz-18": {
    "title": "Save Figure",
    "description": "After plotting, call plt.savefig('chart.png') to save the file.",
    "narrative": "Export the charts to use in reports and presentations.",
    "concept": "Figure Export",
    "conceptExplanation": "plt.savefig('file.ext') saves the current figure. The format comes from the extension: .png (image, good for web and screens), .pdf (vector, good for print), .svg (vector, editable in design tools), .jpg. Useful parameters: dpi=300 (print quality); bbox_inches='tight' (trims extra margins); transparent=True (transparent background, handy for slides). Call savefig before plt.show(): in some backends, show() clears the figure.",
    "hints": [
      "plt.savefig('filename.ext') serializes output matching the chosen file extension: .png, .pdf, .svg, .jpg.",
      "For high fidelity: dpi=300. For transparent backgrounds: transparent=True.",
      "plt.savefig('chart.png')"
    ],
    "successStory": "Graphic artifact exported to disk."
  },
  "ds-viz-19": {
    "title": "Annotation",
    "description": "Add an annotation 'Peak' at coordinate (2, 10) with plt.annotate.",
    "narrative": "Mark the important events right on the chart.",
    "concept": "Annotations",
    "conceptExplanation": "plt.annotate('text', xy=(x, y)) places a note tied to a data point. To draw an arrow to that point, add xytext=(x2, y2) (where the text goes) and arrowprops=dict(arrowstyle='->', color='red'). Use annotations for peaks, outages, sudden changes or milestones. plt.text(x, y, 'text') writes text without an arrow. In time series, notes like 'incident started' or 'patch applied' help the reader understand what happened.",
    "hints": [
      "plt.annotate('text', xy=(x, y)) anchors text at coordinates. xy represents data coordinates.",
      "To add a pointer arrow: arrowprops=dict(arrowstyle='->'). To offset text from the target vertex: xytext=(x2, y2).",
      "plt.annotate('Peak', xy=(2, 10))"
    ],
    "successStory": "Critical telemetry event annotated."
  },
  "ds-viz-20": {
    "title": "Log Scale",
    "description": "Use plt.yscale('log') to set the Y-axis to a logarithmic scale.",
    "narrative": "Data that spans several orders of magnitude needs a log scale.",
    "concept": "Logarithmic Scale",
    "conceptExplanation": "plt.yscale('log') (or xscale) makes the axis logarithmic: each major step multiplies the value by 10. It helps when values range over several orders of magnitude (1, 10, 100, 1000): on a linear axis the small values get squashed into a flat line, while a log scale shows the whole range. Common for network traffic, population, money and algorithm run times. Careful: log(0) is minus infinity and negative numbers have no log, so filter them out first. For data with negative values, use 'symlog'.",
    "hints": [
      "plt.yscale('log') switches the Y-axis to logarithmic scaling. Equivalent for horizontal: plt.xscale('log').",
      "Vital when data spans several orders of magnitude (1 to 1,000,000): on linear axes, smaller values flatten out completely.",
      "plt.yscale('log')\nplt.show()"
    ],
    "successStory": "Logarithmic scale exposes full distribution spectrum."
  },
  "ds-viz-21": {
    "title": "Heatmap (Seaborn)",
    "description": "Use sns.heatmap(matrix, annot=True, cmap='coolwarm'), display it, and print cell [0][1].",
    "narrative": "See the correlations between 50 variables in one chart.",
    "concept": "Seaborn Heatmap",
    "conceptExplanation": "Seaborn is a statistical plotting library built on matplotlib, with short syntax and good-looking defaults. A heatmap is the standard way to look at a matrix: feature correlations (df.corr()), confusion matrices, any grid of values. Main arguments: annot=True (writes the values in the cells), cmap='coolwarm' (diverging palette: red for positive correlation, blue for negative), fmt='.2f' (number format), vmin/vmax (color range). Common idiom: sns.heatmap(df.corr(), annot=True, cmap='coolwarm').",
    "hints": [
      "annot=True prints values inside cells; cmap='coolwarm' highlights high and low values.",
      "After displaying the chart, index the matrix as a 2D list: matrix[row][column].",
      "sns.heatmap(matrix, annot=True, cmap='coolwarm')\nplt.show()\nprint(matrix[0][1])"
    ],
    "successStory": "Strong feature correlations identified."
  },
  "ds-viz-22": {
    "title": "Seaborn Countplot",
    "description": "Use sns.countplot(x=values), display it, and print the sorted unique categories.",
    "narrative": "Count the occurrences of each category automatically.",
    "concept": "Seaborn Countplot",
    "conceptExplanation": "countplot is the quickest way to chart how often each category appears: sns.countplot(x=col) counts the values for you, no value_counts() needed. With a DataFrame: data=df, x='column_name'. Add hue='other_column' to split each category into side-by-side colored bars. It is the same as a bar chart of value_counts(), in one call. Use y= instead of x= for horizontal bars when the category names are long.",
    "hints": [
      "Use sns.countplot(x=values) to construct the chart.",
      "set(values) removes duplicates; sorted(...) arranges the unique categories in order.",
      "categories = sorted(set(values))\nprint(categories)"
    ],
    "successStory": "Categorical distribution plotted."
  },
  "ds-viz-23": {
    "title": "Seaborn Barplot",
    "description": "With sns.barplot, plot x and y. Then identify and print the category with the highest value.",
    "narrative": "Compare aggregated metrics per category with statistical bars.",
    "concept": "Seaborn Barplot",
    "conceptExplanation": "sns.barplot is different from plt.bar: when a category has several y values (repeated measurements, for example), barplot aggregates them for you, showing the mean and an error bar with the 95% confidence interval. The estimator parameter sets the statistic: mean (default), sum, median or any function. errorbar=None removes the error bars (older versions used ci=None). Use barplot when you want the summary computed for you; use plt.bar when the values are already aggregated.",
    "hints": [
      "max(y) locates the highest numeric value.",
      "y.index(max(y)) returns the index position of that peak; use that index on x.",
      "largest = x[y.index(max(y))]\nprint(largest)"
    ],
    "successStory": "Aggregated means and confidence intervals plotted."
  },
  "ds-viz-24": {
    "title": "Seaborn Histplot",
    "description": "Plot data with sns.histplot using bins=3. Then print the range max(data)-min(data).",
    "narrative": "A modern histogram with more statistical control than matplotlib's.",
    "concept": "Seaborn Histplot",
    "conceptExplanation": "sns.histplot is seaborn's distribution chart, simpler and more flexible than plt.hist. kde=True adds a smooth density curve (kernel density estimate); hue='category' splits the distribution by group, each in its own color; multiple='stack', 'dodge' or 'fill' sets how overlapping bars are drawn. For a density curve without bars, use sns.kdeplot. It is handy for comparing distributions between groups.",
    "hints": [
      "Pass bins=3 inside sns.histplot(...).",
      "Range is the difference between maximum and minimum values.",
      "sns.histplot(data, bins=3)\nplt.show()\nprint(max(data) - min(data))"
    ],
    "successStory": "Refined distribution histogram generated."
  },
  "ds-viz-25": {
    "title": "Seaborn Boxplot",
    "description": "Plot the boxplot of data=[1,2,3,4,5,100] with sns.boxplot. Display it.",
    "narrative": "Seaborn's boxplot is common in statistical reports.",
    "concept": "Seaborn Boxplot",
    "conceptExplanation": "sns.boxplot is seaborn's version of the boxplot: nicer defaults than plt.boxplot, and it works directly with DataFrames. The box covers the 25th to 75th percentiles (the middle 50% of the data); the line inside is the median; the whiskers reach up to 1.5 × IQR; points beyond them are outliers. Use x= for categories and y= for values: sns.boxplot(data=df, x='sector', y='sales') compares sales across sectors. hue= splits each box into subgroups. To also see the shape of the distribution, try sns.violinplot.",
    "hints": [
      "sns.boxplot(y=lst) generates a vertical boxplot. Use x= for horizontal orientation.",
      "With a DataFrame: sns.boxplot(data=df, x='category', y='value') generates side-by-side comparative boxplots.",
      "sns.boxplot(y=[1,2,3,4,5,100])\nplt.show()"
    ],
    "successStory": "Quartile metrics and extreme outliers displayed."
  },
  "ds-viz-26": {
    "title": "Seaborn Violinplot",
    "description": "Plot the violin of data=[1,2,3,4,5] with sns.violinplot. Display it.",
    "narrative": "The violin plot combines a box and a density curve in one shape.",
    "concept": "Seaborn Violinplot",
    "conceptExplanation": "A violin plot combines a boxplot with a mirrored density curve (KDE): the width of the violin shows where the values concentrate, and the marks inside show the quartiles and the median. It tells you more than a boxplot when the distribution has several peaks or a long tail, which a boxplot hides. With very small samples, prefer a boxplot or a stripplot. split=True with hue= compares two subgroups inside the same violin.",
    "hints": [
      "sns.violinplot(y=lst) plots the 'violin': shape mirrors density distribution; width corresponds to frequency.",
      "Combines boxplot statistics (quartiles at the core) with KDE (density contours along borders).",
      "sns.violinplot(y=[1,2,3,4,5])\nplt.show()"
    ],
    "successStory": "Density profile visualized."
  },
  "ds-viz-27": {
    "title": "Seaborn Lineplot",
    "description": "Use sns.lineplot(x=[1,2,3], y=[1,4,9]) and display it.",
    "narrative": "A modern line plot with automatic confidence intervals.",
    "concept": "Seaborn Lineplot",
    "conceptExplanation": "sns.lineplot is the statistical counterpart of plt.plot. When several y values share the same x, it plots their mean and a shaded confidence interval for you. It takes DataFrames directly (data=df, x='col', y='col', hue='group' for one line per group). It suits repeated measurements over time, showing the average path and the band around it. For a single simple series, it works like plt.plot with seaborn's styling.",
    "hints": [
      "sns.lineplot(x=..., y=...): signature mirrors plt.plot while adding automated statistical features.",
      "When multiple y values exist for a single x coordinate, it calculates the mean and renders a shaded confidence interval.",
      "sns.lineplot(x=[1,2,3], y=[1,4,9])\nplt.show()"
    ],
    "successStory": "Trend trajectory charted."
  },
  "ds-viz-28": {
    "title": "Seaborn Scatterplot",
    "description": "Use sns.scatterplot(x=[1,2,3], y=[4,5,6]) and display it.",
    "narrative": "Seaborn's scatter plot can show more variables at once.",
    "concept": "Seaborn Scatterplot",
    "conceptExplanation": "sns.scatterplot extends plt.scatter by mapping columns to visual properties: hue='col' (color by a third variable), size='col' (point size by a fourth), style='col' (marker shape). That lets one 2D chart show up to four variables. It accepts DataFrames and builds the legend for each mapped property. To explore two variables split by category, it is usually the first chart to try.",
    "hints": [
      "sns.scatterplot(x=..., y=...): Seaborn's scatter implementation. Accepts hue, size, and style to map features to aesthetics.",
      "Using DataFrames: sns.scatterplot(data=df, x='col1', y='col2', hue='category').",
      "sns.scatterplot(x=[1,2,3], y=[4,5,6])\nplt.show()"
    ],
    "successStory": "Points mapped with statistical aesthetics."
  },
  "ds-viz-29": {
    "title": "Pairplot",
    "description": "Use sns.pairplot(df, hue='species') and print how many columns exist in df.",
    "narrative": "Every relationship between the variables in a single call. One of the most useful tools for exploring data.",
    "concept": "Pairplot",
    "conceptExplanation": "sns.pairplot(df) is one of the most useful tools for exploring data: it builds an n×n grid of charts, one for each pair of columns. Off the diagonal are scatter plots of each pair; on the diagonal, a histogram or density curve of each column. In one call you see correlations, distributions and clusters. hue='category' colors the points by class, which shows how well the classes separate before you train a classifier. With many columns, pick a subset first (df[['a', 'b', 'c']]).",
    "hints": [
      "hue='species' stratifies points by class color.",
      "Since df here is a dictionary, len(df) counts the keys/columns.",
      "sns.pairplot(df, hue='species')\nprint(len(df))"
    ],
    "successStory": "Complete pairwise interaction landscape surveyed."
  },
  "ds-viz-30": {
    "title": "Regression (regplot)",
    "description": "Use sns.regplot with x and y. Calculate the simple slope between the first and last point and print it.",
    "narrative": "Show the correlation AND the linear trend in one chart.",
    "concept": "Regplot (Visual Regression)",
    "conceptExplanation": "sns.regplot draws a scatter plot and fits a regression line over it, with a shaded confidence interval. It is a quick way to see whether two continuous variables have a linear relationship. Other parameters: order=N fits a polynomial, lowess=True draws a smooth non-parametric curve (locally weighted regression), ci=None hides the confidence band, robust=True reduces the effect of outliers. For one regression per group in separate panels, use sns.lmplot.",
    "hints": [
      "The slope between two points is delta_y / delta_x.",
      "Use list indices: y[-1] - y[0] and x[-1] - x[0].",
      "slope = (y[-1] - y[0]) / (x[-1] - x[0])\nprint(slope)"
    ],
    "successStory": "Linear trend trajectory fitted."
  }
};
