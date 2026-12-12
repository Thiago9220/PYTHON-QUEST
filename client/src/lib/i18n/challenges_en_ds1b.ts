import type { LocalizedChallengeFields } from "./worlds_en";

export const CHALLENGES_EN_DS1B: Record<string, LocalizedChallengeFields> = {
  "ds-ml-01": {
    introStory: "This is where AURORA learned to decide. Every isolated sector came from a model trained in this lab. Train your own and pay attention to the mistakes they make. We'll need that.",
    title: "Supervised Training",
    description: "Create model = LinearRegression(), fit the line with model.fit(X, y), and print the first prediction from model.predict([[4]]).",
    narrative: "Find a line that relates a sensor reading to activity at the Docks.",
    concept: "Simple Linear Regression",
    conceptExplanation: "Linear regression fits a line between an input measurement and a target. X needs one row per observation.\n\n```python-external\nfrom sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit([[1], [2], [3]], [5, 8, 11])\nprint(round(model.predict([[5]])[0]))\n```\n\n```text\n17\n```",
    hints: [
          "Create an instance with model = LinearRegression().",
          "Fit the line with model.fit(X, y). .predict([[4]]) returns a list.",
          "model = LinearRegression()\nmodel.fit(X, y)\nprint(model.predict([[4]])[0])"
    ],
    successStory: "Line fitted to the data. The prediction for an input of 4 is 40.",
  },
  "ds-ml-02": {
    title: "Train/Test Split",
    description: "Split X and y with train_test_split(X, y, test_size=0.2). Print the number of training and test samples on the same line.",
    narrative: "Set aside some readings to evaluate the model after training.",
    concept: "Train/Test Split",
    conceptExplanation: "Split train and test data before fitting. The split keeps each row of X aligned with its target in y.\n\n```python-external\nfrom sklearn.model_selection import train_test_split\nX = [[1], [2], [3], [4], [5], [6]]\ny = [5, 8, 11, 14, 17, 20]\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=1/3, random_state=7)\nprint(len(X_train), len(X_test))\n```\n\n```text\n4 2\n```",
    hints: [
          "Unpack the four return values into X_train, X_test, y_train, y_test.",
          "Count the samples with len(X_train) and len(X_test).",
          "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\nprint(len(X_train), len(X_test))"
    ],
    successStory: "Eight samples for training, two held back for testing.",
  },
  "ds-ml-03": {
    title: "Prediction",
    description: "Use model.predict([[4]]), save to prediction, and print only the first value.",
    narrative: "The line is already fitted to the training readings. Use it to predict the activity level for a new reading.",
    concept: "Inference",
    conceptExplanation: "predict uses the learned parameters. Pass one row per new case and read the corresponding prediction.\n\n```python-external\nfrom sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit([[1], [2], [3]], [1, 4, 7])\nforecasts = model.predict([[4], [6]])\nprint(round(forecasts[1]))\n```\n\n```text\n16\n```",
    hints: [
          "predict returns a list of predictions, even when passed a single sample.",
          "Store the returned array in a variable and access index zero.",
          "prediction = model.predict([[4]])\nprint(prediction[0])"
    ],
    successStory: "For an input of 4, the model predicted 40.",
  },
  "ds-ml-04": {
    title: "R² on Test Data",
    description: "Calculate score = model.score(X_test, y_test). Print whether R² is at least 0.9.",
    narrative: "Compare the line’s predictions with two readings held out from training.",
    concept: "Coefficient of Determination (R²)",
    conceptExplanation: "An R² of 1 indicates perfect predictions. Zero matches the error of predicting the mean of the evaluated targets. A negative value means greater error.\n\n```python-external\nfrom sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit([[0], [1]], [1, 3])\nprint(model.score([[2], [3]], [5, 7]))\n```\n\n```text\n1.0\n```",
    hints: [
          "Store the return value of model.score in a variable.",
          "Comparisons such as score >= 0.9 evaluate to True or False.",
          "score = model.score(X_test, y_test)\nprint(score >= 0.9)"
    ],
    successStory: "R² came out around 0.92 on data the model never saw. Above 0.9, the line is reliable.",
  },
  "ds-ml-05": {
    title: "Logistic Classification",
    description: "Import LogisticRegression, create 'clf', and train with clf.fit(X, y).",
    narrative: "Logistic regression is the entry point to binary classification.",
    concept: "Logistic Regression",
    conceptExplanation: "Logistic regression is a classifier. Use predict_proba to read probabilities in classes_ order.\n\n```python-external\nfrom sklearn.linear_model import LogisticRegression\nmodel = LogisticRegression().fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.classes_.tolist(), model.predict([[8]])[0])\n```\n\n```text\n[0, 1] 1\n```",
    hints: [
          "Despite the name 'regression', LogisticRegression is a CLASSIFIER: for binary (0/1) or multiclass problems.",
          "Same API standard: clf = LogisticRegression(); clf.fit(X, y).",
          "clf = LogisticRegression()\nclf.fit(X, y)"
    ],
    successStory: "The logistic classifier learned to answer yes or no. A model like this is how AURORA started sorting cases.",
  },
  "ds-ml-06": {
    title: "Decision Tree",
    description: "Import DecisionTreeClassifier, create 'tree', and train it.",
    narrative: "Trees are easy to interpret: you can SEE the rules they learned.",
    concept: "Decision Tree",
    conceptExplanation: "A tree asks questions about its inputs until it reaches a leaf. Limiting its depth caps its complexity.\n\n```python-external\nfrom sklearn.tree import DecisionTreeClassifier\nmodel = DecisionTreeClassifier(max_depth=1).fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.predict([[3], [7]]).tolist())\n```\n\n```text\n[0, 1]\n```",
    hints: [
          "DecisionTreeClassifier comes from sklearn.tree. It follows the exact same API.",
          "Useful parameter: max_depth=N limits tree depth. Keeping overfitting under control.",
          "tree = DecisionTreeClassifier()\ntree.fit(X, y)"
    ],
    successStory: "The tree is trained. Unlike other models, you can read the questions it asks.",
  },
  "ds-ml-07": {
    title: "Random Forest",
    description: "Import RandomForestClassifier, create 'rf', and train it.",
    narrative: "Many trees working together make a stronger model.",
    concept: "Random Forest",
    conceptExplanation: "A random forest combines trees trained with variation in their data and the features considered.\n\n```python-external\nfrom sklearn.ensemble import RandomForestClassifier\nmodel = RandomForestClassifier(n_estimators=12, random_state=7)\nmodel.fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(len(model.estimators_))\n```\n\n```text\n12\n```",
    hints: [
          "RandomForestClassifier resides in sklearn.ensemble. The n_estimators parameter sets the number of trees (default 100).",
          "It is 'random' because each tree trains on a RANDOM sample of records and features: driving ensemble robustness.",
          "rf = RandomForestClassifier()\nrf.fit(X, y)"
    ],
    successStory: "Many trees voting together. When one is wrong, the others make up for it.",
  },
  "ds-ml-08": {
    title: "K-Nearest Neighbors",
    description: "Import KNeighborsClassifier, create 'knn' with n_neighbors=3, and train it.",
    narrative: "KNN classifies by similarity: no abstract model, just neighbors.",
    concept: "K-Nearest Neighbors",
    conceptExplanation: "KNN predicts a class from its nearest training neighbors. Feature scales affect those distances.\n\n```python-external\nfrom sklearn.neighbors import KNeighborsClassifier\nmodel = KNeighborsClassifier(n_neighbors=3).fit([[0], [2], [4], [16]], [0, 0, 1, 1])\nprint(model.predict([[3]])[0])\n```\n\n```text\n0\n```",
    hints: [
          "Import from sklearn.neighbors. n_neighbors configures K: the number of neighbors to query.",
          "Small K (1-3): sensitive to noise. Large K: smooths decision boundaries. An odd K avoids voting ties.",
          "knn = KNeighborsClassifier(n_neighbors=3)\nknn.fit(X, y)"
    ],
    successStory: "With three neighbors, each new case is classified by the three most similar to it.",
  },
  "ds-ml-09": {
    title: "SVM",
    description: "Import SVC, create 'svm', and train it.",
    narrative: "Support Vector Machine: optimized decision boundaries.",
    concept: "Support Vector Machine",
    conceptExplanation: "An SVM learns a boundary that seeks a wide margin between classes. Use a linear kernel for a linear boundary in the original features.\n\n```python-external\nfrom sklearn.svm import SVC\nmodel = SVC(kernel=\"linear\").fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.predict([[2], [9]]).tolist())\n```\n\n```text\n[0, 1]\n```",
    hints: [
          "SVC (Support Vector Classifier) lives in sklearn.svm. Use SVR for regression.",
          "The kernel parameter accepts 'linear', 'rbf' (default, non-linear), or 'poly'. C governs regularization strength.",
          "svm = SVC()\nsvm.fit(X, y)"
    ],
    successStory: "The SVM is trained. It looks for the boundary that best separates the two classes.",
  },
  "ds-ml-10": {
    title: "Naive Bayes",
    description: "Import GaussianNB, create 'nb', and train it.",
    narrative: "A classic probabilistic algorithm for text classification.",
    concept: "Naive Bayes",
    conceptExplanation: "Naive Bayes estimates a class from feature probabilities under a conditional independence assumption. GaussianNB models continuous features.\n\n```python-external\nfrom sklearn.naive_bayes import GaussianNB\nmodel = GaussianNB().fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.predict([[9]])[0])\n```\n\n```text\n1\n```",
    hints: [
          "GaussianNB belongs to sklearn.naive_bayes. Other variants include MultinomialNB (text) and BernoulliNB (binary).",
          "Extremely fast execution. Follows the standard pattern: nb = GaussianNB(); nb.fit(X, y).",
          "nb = GaussianNB()\nnb.fit(X, y)"
    ],
    successStory: "Naive Bayes is trained. It picks the most likely class.",
  },
  "ds-ml-11": {
    title: "Ridge (L2)",
    description: "Import Ridge, create 'ridge' with alpha=1.0, and train it.",
    narrative: "L2 regularization keeps overfitting in check in regression.",
    concept: "L2 Regularization (Ridge)",
    conceptExplanation: "Ridge penalizes squared coefficients. Increasing alpha tends to shrink them.\n\n```python-external\nfrom sklearn.linear_model import Ridge\nmodel = Ridge(alpha=2).fit([[0], [1], [2]], [0, 4, 8])\nprint(round(model.coef_[0], 2))\n```\n\n```text\n2.0\n```",
    hints: [
          "Ridge = LinearRegression + L2 penalty (sum of squared weights). alpha sets regularization intensity.",
          "alpha=0 behaves like standard linear regression. High alpha shrinks weights heavily.",
          "ridge = Ridge(alpha=1.0)\nridge.fit(X, y)"
    ],
    successStory: "Ridge with alpha 1.0. It keeps the weights in check so the model doesn't memorize the training data.",
  },
  "ds-ml-12": {
    title: "Lasso (L1)",
    description: "Import Lasso, create 'lasso' with alpha=0.1, and train it.",
    narrative: "L1 sets the weights of irrelevant features to zero: automatic feature selection.",
    concept: "L1 Regularization (Lasso)",
    conceptExplanation: "Lasso penalizes absolute coefficient values. The penalty can drive some coefficients exactly to zero.\n\n```python-external\nfrom sklearn.linear_model import Lasso\nmodel = Lasso(alpha=0.5).fit([[0, 3], [1, 3], [2, 3]], [0, 2, 4])\nprint(model.coef_[1] == 0)\n```\n\n```text\nTrue\n```",
    hints: [
          "Lasso applies an L1 penalty (sum of ABSOLUTE weight values). It actively ZEROES out non-informative weights.",
          "Identical API to Ridge, only the underlying penalty formula differs.",
          "lasso = Lasso(alpha=0.1)\nlasso.fit(X, y)"
    ],
    successStory: "Lasso with alpha 0.1. It zeroes out the weight of columns that don't help.",
  },
  "ds-ml-13": {
    title: "Gradient Boosting",
    description: "Import GradientBoostingClassifier, create 'gb', and train it.",
    narrative: "Boosting: trees correcting each other's errors. The state of the art for tabular data.",
    concept: "Gradient Boosting",
    conceptExplanation: "In gradient boosting, each new tree tries to reduce the loss of the ensemble built so far.\n\n```python-external\nfrom sklearn.ensemble import GradientBoostingClassifier\nmodel = GradientBoostingClassifier(n_estimators=10, random_state=7)\nmodel.fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.predict([[9]])[0])\n```\n\n```text\n1\n```",
    hints: [
          "GradientBoostingClassifier is located in sklearn.ensemble.",
          "Primary hyperparameters: n_estimators, learning_rate, max_depth. For accelerated scaling, explore XGBoost and LightGBM.",
          "gb = GradientBoostingClassifier()\ngb.fit(X, y)"
    ],
    successStory: "Gradient Boosting is trained. Each new tree fixes the mistakes of the one before.",
  },
  "ds-ml-14": {
    title: "StandardScaler",
    description: "Import StandardScaler, create 'scaler', and execute fit_transform(X). Print 'Scaled.'.",
    narrative: "Scale the features for algorithms that are sensitive to scale (SVM, KNN, neural networks).",
    concept: "Standardization",
    conceptExplanation: "StandardScaler centers each feature using the training mean and divides by its standard deviation. Reuse the scaler on test data.\n\n```python-external\nfrom sklearn.preprocessing import StandardScaler\nscaler = StandardScaler().fit([[10], [20], [30]])\nprint(scaler.transform([[20]])[0, 0])\n```\n\n```text\n0.0\n```",
    hints: [
          "StandardScaler centers data by subtracting the mean and dividing by standard deviation (z-score): mean 0, variance 1.",
          "fit_transform() combines fit() and transform() in a single call: calculating statistics and applying the shift.",
          "scaler = StandardScaler()\nscaler.fit_transform(X)"
    ],
    successStory: "The columns are on the same scale now. A big number no longer weighs more just for being big.",
  },
  "ds-ml-15": {
    title: "MinMaxScaler",
    description: "Import MinMaxScaler, scale X to [0, 1] with fit_transform. Print 'Min-Max applied.'.",
    narrative: "For when you want features in the fixed range [0, 1].",
    concept: "Min-Max Normalization",
    conceptExplanation: "MinMaxScaler maps the training minimum and maximum to the chosen endpoints. New points may fall outside that range.\n\n```python-external\nfrom sklearn.preprocessing import MinMaxScaler\nscaler = MinMaxScaler().fit([[10], [30]])\nprint(scaler.transform([[20]])[0, 0])\n```\n\n```text\n0.5\n```",
    hints: [
          "MinMaxScaler maps every feature linearly into the [0, 1] range: (x - min) / (max - min).",
          "Unlike StandardScaler (mean 0, std 1), it strictly preserves the original distribution profile.",
          "scaler = MinMaxScaler()\nscaler.fit_transform(X)\nprint('Min-Max applied.') if False else None"
    ],
    successStory: "Every value now runs from 0 to 1.",
  },
  "ds-ml-16": {
    title: "LabelEncoder",
    description: "Import LabelEncoder, encode labels=['cat','dog','cat'] with fit_transform. Print 'Encoded.'.",
    narrative: "Convert categorical strings into integers before training.",
    concept: "Label Encoding",
    conceptExplanation: "LabelEncoder turns target labels into integers. For categorical features, use a suitable encoding such as one-hot.\n\n```python-external\nfrom sklearn.preprocessing import LabelEncoder\nencoder = LabelEncoder()\nprint(encoder.fit_transform([\"north\", \"east\", \"north\"]).tolist())\n```\n\n```text\n[1, 0, 1]\n```",
    hints: [
          "LabelEncoder converts string categories into consecutive integers: 'cat'→0, 'dog'→1, etc.",
          "Use ONLY on the target variable y: for input features in X, use OneHotEncoder.",
          "le = LabelEncoder()\nle.fit_transform(labels)"
    ],
    successStory: "The labels became numbers: [0, 1, 0]. The model only understands numbers.",
  },
  "ds-ml-17": {
    title: "OneHotEncoder",
    description: "Import OneHotEncoder, create 'ohe', and run fit_transform([['A'],['B'],['A']]). Print 'OneHot.'.",
    narrative: "Categorical features become binary columns.",
    concept: "One-Hot Encoding",
    conceptExplanation: "One-hot encoding creates an indicator column per category, avoiding an artificial numeric order.\n\n```python-external\nfrom sklearn.preprocessing import OneHotEncoder\nencoder = OneHotEncoder(sparse_output=False)\nprint(encoder.fit_transform([[\"east\"], [\"west\"], [\"east\"]]))\n```",
    hints: [
          "OneHotEncoder maps every category to a binary COLUMN: 'A'→[1,0], 'B'→[0,1], 'C'→[0,0,1].",
          "Designed for input features in X, not for the target y. Use this instead of LabelEncoder for feature columns.",
          "ohe = OneHotEncoder()\nohe.fit_transform([['A'],['B'],['A']])"
    ],
    successStory: "Each category became a column of 0s and 1s. That way the model doesn't think A is worth less than B.",
  },
  "ds-ml-18": {
    title: "SimpleImputer",
    description: "Import SimpleImputer with strategy='mean'. Run fit_transform on X. Print 'Imputed.'.",
    narrative: "Fill missing values with the mean before the model sees them.",
    concept: "Missing Value Imputation",
    conceptExplanation: "An imputer learns a fill value for each column. Fit it on training data and reuse that value on new data.\n\n```python-external\nimport numpy as np\nfrom sklearn.impute import SimpleImputer\nimputer = SimpleImputer(strategy=\"median\").fit([[11], [12], [21]])\nprint(imputer.transform([[np.nan]])[0, 0])\n```\n\n```text\n12.0\n```",
    hints: [
          "SimpleImputer is available in sklearn.impute. strategy defines the imputation logic: 'mean', 'median', 'most_frequent', or 'constant'.",
          "For constant replacement: SimpleImputer(strategy='constant', fill_value=0). Commonly chained in pipelines.",
          "imp = SimpleImputer(strategy='mean')\nimp.fit_transform(X)"
    ],
    successStory: "The gaps were filled with the column average. Note it down: these values are estimated, not measured.",
  },
  "ds-ml-19": {
    title: "Accuracy Score",
    description: "Use accuracy_score(y_actual, y_pred) and print the result.",
    narrative: "The classic metric for balanced classification.",
    concept: "Accuracy",
    conceptExplanation: "Accuracy divides correct predictions by the total. If one class dominates the data, check per-class metrics too.\n\n```python-external\nfrom sklearn.metrics import accuracy_score\nprint(accuracy_score([0, 1, 1, 0], [0, 0, 1, 0]))\n```\n\n```text\n0.75\n```",
    hints: [
          "accuracy_score(y_actual, y_pred) computes the proportion of correct predictions. The order of the arguments doesn't matter here.",
          "Returns a float between 0.0 and 1.0. Multiply by 100 to get percentage.",
          "print(accuracy_score(y_actual, y_pred))"
    ],
    successStory: "Accuracy tells how many predictions were right overall. But it doesn't say who was hurt by the mistakes.",
  },
  "ds-ml-20": {
    title: "Confusion Matrix",
    description: "Use confusion_matrix(y_actual, y_pred) and print the result.",
    narrative: "See where the model goes wrong: false positives vs false negatives.",
    concept: "Confusion Matrix",
    conceptExplanation: "In scikit-learn's confusion matrix, rows represent actual labels and columns represent predictions.\n\n```python-external\nfrom sklearn.metrics import confusion_matrix\nprint(confusion_matrix([0, 1, 1, 0], [0, 0, 1, 0]))\n```\n\n```text\n[[2 0]\n [1 1]]\n```",
    hints: [
          "confusion_matrix(y_actual, y_pred) returns a 2D array: rows = true classes, columns = predicted classes.",
          "In binary setups: [[TN, FP], [FN, TP]]. TN/TP represent hits; FP/FN represent classification faults.",
          "print(confusion_matrix(y_actual, y_pred))"
    ],
    successStory: "The matrix shows one false negative and zero false positives.",
  },
  "ds-ml-21": {
    title: "Classification Report",
    description: "Use classification_report(y_actual, y_pred) and print the result.",
    narrative: "A full report: precision, recall and F1 for each class.",
    concept: "Classification Report",
    conceptExplanation: "The report lists precision, recall, F1, and support by class. Support counts actual occurrences of a class.\n\n```python-external\nfrom sklearn.metrics import classification_report\nprint(classification_report([0, 1, 1, 0], [0, 0, 1, 0]))\n```",
    hints: [
          "classification_report returns a formatted string containing precision, recall, F1, and support for EACH class.",
          "The fastest way to gain full visibility into model performance. Pipe it straight into print().",
          "print(classification_report(y_actual, y_pred))"
    ],
    successStory: "The report shows precision, recall and f1 for each class. This is where errors show up group by group.",
  },
  "ds-ml-22": {
    title: "Positive Class Precision",
    description: "Use precision_score(y_actual, y_pred) and print the result.",
    narrative: "With imbalanced data, precision and recall tell you more.",
    concept: "Precision, Recall, F1",
    conceptExplanation: "Precision asks how many predicted positives were correct. Recall asks how many actual positives were found. F1 is their harmonic mean.\n\n```python-external\nfrom sklearn.metrics import precision_score, recall_score\nactual, predicted = [1, 1, 0, 0], [1, 0, 0, 0]\nprint(precision_score(actual, predicted), recall_score(actual, predicted))\n```\n\n```text\n1.0 0.5\n```",
    hints: [
          "precision_score, recall_score, and f1_score reside in sklearn.metrics, sharing the same signature as accuracy_score.",
          "For multiclass evaluation, pass average='macro' (unweighted mean) or 'weighted'.",
          "print(precision_score(y_actual, y_pred))"
    ],
    successStory: "Two of the three positive predictions were correct. Precision is 2/3.",
  },
  "ds-ml-23": {
    title: "MSE (Regression)",
    description: "Use mean_squared_error(y_actual, y_pred) and print the result.",
    narrative: "Mean squared error: the standard regression metric.",
    concept: "Regression Metrics",
    conceptExplanation: "MSE averages the squared errors. A prediction far from its target has more influence on this metric.\n\n```python-external\nfrom sklearn.metrics import mean_squared_error\nprint(mean_squared_error([10, 14], [11, 17]))\n```\n\n```text\n5.0\n```",
    hints: [
          "mean_squared_error calculates the average of SQUARED deviations: severely penalizing large outliers.",
          "To compute RMSE (same scale as raw targets): np.sqrt(mse). For absolute linear error: mean_absolute_error.",
          "print(mean_squared_error(y_actual, y_pred))"
    ],
    successStory: "The mean squared error is calculated. The smaller it is, the closer predictions are to reality.",
  },
  "ds-ml-24": {
    title: "R² Score",
    description: "Use r2_score(y_actual, y_pred) and print the result.",
    narrative: "Coefficient of determination: how well the model explains the variance.",
    concept: "R² (Coefficient of Determination)",
    conceptExplanation: "Compute R² with targets and predictions in the same order. Compare models on the same evaluation set.\n\n```python-external\nfrom sklearn.metrics import r2_score\nactual = [2, 4, 6]\nprint(r2_score(actual, [4, 4, 4]))\n```\n\n```text\n0.0\n```",
    hints: [
          "r2_score returns values between -infinity and 1. 1 = perfect prediction; 0 = trivial mean baseline; negative = worse than average.",
          "Represents the default evaluation metric returned by .score() in regression estimators.",
          "print(r2_score(y_actual, y_pred))"
    ],
    successStory: "R² is 0.97 for the three predictions in this exercise.",
  },
  "ds-ml-25": {
    title: "Pipeline",
    description: "Create a Pipeline with scaler and clf. Then print how many steps the pipeline has.",
    narrative: "Combine preprocessing and model in a single object.",
    concept: "Pipelines",
    conceptExplanation: "A pipeline chains preprocessing and a model. During validation, its steps learn only from the training data in that split.\n\n```python-external\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.neighbors import KNeighborsClassifier\nmodel = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=1))\nmodel.fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(model.predict([[8]])[0])\n```\n\n```text\n1\n```",
    hints: [
          "Pipeline accepts a list of tuples via the steps argument.",
          "In this simulator, steps are stored in pipe.s.",
          "pipe = Pipeline(steps=[('scaler', StandardScaler()), ('clf', LogisticRegression())])\nprint(len(pipe.s))"
    ],
    successStory: "Preparation and model are now one object with two steps. Nobody forgets to scale the data first.",
  },
  "ds-ml-26": {
    title: "Cross-Validation",
    description: "Use cross_val_score(model, X, y, cv=5), save to scores, and print the mean rounded to 2 decimal places.",
    narrative: "A more reliable evaluation: 5 rotating splits.",
    concept: "Cross-Validation (K-Fold)",
    conceptExplanation: "K-fold splits data into K parts. Each takes a turn as validation and contributes its own score.\n\n```python-external\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import cross_val_score\nX = [[n] for n in range(9)]\ny = [n * 2 for n in range(9)]\nprint(len(cross_val_score(LinearRegression(), X, y, cv=3)))\n```\n\n```text\n3\n```",
    hints: [
          "cross_val_score returns an array of scores, one per fold.",
          "Calculate the mean without numpy: sum(scores) / len(scores).",
          "scores = cross_val_score(model, X, y, cv=5)\nprint(round(sum(scores) / len(scores), 2))"
    ],
    successStory: "The mean of the five sample scores is 0.86.",
  },
  "ds-ml-27": {
    title: "GridSearchCV",
    description: "Create GridSearchCV with C=[0.1,1,10], cv=3. Print how many C values will be evaluated.",
    narrative: "Automatic search for the best hyperparameters.",
    concept: "Hyperparameter Tuning",
    conceptExplanation: "GridSearchCV tests hyperparameter combinations through cross-validation. Hold out data for final evaluation.\n\n```python-external\nfrom sklearn.model_selection import GridSearchCV\nfrom sklearn.tree import DecisionTreeClassifier\nsearch = GridSearchCV(DecisionTreeClassifier(), {\"max_depth\": [1, 2]}, cv=2)\nsearch.fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nprint(search.best_params_)\n```",
    hints: [
          "param_grid is a dictionary where key 'C' holds the list of candidate values.",
          "After initializing grid, access grid.param_grid['C'] to examine the list.",
          "grid = GridSearchCV(model, param_grid={'C': [0.1, 1, 10]}, cv=3)\nprint(len(grid.param_grid['C']))"
    ],
    successStory: "The search will try three values of C and keep the best one.",
  },
  "ds-ml-28": {
    title: "KMeans (Clustering)",
    description: "Create KMeans(n_clusters=3), train on X, and print kmeans.labels_ generated by fit.",
    narrative: "UNsupervised learning: grouping without labels.",
    concept: "Unsupervised Learning",
    conceptExplanation: "K-means groups points without training labels. It assigns each point to one of K learned centers.\n\n```python-external\nfrom sklearn.cluster import KMeans\nmodel = KMeans(n_clusters=2, random_state=7, n_init=10)\nlabels = model.fit_predict([[1], [2], [9], [10]])\nprint(labels[0] == labels[1])\n```\n\n```text\nTrue\n```",
    hints: [
          "KMeans computes cluster labels upon fitting.",
          "Inspect discovered partition groups via kmeans.labels_.",
          "kmeans = KMeans(n_clusters=3)\nkmeans.fit(X)\nprint(kmeans.labels_)"
    ],
    successStory: "KMeans split the points into three groups without anyone telling it what they were.",
  },
  "ds-ml-29": {
    title: "DBSCAN",
    description: "Import DBSCAN, create 'dbs', and run fit(X). Print 'DBSCAN ok.'.",
    narrative: "Density-based clustering: finds clusters of any shape.",
    concept: "DBSCAN",
    conceptExplanation: "DBSCAN finds dense regions using a radius and a minimum neighborhood size. Label -1 marks noise.\n\n```python-external\nfrom sklearn.cluster import DBSCAN\nlabels = DBSCAN(eps=1.1, min_samples=2).fit_predict([[0], [1], [10]])\nprint(labels.tolist())\n```\n\n```text\n[0, 0, -1]\n```",
    hints: [
          "DBSCAN is part of sklearn.cluster. It does not require predefining cluster counts.",
          "Key parameters: eps (maximum neighbor radius) and min_samples (minimum points to form a core point).",
          "dbs = DBSCAN()\ndbs.fit(X)\nprint('DBSCAN ok.')"
    ],
    successStory: "DBSCAN groups what's close together. It finds clusters of any shape.",
  },
  "ds-ml-30": {
    title: "PCA",
    description: "Create PCA(n_components=2), apply fit_transform(X), save to reduced, and print the first reduced row.",
    narrative: "Reduce dimensionality while keeping as much variance as possible.",
    concept: "PCA (Principal Component Analysis)",
    conceptExplanation: "PCA projects data onto directions that capture variance. Scale features first if their units make the comparison misleading.\n\n```python-external\nfrom sklearn.decomposition import PCA\nX = [[1, 2], [2, 4], [3, 6]]\nprojected = PCA(n_components=1).fit_transform(X)\nprint(projected.shape)\n```\n\n```text\n(3, 1)\n```",
    hints: [
          "fit_transform returns a compressed projection matrix with reduced columns.",
          "Access the initial sample row at reduced[0].",
          "pca = PCA(n_components=2)\nreduced = pca.fit_transform(X)\nprint(reduced[0])"
    ],
    successStory: "Each row now has just two columns, and almost all the information is still there.",
  },
  "ds-dl-01": {
    introStory: "Layer upon layer of artificial neurons: AURORA's deep brain. Don't be scared of the scale. Deep down, each layer is just math you already know how to do.",
    title: "Network Awakening",
    description: "Assemble a dictionary config with hidden_layers=3 and tensors=128. Print config['tensors'].",
    narrative: "Start up the deep neural network.",
    concept: "Deep Learning Frameworks",
    conceptExplanation: "Deep learning frameworks provide tensors, layers, and gradients. A Python dictionary can store design choices before you build the network.\n\n```python\narchitecture = {\"layers\": 2, \"width\": 32}\nprint(architecture[\"layers\"])\n```\n\n```text\n2\n```",
    hints: [
          "Use a Python dictionary to define the neural network configuration parameters.",
          "Access dictionary elements using key indexing: config['tensors'].",
          "config = {'hidden_layers': 3, 'tensors': 128}\nprint(config['tensors'])"
    ],
    successStory: "The network has 3 hidden layers and 128 tensors. This is where I look after the weights.",
  },
  "ds-dl-02": {
    title: "Sequential and Dense",
    description: "Create model = Sequential([Dense(64), Dense(10)]) and print how many layers it contains.",
    narrative: "Stack layers to build the network.",
    concept: "Sequential API and Dense Layers",
    conceptExplanation: "Sequential links layers in order. Dense computes a learned combination of the inputs for each unit.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((3,)), layers.Dense(8), layers.Dense(1)])\nprint(model.output_shape)\n```\n\n```text\n(None, 1)\n```",
    hints: [
          "Sequential takes a list of layer instances.",
          "In this simulation environment, layers are stored in model.l.",
          "model = Sequential([Dense(64), Dense(10)])\nprint(len(model.l))"
    ],
    successStory: "Two layers stacked. The network passes data from one to the next, in order.",
  },
  "ds-dl-03": {
    title: "Model Compilation",
    description: "Call model.compile(optimizer='adam', loss='mse') and print the loss recorded on the model.",
    narrative: "Set up how the network learns.",
    concept: "Compilation (Optimizer and Loss)",
    conceptExplanation: "compile sets the optimizer, loss function, and metrics used in training and evaluation.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\", metrics=[\"mae\"])\n```",
    hints: [
          "compile defines optimizer dynamics and the loss criterion prior to training.",
          "Once compiled, read the configured loss via model.loss.",
          "model.compile(optimizer='adam', loss='mse')\nprint(model.loss)"
    ],
    successStory: "Optimizer adam, loss mse. The network now knows how to measure its error and how to correct it.",
  },
  "ds-dl-04": {
    title: "Training (fit)",
    description: "Call model.fit(X, y, epochs=5) and print model.epochs.",
    narrative: "Set the number of passes through the data in the simulated training call.",
    concept: "Epochs and Batches",
    conceptExplanation: "An epoch is a pass through the training set. A batch is the group of samples used for one update step.\n\n```python-external\nimport keras\nfrom keras import layers\nimport numpy as np\n\nX = np.array([[0, 1], [1, 0], [1, 1], [2, 1]], dtype=\"float32\")\ny = np.array([[1], [2], [3], [5]], dtype=\"float32\")\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\")\nhistory = model.fit(X, y, epochs=3, batch_size=2, verbose=0)\nprint(len(history.history[\"loss\"]))\n```\n\n```text\n3\n```",
    hints: [
          "Pass X and y to .fit().",
          "Use epochs=5 and read the recorded setting from model.epochs.",
          "model.fit(X, y, epochs=5)\nprint(model.epochs)"
    ],
    successStory: "Five epochs: the network will go over the same data five times.",
  },
  "ds-dl-05": {
    title: "Activation: ReLU",
    description: "Create Dense(64, activation='relu') and print 'ReLU activated.'.",
    narrative: "ReLU is the default activation function in modern networks.",
    concept: "Activation Functions",
    conceptExplanation: "A nonlinear activation lets stacked layers represent nonlinear relationships. ReLU clamps negative inputs to zero.\n\n```python-external\nimport keras\nvalues = keras.ops.convert_to_tensor([-2.0, 0.0, 3.0])\nprint(keras.ops.convert_to_numpy(keras.activations.relu(values)).tolist())\n```\n\n```text\n[0.0, 0.0, 3.0]\n```",
    hints: [
          "Pass activation='relu' when instantiating the layer. Without activations, layers behave as basic linear mappings.",
          "ReLU = max(0, x): maps negatives to zero while passing positive values straight through.",
          "layer = Dense(64, activation='relu')\nprint('ReLU activated.')"
    ],
    successStory: "ReLU on the layer. Negative values become zero, and the rest go through.",
  },
  "ds-dl-06": {
    title: "Activation: Sigmoid",
    description: "Create Dense(1, activation='sigmoid') for binary output. Print 'Sigmoid ready.'.",
    narrative: "For binary problems, the output has to be a probability between 0 and 1.",
    concept: "Sigmoid (Binary Output)",
    conceptExplanation: "Sigmoid maps a number to a value between zero and one. A sigmoid unit can represent the probability of the positive class.\n\n```python-external\nimport keras\nprint(float(keras.activations.sigmoid(keras.ops.convert_to_tensor(0.0))))\n```\n\n```text\n0.5\n```",
    hints: [
          "For binary classification, use 1 neuron equipped with sigmoid: bounding outputs between 0 and 1.",
          "Pair with loss='binary_crossentropy' inside compile().",
          "output_layer = Dense(1, activation='sigmoid')\nprint('Sigmoid ready.')"
    ],
    successStory: "Sigmoid on the output. The answer becomes a probability between 0 and 1.",
  },
  "ds-dl-07": {
    title: "Activation: Softmax",
    description: "Create Dense(10, activation='softmax') for 10 classes. Print 'Softmax configured.'.",
    narrative: "To classify the digits 0-9, you need 10 probabilities that add up to 1.",
    concept: "Softmax (Multiclass)",
    conceptExplanation: "Softmax maps scores for mutually exclusive classes to values that sum to one along the class axis.\n\n```python-external\nimport keras\nvalues = keras.activations.softmax(keras.ops.convert_to_tensor([1.0, 1.0]))\nprint(keras.ops.convert_to_numpy(values).tolist())\n```\n\n```text\n[0.5, 0.5]\n```",
    hints: [
          "Softmax outputs N values that sum to 1.0: forming a proper probability distribution across classes.",
          "Configure Dense(N_CLASSES, activation='softmax') and pair with categorical_crossentropy.",
          "output_layer = Dense(10, activation='softmax')\nprint('Softmax configured.')"
    ],
    successStory: "Softmax with 10 outputs. Each class gets a probability, and they all add up to 1.",
  },
  "ds-dl-08": {
    title: "Input Shape",
    description: "Create Dense(64, input_shape=(784,)) and print 'Input defined.'.",
    narrative: "The first layer needs to know the shape of the input.",
    concept: "Input Shape",
    conceptExplanation: "The input shape describes one example. The batch dimension is left out of Input(shape=...).\n\n```python-external\nimport keras\nfrom keras import layers\ninputs = keras.Input(shape=(8, 3))\nprint(inputs.shape)\n```\n\n```text\n(None, 8, 3)\n```",
    hints: [
          "input_shape takes a TUPLE: define it exclusively on the FIRST layer (subsequent layers infer dimensions automatically).",
          "For flattened 28x28 images: (784,). Do NOT include the dynamic batch dimension.",
          "input_layer = Dense(64, input_shape=(784,))\nprint('Input defined.')"
    ],
    successStory: "The first layer expects 784 input values. Without that, it doesn't know what's coming.",
  },
  "ds-dl-09": {
    title: "Dropout",
    description: "Create Dropout(0.5) and print 'Dropout active.'.",
    narrative: "Regularization: randomly 'switch off' neurons to avoid overfitting.",
    concept: "Dropout",
    conceptExplanation: "Dropout randomly zeros some activations during training. It is inactive during inference by default.\n\n```python-external\nimport keras\nfrom keras import layers\nblock = keras.Sequential([layers.Input((4,)), layers.Dense(8), layers.Dropout(0.2)])\nprint(block.output_shape)\n```\n\n```text\n(None, 8)\n```",
    hints: [
          "Dropout(rate) accepts the probability of deactivating each neuron (float between 0 and 1).",
          "A rate of 0.5 is standard: 50% of units are silenced randomly per batch DURING TRAINING (all stay active during inference).",
          "drop = Dropout(0.5)\nprint('Dropout active.')"
    ],
    successStory: "Dropout of 0.5: half the neurons switch off at each step. That keeps the network from memorizing examples.",
  },
  "ds-dl-10": {
    title: "Batch Normalization",
    description: "Create BatchNormalization() and print 'BatchNorm.'.",
    narrative: "Normalize the activations per batch: faster, more stable training.",
    concept: "Batch Normalization",
    conceptExplanation: "Batch normalization uses batch statistics in training and moving statistics in inference. It also learns scale and offset.\n\n```python-external\nimport keras\nfrom keras import layers\nblock = keras.Sequential([layers.Input((4,)), layers.BatchNormalization()])\nprint(block.output_shape)\n```\n\n```text\n(None, 4)\n```",
    hints: [
          "BatchNormalization() takes no mandatory arguments. Insert it downstream of Dense or Conv2D layers.",
          "Standardizes layer activations (mean 0, variance 1) across batches: stabilizing internal representations.",
          "bn = BatchNormalization()\nprint('BatchNorm.')"
    ],
    successStory: "Normalization keeps each batch's values in the same range. Training gets more stable.",
  },
  "ds-dl-11": {
    title: "Flatten",
    description: "Create Flatten() to collapse a 2D tensor into 1D. Print 'Flatten ok.'.",
    narrative: "To connect a Conv2D output to a Dense layer, flatten it first.",
    concept: "Flatten",
    conceptExplanation: "Flatten collapses each example's dimensions into a vector. The batch dimension stays separate.\n\n```python-external\nimport keras\nfrom keras import layers\nx = keras.ops.zeros((2, 3, 4))\nprint(layers.Flatten()(x).shape)\n```\n\n```text\n(2, 12)\n```",
    hints: [
          "Flatten() converts a tensor (h, w, c) into a 1D vector: commonly placed between Conv2D and Dense layers.",
          "It requires no arguments: it simply reshapes tensor dimensions.",
          "f = Flatten()\nprint('Flatten ok.')"
    ],
    successStory: "Flatten squashes the grid into a single row so the next layer can read it.",
  },
  "ds-dl-12": {
    title: "Convolutional 2D",
    description: "Create Conv2D(32, kernel_size=(3,3), activation='relu') and print 'Conv2D ready.'.",
    narrative: "Convolutional layers are the basis of computer vision.",
    concept: "Convolutional Neural Networks",
    conceptExplanation: "Conv2D slides filters over the spatial dimensions. Each filter learns to detect a local pattern.\n\n```python-external\nimport keras\nfrom keras import layers\nimage = keras.ops.zeros((1, 8, 8, 1))\nprint(layers.Conv2D(4, 3, padding=\"same\")(image).shape)\n```\n\n```text\n(1, 8, 8, 4)\n```",
    hints: [
          "Conv2D(filters, kernel_size, activation). filters defines how many feature maps to generate.",
          "kernel_size=(3,3) represents the classic standard filter size for image recognition.",
          "conv = Conv2D(32, kernel_size=(3,3), activation='relu')\nprint('Conv2D ready.')"
    ],
    successStory: "A convolution with 32 3 × 3 filters. Each filter looks for a small pattern in the image.",
  },
  "ds-dl-13": {
    title: "MaxPooling 2D",
    description: "Create MaxPooling2D(pool_size=(2,2)) and print 'Pool ok.'.",
    narrative: "Shrink the spatial dimensions and keep the strongest values.",
    concept: "Pooling",
    conceptExplanation: "Max pooling summarizes each region by its largest value. This reduces spatial resolution without learning weights.\n\n```python-external\nimport keras\nfrom keras import layers\nimage = keras.ops.zeros((1, 8, 8, 4))\nprint(layers.MaxPooling2D(pool_size=2)(image).shape)\n```\n\n```text\n(1, 4, 4, 4)\n```",
    hints: [
          "MaxPooling2D(pool_size=(2,2)) halves image dimensions by taking the MAXIMUM value across each 2x2 patch.",
          "It always goes after Conv2D, in the usual pattern Conv → ReLU → Pool.",
          "pool = MaxPooling2D(pool_size=(2,2))\nprint('Pool ok.')"
    ],
    successStory: "2 × 2 pooling: out of every four values, the largest stays. The image shrinks and what matters remains.",
  },
  "ds-dl-14": {
    title: "LSTM",
    description: "Create LSTM(64) to process sequential streams. Print 'LSTM active.'.",
    narrative: "For text and time series, recurrent networks remember the past.",
    concept: "Recurrent Neural Networks (LSTM)",
    conceptExplanation: "An LSTM processes sequences with state that carries information between steps. Its input has batch, time, and feature dimensions.\n\n```python-external\nimport keras\nfrom keras import layers\nsequence = keras.ops.zeros((2, 5, 3))\nprint(layers.LSTM(4)(sequence).shape)\n```\n\n```text\n(2, 4)\n```",
    hints: [
          "LSTM(units) creates a recurrent layer. Essential for sequential data (text, time-series).",
          "Maintains an internal 'state' across sequence steps: bridging short-term and long-term memory.",
          "lstm = LSTM(64)\nprint('LSTM active.')"
    ],
    successStory: "The LSTM reads a sequence and remembers what came before. That's what we need to read the sweep's passes.",
  },
  "ds-dl-15": {
    title: "Embedding (NLP)",
    description: "Create Embedding(input_dim=10000, output_dim=128) and print 'Embedding created.'.",
    narrative: "Text becomes dense vectors before it reaches any network.",
    concept: "Embeddings",
    conceptExplanation: "Embedding maps each integer ID to a learned vector. IDs must be between zero and input_dim - 1.\n\n```python-external\nimport keras\nfrom keras import layers\ntokens = keras.ops.convert_to_tensor([[2, 7, 1]])\nprint(layers.Embedding(input_dim=16, output_dim=4)(tokens).shape)\n```\n\n```text\n(1, 3, 4)\n```",
    hints: [
          "Embedding(vocab_size, dim) maps integer word indices into dense continuous vector embeddings.",
          "First layer in NLP models: inputs are token index integers, outputs are dense continuous vectors.",
          "emb = Embedding(input_dim=10000, output_dim=128)\nprint('Embedding created.')"
    ],
    successStory: "Each of the 10,000 words becomes a vector of 128 numbers. That's how text gets into a network.",
  },
  "ds-dl-16": {
    title: "Predict",
    description: "Use model.predict(X), save to pred, and print the first predicted value.",
    narrative: "Apply the trained model to new data.",
    concept: "Inference in Keras",
    conceptExplanation: "predict produces one output per input without updating weights. Keep the preprocessing used in training.\n\n```python-external\nimport keras\nfrom keras import layers\nimport numpy as np\n\nX = np.array([[0, 1], [1, 0], [1, 1], [2, 1]], dtype=\"float32\")\ny = np.array([[1], [2], [3], [5]], dtype=\"float32\")\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\")\nmodel.fit(X, y, epochs=1, verbose=0)\nprint(model.predict(X[:2], verbose=0).shape)\n```\n\n```text\n(2, 1)\n```",
    hints: [
          "predict returns a 2D array structure in this simulator environment.",
          "Access row zero, column zero using pred[0][0].",
          "pred = model.predict(X)\nprint(pred[0][0])"
    ],
    successStory: "The network predicted 0.8 for the first case. That's a probability, not a certainty.",
  },
  "ds-dl-17": {
    title: "Evaluate",
    description: "Use model.evaluate(X_test, y_test), save to metric_values, and print the accuracy.",
    narrative: "Calculate the loss and the metrics on the test set.",
    concept: "Evaluate",
    conceptExplanation: "evaluate compares predictions with targets using the loss and metrics configured in compile. return_dict names each value.\n\n```python-external\nimport keras\nfrom keras import layers\nimport numpy as np\n\nX = np.array([[0, 1], [1, 0], [1, 1], [2, 1]], dtype=\"float32\")\ny = np.array([[1], [2], [3], [5]], dtype=\"float32\")\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\")\nmodel.fit(X, y, epochs=1, verbose=0)\nmetrics = model.evaluate(X, y, verbose=0, return_dict=True)\nprint(sorted(metrics))\n```\n\n```text\n['loss']\n```",
    hints: [
          "evaluate typically returns [loss, metrics...].",
          "In this setup, accuracy is located at index 1.",
          "metric_values = model.evaluate(X_test, y_test)\nprint(metric_values[1])"
    ],
    successStory: "Accuracy of 0.95 on the test data. It's a good number, but I still want to see who it gets wrong.",
  },
  "ds-dl-18": {
    title: "Summary",
    description: "Call model.summary() and print 'Summary generated.'.",
    narrative: "Review the architecture and the parameter count before training.",
    concept: "Model Summary",
    conceptExplanation: "summary inspects a built model's layers, shapes, and parameter counts.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.summary()\n```",
    hints: [
          "model.summary() prints a breakdown table detailing layer topologies, shapes, and weights.",
          "Invoke it right after defining the model to verify layer shapes align properly.",
          "model.summary()"
    ],
    successStory: "The summary shows every layer and how many weights it has. I check that before any training.",
  },
  "ds-dl-19": {
    title: "Early Stopping",
    description: "Create EarlyStopping(patience=5) and print 'Callback configured.'.",
    narrative: "Stop training automatically when the model stops improving.",
    concept: "Callbacks (Early Stopping)",
    conceptExplanation: "EarlyStopping monitors a metric each epoch. When monitoring val_loss, give fit validation data.\n\n```python-external\nimport keras\nfrom keras import layers\nimport numpy as np\n\nX = np.array([[0, 1], [1, 0], [1, 1], [2, 1]], dtype=\"float32\")\ny = np.array([[1], [2], [3], [5]], dtype=\"float32\")\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\")\nstop = keras.callbacks.EarlyStopping(monitor=\"val_loss\", patience=2, restore_best_weights=True)\nmodel.fit(X, y, epochs=12, validation_split=0.25, callbacks=[stop], verbose=0)\n```",
    hints: [
          "EarlyStopping monitors a validation metric (val_loss by default).",
          "patience=5 allows 5 epochs without improvement before triggering early termination.",
          "es = EarlyStopping(patience=5)\nprint('Callback configured.')"
    ],
    successStory: "If the network goes five epochs without improving, training stops on its own.",
  },
  "ds-dl-20": {
    title: "Model Checkpoint",
    description: "Create ModelCheckpoint('best.h5', save_best_only=True) and print 'Checkpoint armed.'.",
    narrative: "Save the best model automatically during training.",
    concept: "Model Checkpoint",
    conceptExplanation: "ModelCheckpoint can save only the best model observed so far. It receives the monitored metric during fit.\n\n```python-external\nimport keras\nfrom keras import layers\nimport numpy as np\n\nX = np.array([[0, 1], [1, 0], [1, 1], [2, 1]], dtype=\"float32\")\ny = np.array([[1], [2], [3], [5]], dtype=\"float32\")\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.compile(optimizer=\"adam\", loss=\"mse\")\ncheckpoint = keras.callbacks.ModelCheckpoint(\"best.keras\", monitor=\"val_loss\", save_best_only=True)\nmodel.fit(X, y, epochs=3, validation_split=0.25, callbacks=[checkpoint], verbose=0)\n```",
    hints: [
          "ModelCheckpoint(filepath, save_best_only=True) saves checkpoints during training, retaining only the top-performing version.",
          "Monitors val_loss by default: pass monitor='val_accuracy' to track classification accuracy.",
          "mc = ModelCheckpoint('best.h5', save_best_only=True)\nprint('Checkpoint armed.')"
    ],
    successStory: "The checkpoint saves only the best version of the network. If the next one gets worse, the good one stays saved.",
  },
  "ds-dl-21": {
    title: "Learning Rate",
    description: "Configure Adam(learning_rate=0.001) and print 'LR configured.'.",
    narrative: "The learning rate is the most important hyperparameter of a neural network.",
    concept: "Learning Rate",
    conceptExplanation: "The learning rate controls the scale of optimizer updates. Too high a value can make convergence difficult.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\noptimizer = keras.optimizers.Adam(learning_rate=0.0003)\nmodel.compile(optimizer=optimizer, loss=\"mse\")\n```",
    hints: [
          "Instead of passing the 'adam' string to compile, instantiate Adam(learning_rate=X) for explicit step-size control.",
          "Typical values: 0.001 (standard Adam default), 0.01, 0.0001. Too high causes divergence; too low stalls training.",
          "opt = Adam(learning_rate=0.001)\nprint('LR configured.')"
    ],
    successStory: "Learning rate of 0.001. Small steps: the network learns slower but doesn't overshoot.",
  },
  "ds-dl-22": {
    title: "Save Model",
    description: "Call model.save('network.h5') and print 'Model saved.'.",
    narrative: "Save the trained model to disk for later use.",
    concept: "Model Persistence",
    conceptExplanation: "The .keras format stores the configuration and weights. A compiled model can also include optimizer state.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.save(\"radio.keras\")\n```",
    hints: [
          "model.save('model.h5') bundles network topology, weights, and optimizer parameters into a single archive.",
          "Modern standard format: 'model.keras' (SavedModel) replacing legacy .h5.",
          "model.save('network.h5')"
    ],
    successStory: "The network was saved to a file. Nobody has to train it all over again.",
  },
  "ds-dl-23": {
    title: "Load Model",
    description: "Use load_model('network.h5') and print 'Model loaded.'.",
    narrative: "Load the trained model to make predictions in production.",
    concept: "Load Model",
    conceptExplanation: "Load a saved model to reuse its architecture and weights. Apply the same input transformations used in training before prediction.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((2,)), layers.Dense(1)])\nmodel.save(\"radio.keras\")\nrestored = keras.models.load_model(\"radio.keras\")\nprint(restored.output_shape)\n```\n\n```text\n(None, 1)\n```",
    hints: [
          "load_model(filepath) restores the entire model structure from disk.",
          "Once loaded, the model is instantly primed for .predict() without reconstructing layer definitions.",
          "model = load_model('network.h5')"
    ],
    successStory: "The network came back from the file with the same weights as before.",
  },
  "ds-dl-24": {
    title: "PyTorch Tensor",
    description: "Import torch. Create t = torch.tensor([1, 2, 3]) and print it.",
    narrative: "PyTorch is the preferred alternative in research.",
    concept: "PyTorch Tensors",
    conceptExplanation: "A tensor has a shape, dtype, and device. Choose the dtype to match the computation.\n\n```python-external\nimport torch\nreadings = torch.tensor([[11, 12], [10, 14]], dtype=torch.float32)\nprint(readings.shape)\n```\n\n```text\ntorch.Size([2, 2])\n```",
    hints: [
          "Import without an alias: simply write 'import torch'.",
          "torch.tensor(list) parallels NumPy's np.array(), backed by hardware acceleration features.",
          "t = torch.tensor([1, 2, 3])\nprint(t)"
    ],
    successStory: "The first tensor in PyTorch: 1, 2 and 3. It's a list the network knows how to use.",
  },
  "ds-dl-25": {
    title: "nn.Linear",
    description: "Create linear = nn.Linear(in_features=10, out_features=5) and print 'Linear ready.'.",
    narrative: "PyTorch's equivalent of the Keras Dense layer.",
    concept: "PyTorch Layers (nn.Linear)",
    conceptExplanation: "nn.Linear transforms the last input dimension. in_features is its input size and out_features is its output size.\n\n```python-external\nimport torch\nfrom torch import nn\nlayer = nn.Linear(4, 2)\nprint(layer(torch.zeros(3, 4)).shape)\n```\n\n```text\ntorch.Size([3, 2])\n```",
    hints: [
          "nn.Linear(in, out) is PyTorch's direct equivalent to Keras Dense.",
          "Unlike Keras (which infers inputs dynamically), PyTorch explicitly requires in_features and out_features.",
          "linear = nn.Linear(in_features=10, out_features=5)\nprint('Linear ready.')"
    ],
    successStory: "A linear layer that takes 10 values and returns 5.",
  },
  "ds-dl-26": {
    title: "nn.Module",
    description: "Create a class MyNetwork(nn.Module). Print 'Module created.'.",
    narrative: "The idiomatic way to build networks in PyTorch.",
    concept: "nn.Module",
    conceptExplanation: "An nn.Module subclass registers layers assigned after `super()`.`__init__()`. forward defines how inputs move through them.\n\n```python-external\nfrom torch import nn\n\nclass RadioModel(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.output = nn.Linear(4, 1)\n\n    def forward(self, readings):\n        return self.output(readings)\n```",
    hints: [
          "In PyTorch, custom architectures are classes that INHERIT from nn.Module.",
          "Define layers inside __init__ and data flow in forward(self, x). Here, just define the class skeleton.",
          "class MyNetwork(nn.Module): pass\nprint('Module created.')"
    ],
    successStory: "The network is a class now. In PyTorch, that's how you build your own network.",
  },
  "ds-dl-27": {
    title: "Autograd",
    description: "Create t = torch.tensor(2.0, requires_grad=True) and print 'Gradient enabled.'.",
    narrative: "requires_grad turns on automatic differentiation.",
    concept: "Autograd (Automatic Differentiation)",
    conceptExplanation: "Autograd tracks operations on marked tensors. backward computes the gradient of the output with respect to those tensors.\n\n```python-external\nimport torch\nx = torch.tensor(3.0, requires_grad=True)\ny = x ** 2\ny.backward()\nprint(x.grad.item())\n```\n\n```text\n6.0\n```",
    hints: [
          "Pass requires_grad=True when creating the tensor: PyTorch will track all downstream operations.",
          "Subsequently calling .backward() computes gradients with respect to this tensor.",
          "t = torch.tensor(2.0, requires_grad=True)\nprint('Gradient enabled.')"
    ],
    successStory: "With requires_grad, PyTorch tracks every calculation done with this value. That shows how much it moves the output.",
  },
  "ds-dl-28": {
    title: "Adam Optimizer",
    description: "Create optim.Adam(parameters, lr=0.001) and print 'Optim Adam created.'.",
    narrative: "The optimizer is what actually updates the weights at each step.",
    concept: "PyTorch Optimizers",
    conceptExplanation: "The optimizer holds references to parameters. Clear gradients, run backward, then call step to update them.\n\n```python-external\nimport torch\nfrom torch import nn\nmodel = nn.Linear(1, 1)\noptimizer = torch.optim.Adam(model.parameters(), lr=0.001)\noptimizer.zero_grad()\nloss = (model(torch.tensor([[2.0]])) - 5).square().mean()\nloss.backward()\noptimizer.step()\n```",
    hints: [
          "optim.Adam takes model parameters (model.parameters()) and the target learning rate.",
          "Standard training loop: optimizer.zero_grad(), then loss.backward(), followed by optimizer.step().",
          "opt = optim.Adam(parameters, lr=0.001)\nprint('Optim Adam created.')"
    ],
    successStory: "Adam will adjust the weights at every step, at a rate of 0.001.",
  },
  "ds-dl-29": {
    title: "GPU with .cuda()",
    description: "Create t = Tensor(), move it to GPU with t.cuda(), and print the device of the returned tensor.",
    narrative: "To train modern networks in a reasonable time, you need a GPU.",
    concept: "GPU Acceleration in PyTorch",
    conceptExplanation: "The model and inputs need to share a device. Choose CUDA when available or use the CPU.\n\n```python-external\nimport torch\ndevice = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")\nreadings = torch.tensor([11.0, 12.0], device=device)\nprint(readings.device)\n```",
    hints: [
          "cuda() moves the tensor to GPU memory and returns the allocated tensor reference.",
          "Store the return value of t.cuda() before printing its device attribute.",
          "t = Tensor()\nt_gpu = t.cuda()\nprint(t_gpu.device)"
    ],
    successStory: "The tensor is on the GPU. That's where big networks train in reasonable time.",
  },
  "ds-dl-30": {
    title: "Transfer Learning",
    description: "Load base = ResNet50(weights='imagenet') and print the weights used.",
    narrative: "Start from weights pretrained on millions of images instead of training from scratch.",
    concept: "Transfer Learning",
    conceptExplanation: "Transfer learning reuses weights from an earlier task. You can freeze the base and train a new output head.\n\n```python-external\nimport keras\nfrom keras import layers\nbase = keras.applications.MobileNetV2(weights=\"imagenet\", include_top=False, pooling=\"avg\")\nbase.trainable = False\nmodel = keras.Sequential([base, layers.Dense(2)])\n```",
    hints: [
          "Transfer learning begins by importing pretrained architectural weights.",
          "Pass weights='imagenet' when instantiating ResNet50.",
          "base = ResNet50(weights='imagenet')\nprint(base.weights)"
    ],
    successStory: "The network starts with weights learned on ImageNet. No need to train from scratch.",
  },
};
