import type { LocalizedChallengeFields } from "./worlds_en";

export const CHALLENGES_EN_DS1B: Record<string, LocalizedChallengeFields> = {
  "ds-ml-01": {
    introStory: "This is where AURORA learned to decide. Every isolated sector came from a model trained in this lab. Train your own and pay attention to the mistakes they make. We'll need that.",
    title: "Supervised Training",
    description: "Create model = LinearRegression(), fit the line with model.fit(X, y), and print the first prediction from model.predict([[4]]).",
    narrative: "Find a line that relates a sensor reading to activity at the Docks.",
    concept: "Simple Linear Regression",
    conceptExplanation: "In this Python implementation, .fit(X, y) computes the slope and intercept of the line that minimizes the sum of squared errors. .predict(X) uses those coefficients to predict new values. Each row of X contains a single feature in this exercise. The observed values are in y.",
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
    conceptExplanation: "Split the data before training so you can evaluate the model on examples it has never seen. The local function shuffles the indices with a fixed seed and uses the same indices to split X and y, keeping each pair together. With 10 examples and test_size=0.2, 8 go to training and 2 to testing.",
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
    conceptExplanation: "Inference (or prediction) means applying the trained model to new data. .predict() expects X in 2D, with the same shape used in training, even for a single sample; forgetting this is a common mistake. Regression returns continuous values; classification returns labels. For classification, .predict_proba() returns the probability of each class, which you need when you care about confidence and not only the label.",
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
    conceptExplanation: "R² is 1 minus the ratio of squared prediction errors to squared deviations from the mean of y_test. An R² of 1 means exact predictions. An R² of 0 ties the mean baseline, and a negative value falls below it. The line predicts 40 and 50 for these two examples, whose observed values are 38 and 52.",
    hints: [
          "Store the return value of model.score in a variable.",
          "Comparisons such as score >= 0.9 evaluate to True or False.",
          "score = model.score(X_test, y_test)\nprint(score >= 0.9)"
    ],
    successStory: "R² on the test set is about 0.918, above the 0.9 threshold.",
  },
  "ds-ml-05": {
    title: "Logistic Classification",
    description: "Import LogisticRegression, create 'clf', and train with clf.fit(X, y).",
    narrative: "Logistic regression is the entry point to binary classification.",
    concept: "Logistic Regression",
    conceptExplanation: "Despite the name, LogisticRegression is a classification algorithm and a common baseline, for binary problems (spam or not, fraud or legitimate) and for multiclass ones. It computes a linear combination of the features and passes it through a sigmoid function, which gives a probability between 0 and 1; a threshold (usually 0.5) then decides the class. Advantages: fast, interpretable (the coefficients show each feature's effect) and it returns probabilities, not just labels. Regularization: penalty='l2' is the default (as in Ridge); penalty='l1' (as in Lasso) needs solver='liblinear' or 'saga'. C controls the strength: a smaller C means a stronger penalty.",
    hints: [
          "Despite the name 'regression', LogisticRegression is a CLASSIFIER: for binary (0/1) or multiclass problems.",
          "Same API standard: clf = LogisticRegression(); clf.fit(X, y).",
          "clf = LogisticRegression()\nclf.fit(X, y)"
    ],
    successStory: "You practiced calling fit on logistic regression.",
  },
  "ds-ml-06": {
    title: "Decision Tree",
    description: "Import DecisionTreeClassifier, create 'tree', and train it.",
    narrative: "Trees are easy to interpret: you can SEE the rules they learned.",
    concept: "Decision Tree",
    conceptExplanation: "A decision tree splits the data with threshold questions ('is feature X > 5?'), choosing the splits that best separate the classes (lowest Gini impurity or entropy). Advantages: easy to interpret (export_text and plot_tree show the rules), handles non-linear relationships and needs NO feature scaling. Main drawback: it overfits easily, memorizing the training data. Limit it with max_depth (maximum depth), min_samples_split (minimum samples to split a node) and min_samples_leaf. For numeric targets, use DecisionTreeRegressor.",
    hints: [
          "DecisionTreeClassifier comes from sklearn.tree. It follows the exact same API.",
          "Useful parameter: max_depth=N limits tree depth. Keeping overfitting under control.",
          "tree = DecisionTreeClassifier()\ntree.fit(X, y)"
    ],
    successStory: "You practiced calling fit on the decision tree.",
  },
  "ds-ml-07": {
    title: "Random Forest",
    description: "Import RandomForestClassifier, create 'rf', and train it.",
    narrative: "Many trees working together make a stronger model.",
    concept: "Random Forest",
    conceptExplanation: "Random Forest is an ensemble: it trains many decision trees, each on a random sample of the rows and features, and combines their predictions by majority vote (classification) or average (regression). This reduces the overfitting of single trees, and it usually works well on tabular data without much tuning. Main parameters: n_estimators (more trees usually means better results, but slower training), max_depth and max_features. rf.feature_importances_ shows which features mattered most.",
    hints: [
          "RandomForestClassifier resides in sklearn.ensemble. The n_estimators parameter sets the number of trees (default 100).",
          "It is 'random' because each tree trains on a RANDOM sample of records and features: driving ensemble robustness.",
          "rf = RandomForestClassifier()\nrf.fit(X, y)"
    ],
    successStory: "You practiced calling fit on the random forest.",
  },
  "ds-ml-08": {
    title: "K-Nearest Neighbors",
    description: "Import KNeighborsClassifier, create 'knn' with n_neighbors=3, and train it.",
    narrative: "KNN classifies by similarity: no abstract model, just neighbors.",
    concept: "K-Nearest Neighbors",
    conceptExplanation: "KNN is one of the simplest classifiers: it builds no model and just stores the training data. To classify a new point, it finds the K closest training points (usually by Euclidean distance) and picks the majority class. Advantages: no training step, and it can follow complex boundaries. Drawbacks: prediction is slow (it measures the distance to every training point) and it works poorly with many dimensions (the 'curse of dimensionality'). Always scale the features first (for example with StandardScaler), or the features with larger values will dominate the distance.",
    hints: [
          "Import from sklearn.neighbors. n_neighbors configures K: the number of neighbors to query.",
          "Small K (1-3): sensitive to noise. Large K: smooths decision boundaries. An odd K avoids voting ties.",
          "knn = KNeighborsClassifier(n_neighbors=3)\nknn.fit(X, y)"
    ],
    successStory: "The exercise sets up KNN with three neighbors.",
  },
  "ds-ml-09": {
    title: "SVM",
    description: "Import SVC, create 'svm', and train it.",
    narrative: "Support Vector Machine: optimized decision boundaries.",
    concept: "Support Vector Machine",
    conceptExplanation: "An SVM looks for the boundary (hyperplane) with the widest margin between the classes. The training points closest to that boundary are the 'support vectors', and they alone define it. With kernels (linear, RBF, polynomial), an SVM can separate data that isn't linearly separable by working in a higher-dimensional space. It does well on small and medium datasets with many features. Drawbacks: it gets slow on large datasets (tens of thousands of rows or more) and is very sensitive to scale, so scale the features first.",
    hints: [
          "SVC (Support Vector Classifier) lives in sklearn.svm. Use SVR for regression.",
          "The kernel parameter accepts 'linear', 'rbf' (default, non-linear), or 'poly'. C governs regularization strength.",
          "svm = SVC()\nsvm.fit(X, y)"
    ],
    successStory: "You practiced calling fit on the SVC.",
  },
  "ds-ml-10": {
    title: "Naive Bayes",
    description: "Import GaussianNB, create 'nb', and train it.",
    narrative: "A classic probabilistic algorithm for text classification.",
    concept: "Naive Bayes",
    conceptExplanation: "Naive Bayes applies Bayes' theorem assuming that the features are independent of each other ('naive', because in real data they rarely are). Even so, it is a strong baseline for text, such as spam filters and document sorting. Variants: GaussianNB (continuous features, assumes a normal distribution); MultinomialNB (word counts, the classic choice for bag-of-words); BernoulliNB (binary features). Strengths: very fast, handles many features and works with sparse data.",
    hints: [
          "GaussianNB belongs to sklearn.naive_bayes. Other variants include MultinomialNB (text) and BernoulliNB (binary).",
          "Extremely fast execution. Follows the standard pattern: nb = GaussianNB(); nb.fit(X, y).",
          "nb = GaussianNB()\nnb.fit(X, y)"
    ],
    successStory: "You practiced calling fit on GaussianNB.",
  },
  "ds-ml-11": {
    title: "Ridge (L2)",
    description: "Import Ridge, create 'ridge' with alpha=1.0, and train it.",
    narrative: "L2 regularization keeps overfitting in check in regression.",
    concept: "L2 Regularization (Ridge)",
    conceptExplanation: "Ridge regression adds an L2 penalty to the loss: the sum of the squared weights, multiplied by alpha. This pulls the coefficients toward zero, so no single feature gets too much weight, which reduces overfitting. It helps when several features are correlated (multicollinearity). alpha sets the strength: alpha=0 is plain LinearRegression; a large alpha shrinks the weights a lot. Choose alpha with cross-validation (RidgeCV). For an L1 penalty, which can set coefficients exactly to zero, use Lasso.",
    hints: [
          "Ridge = LinearRegression + L2 penalty (sum of squared weights). alpha sets regularization intensity.",
          "alpha=0 behaves like standard linear regression. High alpha shrinks weights heavily.",
          "ridge = Ridge(alpha=1.0)\nridge.fit(X, y)"
    ],
    successStory: "The Ridge configuration uses alpha=1.0.",
  },
  "ds-ml-12": {
    title: "Lasso (L1)",
    description: "Import Lasso, create 'lasso' with alpha=0.1, and train it.",
    narrative: "L1 sets the weights of irrelevant features to zero: automatic feature selection.",
    concept: "L1 Regularization (Lasso)",
    conceptExplanation: "Lasso (Least Absolute Shrinkage and Selection Operator) uses an L1 penalty: the sum of the absolute values of the weights. The key difference from Ridge: Lasso sets the coefficients of unhelpful features exactly to zero, so it selects features automatically. Use it when you expect only a few features to matter, or when you want a simpler model that is easier to explain. To combine L1 and L2, use ElasticNet. As in Ridge, alpha controls the strength.",
    hints: [
          "Lasso applies an L1 penalty (sum of ABSOLUTE weight values). It actively ZEROES out non-informative weights.",
          "Identical API to Ridge, only the underlying penalty formula differs.",
          "lasso = Lasso(alpha=0.1)\nlasso.fit(X, y)"
    ],
    successStory: "The Lasso configuration uses alpha=0.1.",
  },
  "ds-ml-13": {
    title: "Gradient Boosting",
    description: "Import GradientBoostingClassifier, create 'gb', and train it.",
    narrative: "Boosting: trees correcting each other's errors. The state of the art for tabular data.",
    concept: "Gradient Boosting",
    conceptExplanation: "Boosting builds models in sequence: each new tree focuses on the errors left by the previous ones. Random Forest trains its trees independently; boosting trains them one after another, each fixing what the others missed. That is why boosting is often the best option for tabular data and wins many competitions. Besides scikit-learn's GradientBoosting and HistGradientBoosting, there are faster dedicated libraries: XGBoost, LightGBM and CatBoost. Main parameters: n_estimators (number of trees), learning_rate (size of each step) and max_depth.",
    hints: [
          "GradientBoostingClassifier is located in sklearn.ensemble.",
          "Primary hyperparameters: n_estimators, learning_rate, max_depth. For accelerated scaling, explore XGBoost and LightGBM.",
          "gb = GradientBoostingClassifier()\ngb.fit(X, y)"
    ],
    successStory: "You practiced calling fit on Gradient Boosting.",
  },
  "ds-ml-14": {
    title: "StandardScaler",
    description: "Import StandardScaler, create 'scaler', and execute fit_transform(X). Print 'Scaled.'.",
    narrative: "Scale the features for algorithms that are sensitive to scale (SVM, KNN, neural networks).",
    concept: "Standardization",
    conceptExplanation: "StandardScaler applies a z-score: (x - mean) / standard deviation, so each feature ends up with mean 0 and variance 1. It is required for scale-sensitive algorithms: SVM, KNN, neural networks and regularized regression. Without it, features with large values (salary in thousands vs age in tens) dominate. Key rule: use fit_transform only on the training data; on the test data, use transform() alone to avoid data leakage. A Pipeline handles this for you.",
    hints: [
          "StandardScaler centers data by subtracting the mean and dividing by standard deviation (z-score): mean 0, variance 1.",
          "fit_transform() combines fit() and transform() in a single call: calculating statistics and applying the shift.",
          "scaler = StandardScaler()\nscaler.fit_transform(X)"
    ],
    successStory: "You called fit_transform on the test scaler.",
  },
  "ds-ml-15": {
    title: "MinMaxScaler",
    description: "Import MinMaxScaler, scale X to [0, 1] with fit_transform. Print 'Min-Max applied.'.",
    narrative: "For when you want features in the fixed range [0, 1].",
    concept: "Min-Max Normalization",
    conceptExplanation: "MinMaxScaler maps each feature linearly into a range, [0, 1] by default: (x - min) / (max - min). Use it when an algorithm needs positive, bounded inputs (pixel values from 0 to 1 for neural networks, MultinomialNB, which rejects negative values, or chart coordinates). Unlike StandardScaler (centered on zero, with no fixed range), it keeps the shape of the distribution inside a fixed range. Careful: a single outlier can squash all the other values into a narrow band. With outliers, prefer RobustScaler.",
    hints: [
          "MinMaxScaler maps every feature linearly into the [0, 1] range: (x - min) / (max - min).",
          "Unlike StandardScaler (mean 0, std 1), it strictly preserves the original distribution profile.",
          "scaler = MinMaxScaler()\nscaler.fit_transform(X)\nprint('Min-Max applied.') if False else None"
    ],
    successStory: "You called fit_transform on the test MinMaxScaler.",
  },
  "ds-ml-16": {
    title: "LabelEncoder",
    description: "Import LabelEncoder, encode labels=['cat','dog','cat'] with fit_transform. Print 'Encoded.'.",
    narrative: "Convert categorical strings into integers before training.",
    concept: "Label Encoding",
    conceptExplanation: "LabelEncoder turns text categories into integers: 'cat' → 0, 'dog' → 1, 'fox' → 2. Key rule: use it only on the target y (the class labels, for example). Don't use it on the features X: the numbers create a fake order (is dog > cat?) that linear models and distance-based models take seriously. For features, use OneHotEncoder or pandas get_dummies. To go back from numbers to text: le.inverse_transform([0, 1, 0]) → ['cat', 'dog', 'cat'].",
    hints: [
          "LabelEncoder converts string categories into consecutive integers: 'cat'→0, 'dog'→1, etc.",
          "Use ONLY on the target variable y: for input features in X, use OneHotEncoder.",
          "le = LabelEncoder()\nle.fit_transform(labels)"
    ],
    successStory: "The test encoder returned the sample labels [0, 1, 0].",
  },
  "ds-ml-17": {
    title: "OneHotEncoder",
    description: "Import OneHotEncoder, create 'ohe', and run fit_transform([['A'],['B'],['A']]). Print 'OneHot.'.",
    narrative: "Categorical features become binary columns.",
    concept: "One-Hot Encoding",
    conceptExplanation: "One-hot encoding turns each category into its own 0/1 column: a 'color' feature with [red, blue, green] becomes 3 columns, each marking whether that color is present. This avoids the fake order that LabelEncoder would create. Use it for categories with no natural order (colors, regions, protocols). For ordered categories (low/medium/high), use OrdinalEncoder. In pandas, pd.get_dummies(df) does the same. Watch out for columns with hundreds of categories: they create hundreds of new columns.",
    hints: [
          "OneHotEncoder maps every category to a binary COLUMN: 'A'→[1,0], 'B'→[0,1], 'C'→[0,0,1].",
          "Designed for input features in X, not for the target y. Use this instead of LabelEncoder for feature columns.",
          "ohe = OneHotEncoder()\nohe.fit_transform([['A'],['B'],['A']])"
    ],
    successStory: "You called fit_transform on the test encoder.",
  },
  "ds-ml-18": {
    title: "SimpleImputer",
    description: "Import SimpleImputer with strategy='mean'. Run fit_transform on X. Print 'Imputed.'.",
    narrative: "Fill missing values with the mean before the model sees them.",
    concept: "Missing Value Imputation",
    conceptExplanation: "SimpleImputer is scikit-learn's standard way to fill missing values (NaN). pandas has fillna, but SimpleImputer fits into a Pipeline. Strategies: 'mean' (numeric only), 'median' (less affected by outliers), 'most_frequent' (works for text and numbers) and 'constant' (a fixed value given in fill_value). Put the imputer inside a Pipeline: the mean or median must be computed on the training data only and then applied to the test data, or information leaks from the test set. For more advanced imputation: KNNImputer or IterativeImputer.",
    hints: [
          "SimpleImputer is available in sklearn.impute. strategy defines the imputation logic: 'mean', 'median', 'most_frequent', or 'constant'.",
          "For constant replacement: SimpleImputer(strategy='constant', fill_value=0). Commonly chained in pipelines.",
          "imp = SimpleImputer(strategy='mean')\nimp.fit_transform(X)"
    ],
    successStory: "You set the mean strategy on the test imputer.",
  },
  "ds-ml-19": {
    title: "Accuracy Score",
    description: "Use accuracy_score(y_actual, y_pred) and print the result.",
    narrative: "The classic metric for balanced classification.",
    concept: "Accuracy",
    conceptExplanation: "accuracy_score is the share of correct predictions: correct predictions / total. It is the most intuitive classification metric, but it can mislead badly when the classes are imbalanced. Example: 95% of the messages are spam and 5% are legitimate. A model that always says 'spam' gets 95% accuracy and is useless. With imbalanced classes, use precision, recall, F1 or ROC-AUC. With balanced classes (around 50/50), accuracy is a fair measure.",
    hints: [
          "accuracy_score(y_actual, y_pred) computes the proportion of correct predictions. The order of the arguments doesn't matter here.",
          "Returns a float between 0.0 and 1.0. Multiply by 100 to get percentage.",
          "print(accuracy_score(y_actual, y_pred))"
    ],
    successStory: "Classification accuracy recorded.",
  },
  "ds-ml-20": {
    title: "Confusion Matrix",
    description: "Use confusion_matrix(y_actual, y_pred) and print the result.",
    narrative: "See where the model goes wrong: false positives vs false negatives.",
    concept: "Confusion Matrix",
    conceptExplanation: "A confusion matrix is an N × N table (N = number of classes) that compares the predictions with the true labels. For two classes: TN (true negatives), FP (false positives, false alarms), FN (false negatives, missed cases) and TP (true positives). It shows which kind of error the model makes: in security or medicine, an FN (a missed intrusion or illness) is far worse than an FP. To plot it: sns.heatmap(cm, annot=True). Other metrics come from it: precision = TP/(TP+FP), recall = TP/(TP+FN).",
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
    conceptExplanation: "classification_report prints precision, recall, F1-score and support (number of samples) for each class in one call, which gives you a quick overview of the model. It also shows two averages: 'macro avg' (simple average, every class counts the same) and 'weighted avg' (weighted by support, so large classes count more). With imbalanced data, macro avg is the stricter measure. To show names instead of numbers: classification_report(y, y_pred, target_names=['benign', 'threat']).",
    hints: [
          "classification_report returns a formatted string containing precision, recall, F1, and support for EACH class.",
          "The fastest way to gain full visibility into model performance. Pipe it straight into print().",
          "print(classification_report(y_actual, y_pred))"
    ],
    successStory: "The example returned the report column names.",
  },
  "ds-ml-22": {
    title: "Positive Class Precision",
    description: "Use precision_score(y_actual, y_pred) and print the result.",
    narrative: "With imbalanced data, precision and recall tell you more.",
    concept: "Precision, Recall, F1",
    conceptExplanation: "Precision = TP/(TP+FP): of everything predicted positive, how much really was positive. Recall = TP/(TP+FN): of all the real positives, how many the model found. F1 is the harmonic mean of the two. The usual trade-off: raising the threshold improves precision and lowers recall, and the other way round. In intrusion or fraud detection, recall comes first (nothing should slip through). In spam filtering, precision comes first (legitimate mail must not be blocked). Use F1 when you need a single number.",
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
    conceptExplanation: "Mean squared error (MSE) is the average of (y_actual - y_pred)². Squaring makes errors nonnegative and gives greater weight to large misses. The square root of MSE is RMSE, which has the same units as the data. Mean absolute error (MAE) takes the absolute value of each error and gives less weight to large misses.",
    hints: [
          "mean_squared_error calculates the average of SQUARED deviations: severely penalizing large outliers.",
          "To compute RMSE (same scale as raw targets): np.sqrt(mse). For absolute linear error: mean_absolute_error.",
          "print(mean_squared_error(y_actual, y_pred))"
    ],
    successStory: "Mean squared error calculated.",
  },
  "ds-ml-24": {
    title: "R² Score",
    description: "Use r2_score(y_actual, y_pred) and print the result.",
    narrative: "Coefficient of determination: how well the model explains the variance.",
    concept: "R² (Coefficient of Determination)",
    conceptExplanation: "R² is the share of the variance in y that the model explains. R² = 1 means perfect predictions; R² = 0 means the model does no better than always predicting the mean of y; a negative R² means it does worse than that. What counts as a good R² depends on the problem, so don't compare values across different domains. With several features, adjusted R² penalizes the ones that don't help. It is what .score() returns for scikit-learn regressors.",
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
    conceptExplanation: "A Pipeline chains transformers and a final model into one object. Benefits: (1) it prevents data leakage, because the transformations (scaling, imputation) learn their statistics only from the training data; (2) one object with a single .fit() and .predict(); (3) GridSearchCV can tune the preprocessing and model parameters together. Syntax: Pipeline([('scaler', StandardScaler()), ('model', LogisticRegression())]). To build one without naming the steps, use make_pipeline.",
    hints: [
          "Pipeline accepts a list of tuples via the steps argument.",
          "In this simulator, steps are stored in pipe.s.",
          "pipe = Pipeline(steps=[('scaler', StandardScaler()), ('clf', LogisticRegression())])\nprint(len(pipe.s))"
    ],
    successStory: "The test pipeline has two registered steps.",
  },
  "ds-ml-26": {
    title: "Cross-Validation",
    description: "Use cross_val_score(model, X, y, cv=5), save to scores, and print the mean rounded to 2 decimal places.",
    narrative: "A more reliable evaluation: 5 rotating splits.",
    concept: "Cross-Validation (K-Fold)",
    conceptExplanation: "A single train/test split can mislead if that split happens to be unusually easy or hard. K-fold cross-validation splits the data into K equal parts (folds): it trains on K-1 folds and tests on the remaining one, rotating until every fold has been the test set. cross_val_score does this for you and returns K scores. Their mean and standard deviation give a more reliable estimate of how the model performs. For classification, StratifiedKFold keeps the class proportions in every fold. cv=5 or cv=10 are common choices.",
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
    conceptExplanation: "GridSearchCV tries hyperparameters for you: give it a model and a dictionary of candidate values, and it tests every combination with cross-validation. After .fit(): grid.best_params_ holds the best settings, grid.best_score_ the best CV score and grid.best_estimator_ the model retrained on all the data. When there are too many combinations, use RandomizedSearchCV, which tests a random sample of them and is much faster. For Bayesian optimization, there are Optuna and Hyperopt. Key rule: never tune on the final test set.",
    hints: [
          "param_grid is a dictionary where key 'C' holds the list of candidate values.",
          "After initializing grid, access grid.param_grid['C'] to examine the list.",
          "grid = GridSearchCV(model, param_grid={'C': [0.1, 1, 10]}, cv=3)\nprint(len(grid.param_grid['C']))"
    ],
    successStory: "You configured three values of C for the search.",
  },
  "ds-ml-28": {
    title: "KMeans (Clustering)",
    description: "Create KMeans(n_clusters=3), train on X, and print kmeans.labels_ generated by fit.",
    narrative: "UNsupervised learning: grouping without labels.",
    concept: "Unsupervised Learning",
    conceptExplanation: "Clustering is unsupervised learning: you give the algorithm X without labels, and it finds groups on its own. KMeans takes K, places K centroids and assigns each point to the nearest one, then moves the centroids and repeats until they settle. After fitting: .labels_ (the cluster of each point) and .cluster_centers_ (the centroid coordinates). Uses: customer segmentation, grouping patterns, finding anomalies. To choose K, use the elbow method (plot inertia against K) or the silhouette score.",
    hints: [
          "KMeans computes cluster labels upon fitting.",
          "Inspect discovered partition groups via kmeans.labels_.",
          "kmeans = KMeans(n_clusters=3)\nkmeans.fit(X)\nprint(kmeans.labels_)"
    ],
    successStory: "The test model returned the sample label list.",
  },
  "ds-ml-29": {
    title: "DBSCAN",
    description: "Import DBSCAN, create 'dbs', and run fit(X). Print 'DBSCAN ok.'.",
    narrative: "Density-based clustering: finds clusters of any shape.",
    concept: "DBSCAN",
    conceptExplanation: "DBSCAN (Density-Based Spatial Clustering of Applications with Noise) finds clusters by how dense the points are, not by distance to a centroid. Advantages over KMeans: (1) you don't set the number of clusters; (2) it finds clusters of any shape (rings, curves); (3) it marks isolated points as noise (label -1). Parameters: eps (neighborhood radius) and min_samples (points needed to form a dense region). Good for anomaly detection and irregular shapes. Drawback: it struggles with many dimensions, where distances become less meaningful.",
    hints: [
          "DBSCAN is part of sklearn.cluster. It does not require predefining cluster counts.",
          "Key parameters: eps (maximum neighbor radius) and min_samples (minimum points to form a core point).",
          "dbs = DBSCAN()\ndbs.fit(X)\nprint('DBSCAN ok.')"
    ],
    successStory: "You practiced calling fit on DBSCAN.",
  },
  "ds-ml-30": {
    title: "PCA",
    description: "Create PCA(n_components=2), apply fit_transform(X), save to reduced, and print the first reduced row.",
    narrative: "Reduce dimensionality while keeping as much variance as possible.",
    concept: "PCA (Principal Component Analysis)",
    conceptExplanation: "PCA reduces the number of dimensions by finding new orthogonal axes (principal components) that capture as much of the variance as possible. Uses: (1) plotting data with many features in 2D or 3D; (2) faster training (fewer columns); (3) easing the curse of dimensionality; (4) removing noise (the low-variance components often hold noise). pca.explained_variance_ratio_ gives the share of variance each component keeps; add them up (np.cumsum) and keep enough components for 80-95%. Always scale with StandardScaler first: PCA is very sensitive to scale. For non-linear reduction, look at t-SNE or UMAP.",
    hints: [
          "fit_transform returns a compressed projection matrix with reduced columns.",
          "Access the initial sample row at reduced[0].",
          "pca = PCA(n_components=2)\nreduced = pca.fit_transform(X)\nprint(reduced[0])"
    ],
    successStory: "The test PCA returned a row with two sample values.",
  },
  "ds-dl-01": {
    introStory: "Layer upon layer of artificial neurons: AURORA's deep brain. Don't be scared of the scale. Deep down, each layer is just math you already know how to do.",
    title: "Network Awakening",
    description: "Assemble a dictionary config with hidden_layers=3 and tensors=128. Print config['tensors'].",
    narrative: "Start up the deep neural network.",
    concept: "Deep Learning Frameworks",
    conceptExplanation: "TensorFlow (from Google) and PyTorch (created at Meta) are the two main deep learning frameworks, and most deep learning code uses one of them. Both work with tensors: multidimensional arrays (0D scalar, 1D vector, 2D matrix, 3D color image, 4D batch of images). Both do automatic differentiation: they record the operations and compute exact gradients, which is what makes backpropagation work. TensorFlow with Keras is common in production; PyTorch dominates research and LLM development. Both can run on GPUs, which are much faster than CPUs for this kind of math.",
    hints: [
          "Use a Python dictionary to define the neural network configuration parameters.",
          "Access dictionary elements using key indexing: config['tensors'].",
          "config = {'hidden_layers': 3, 'tensors': 128}\nprint(config['tensors'])"
    ],
    successStory: "Synaptic pathways activated.",
  },
  "ds-dl-02": {
    title: "Sequential and Dense",
    description: "Create model = Sequential([Dense(64), Dense(10)]) and print how many layers it contains.",
    narrative: "Stack layers to build the network.",
    concept: "Sequential API and Dense Layers",
    conceptExplanation: "Sequential is the simplest way to build a model in Keras: you pass an ordered list of layers and the data flows through them in order. Dense (fully connected) is the basic layer: each neuron is connected to every neuron in the previous layer. Hidden layers often have 32, 64, 128 or 256 units, depending on the task. The last layer depends on the goal: 1 neuron for regression, N neurons for N classes. For models with branches or several inputs (Transformers, ResNets), use the Functional API. Other common layers: Conv2D, LSTM, Dropout.",
    hints: [
          "Sequential takes a list of layer instances.",
          "In this simulation environment, layers are stored in model.l.",
          "model = Sequential([Dense(64), Dense(10)])\nprint(len(model.l))"
    ],
    successStory: "Two layers registered on the test model.",
  },
  "ds-dl-03": {
    title: "Model Compilation",
    description: "Call model.compile(optimizer='adam', loss='mse') and print the loss recorded on the model.",
    narrative: "Set up how the network learns.",
    concept: "Compilation (Optimizer and Loss)",
    conceptExplanation: "compile() defines how the model will train. (1) Optimizer: 'adam' (adaptive, the usual default), 'sgd' (classic stochastic gradient descent), 'rmsprop' (often used with recurrent networks). (2) Loss, the function that measures the error: 'mse' (regression), 'binary_crossentropy' (two classes, sigmoid output), 'categorical_crossentropy' (several classes, one-hot targets), 'sparse_categorical_crossentropy' (several classes, integer targets). (3) Optional metrics: ['accuracy']. Without compile(), fit() can't run: the network needs to know how to measure its error and correct its weights.",
    hints: [
          "compile defines optimizer dynamics and the loss criterion prior to training.",
          "Once compiled, read the configured loss via model.loss.",
          "model.compile(optimizer='adam', loss='mse')\nprint(model.loss)"
    ],
    successStory: "The test model recorded adam and mse.",
  },
  "ds-dl-04": {
    title: "Training (fit)",
    description: "Call model.fit(X, y, epochs=5) and print model.epochs.",
    narrative: "Set the number of passes through the data in the simulated training call.",
    concept: "Epochs and Batches",
    conceptExplanation: "An epoch is one full pass over the training data. Within each epoch the data is split into mini-batches (for example 32 or 64 samples), and the weights are updated after each batch ('mini-batch gradient descent'). More epochs lower the training loss, but too many lead to overfitting (the network memorizes the data). Watch the validation performance (validation_split=0.2 in fit): when the validation loss stops falling and starts to rise while the training loss keeps dropping, the network is overfitting. Countermeasures: dropout, weight regularization, early stopping or data augmentation.",
    hints: [
          "Pass X and y to .fit().",
          "Use epochs=5 and read the recorded setting from model.epochs.",
          "model.fit(X, y, epochs=5)\nprint(model.epochs)"
    ],
    successStory: "Five epochs recorded in the simulated call.",
  },
  "ds-dl-05": {
    title: "Activation: ReLU",
    description: "Create Dense(64, activation='relu') and print 'ReLU activated.'.",
    narrative: "ReLU is the default activation function in modern networks.",
    concept: "Activation Functions",
    conceptExplanation: "Activation functions add non-linearity to a network. Without them, any number of layers collapses into a single linear transformation. ReLU (Rectified Linear Unit) = max(0, x) is the usual default: cheap to compute, easy to differentiate and less prone to the vanishing gradients that held back older networks built on tanh and sigmoid. Variants: LeakyReLU (a small slope for negative inputs, to avoid 'dead neurons'), ELU and GELU (common in Transformers). Hidden Dense layers almost always use ReLU.",
    hints: [
          "Pass activation='relu' when instantiating the layer. Without activations, layers behave as basic linear mappings.",
          "ReLU = max(0, x): maps negatives to zero while passing positive values straight through.",
          "layer = Dense(64, activation='relu')\nprint('ReLU activated.')"
    ],
    successStory: "The test layer recorded ReLU as its activation.",
  },
  "ds-dl-06": {
    title: "Activation: Sigmoid",
    description: "Create Dense(1, activation='sigmoid') for binary output. Print 'Sigmoid ready.'.",
    narrative: "For binary problems, the output has to be a probability between 0 and 1.",
    concept: "Sigmoid (Binary Output)",
    conceptExplanation: "The sigmoid function maps any real number into the range (0, 1): S(x) = 1 / (1 + e^-x). It is the standard output activation for binary classification: a single neuron gives the probability of class 1. With sigmoid on the output, compile with loss='binary_crossentropy'. Avoid sigmoid in deep hidden layers: its derivative gets close to 0 for large positive or negative inputs, which causes vanishing gradients and stalls training.",
    hints: [
          "For binary classification, use 1 neuron equipped with sigmoid: bounding outputs between 0 and 1.",
          "Pair with loss='binary_crossentropy' inside compile().",
          "output_layer = Dense(1, activation='sigmoid')\nprint('Sigmoid ready.')"
    ],
    successStory: "The test layer recorded sigmoid for the binary output.",
  },
  "ds-dl-07": {
    title: "Activation: Softmax",
    description: "Create Dense(10, activation='softmax') for 10 classes. Print 'Softmax configured.'.",
    narrative: "To classify the digits 0-9, you need 10 probabilities that add up to 1.",
    concept: "Softmax (Multiclass)",
    conceptExplanation: "Softmax extends sigmoid to several classes: it takes the raw output scores (logits) for N classes and turns them into probabilities that add up to 1. Each output neuron gives the probability of one class. Use Dense(n_classes, activation='softmax') as the last layer. Pair it with loss='categorical_crossentropy' if the targets are one-hot, or 'sparse_categorical_crossentropy' if they are integer class IDs. To get the predicted class: np.argmax(predictions, axis=1).",
    hints: [
          "Softmax outputs N values that sum to 1.0: forming a proper probability distribution across classes.",
          "Configure Dense(N_CLASSES, activation='softmax') and pair with categorical_crossentropy.",
          "output_layer = Dense(10, activation='softmax')\nprint('Softmax configured.')"
    ],
    successStory: "The test layer recorded softmax as its activation.",
  },
  "ds-dl-08": {
    title: "Input Shape",
    description: "Create Dense(64, input_shape=(784,)) and print 'Input defined.'.",
    narrative: "The first layer needs to know the shape of the input.",
    concept: "Input Shape",
    conceptExplanation: "The first layer of a network must declare input_shape, so the framework knows how many weights to create. input_shape is a tuple with the shape of one sample, without the batch dimension (which varies and is handled for you). For 28x28 grayscale images flattened into a vector: input_shape=(784,). For color images: input_shape=(224, 224, 3). For a table with 20 features: input_shape=(20,). The following layers work out their input shapes from the previous layer. Newer Keras versions prefer starting the model with keras.Input(shape=(784,)), which does the same.",
    hints: [
          "input_shape takes a TUPLE: define it exclusively on the FIRST layer (subsequent layers infer dimensions automatically).",
          "For flattened 28x28 images: (784,). Do NOT include the dynamic batch dimension.",
          "input_layer = Dense(64, input_shape=(784,))\nprint('Input defined.')"
    ],
    successStory: "The recorded input shape is (784,).",
  },
  "ds-dl-09": {
    title: "Dropout",
    description: "Create Dropout(0.5) and print 'Dropout active.'.",
    narrative: "Regularization: randomly 'switch off' neurons to avoid overfitting.",
    concept: "Dropout",
    conceptExplanation: "Dropout randomly switches off a fraction of the neurons (sets their output to zero) on each training batch. This forces the network to spread what it learns across many neurons instead of depending on a few. The rate parameter is the fraction switched off (usually 0.2 to 0.5). Dropout only acts during training (fit); in evaluate and predict every neuron is active. Keras rescales the values during training, so nothing changes at prediction time. It is one of the main tools against overfitting in deep networks.",
    hints: [
          "Dropout(rate) accepts the probability of deactivating each neuron (float between 0 and 1).",
          "A rate of 0.5 is standard: 50% of units are silenced randomly per batch DURING TRAINING (all stay active during inference).",
          "drop = Dropout(0.5)\nprint('Dropout active.')"
    ],
    successStory: "The configured dropout rate is 0.5.",
  },
  "ds-dl-10": {
    title: "Batch Normalization",
    description: "Create BatchNormalization() and print 'BatchNorm.'.",
    narrative: "Normalize the activations per batch: faster, more stable training.",
    concept: "Batch Normalization",
    conceptExplanation: "BatchNormalization normalizes the activations of each mini-batch (mean 0, variance 1) and then scales and shifts them with two learned parameters (gamma and beta). Benefits: (1) faster training, often with higher learning rates; (2) more stable gradients; (3) a mild regularizing effect. It usually goes right after a Conv2D or Dense layer, before or after the activation. It is standard in convolutional networks such as ResNet.",
    hints: [
          "BatchNormalization() takes no mandatory arguments. Insert it downstream of Dense or Conv2D layers.",
          "Standardizes layer activations (mean 0, variance 1) across batches: stabilizing internal representations.",
          "bn = BatchNormalization()\nprint('BatchNorm.')"
    ],
    successStory: "You instantiated the test normalization layer.",
  },
  "ds-dl-11": {
    title: "Flatten",
    description: "Create Flatten() to collapse a 2D tensor into 1D. Print 'Flatten ok.'.",
    narrative: "To connect a Conv2D output to a Dense layer, flatten it first.",
    concept: "Flatten",
    conceptExplanation: "Flatten turns multidimensional outputs (such as the 3D output of a Conv2D layer: height, width, channels) into a 1D vector that a Dense layer can take. For example, a (7, 7, 64) tensor becomes a vector of 3,136 values. It has no trainable weights; it only reshapes. A common alternative is GlobalAveragePooling2D, which takes the average of each channel: it leads to far fewer parameters and less overfitting, as in ResNet.",
    hints: [
          "Flatten() converts a tensor (h, w, c) into a 1D vector: commonly placed between Conv2D and Dense layers.",
          "It requires no arguments: it simply reshapes tensor dimensions.",
          "f = Flatten()\nprint('Flatten ok.')"
    ],
    successStory: "You instantiated the test Flatten layer.",
  },
  "ds-dl-12": {
    title: "Convolutional 2D",
    description: "Create Conv2D(32, kernel_size=(3,3), activation='relu') and print 'Conv2D ready.'.",
    narrative: "Convolutional layers are the basis of computer vision.",
    concept: "Convolutional Neural Networks",
    conceptExplanation: "Conv2D is the basic layer of CNNs (convolutional neural networks), for years the standard approach in computer vision. It slides small weight windows (filters, usually 3x3 or 5x5) over the image to detect local patterns: edges, textures, corners, shapes. Unlike Dense layers, which treat each pixel separately, Conv2D keeps the 2D structure and reuses the same weights across the whole image. Main parameters: filters (how many patterns to learn), kernel_size (filter size), strides (step size) and padding ('same' keeps the size, 'valid' trims the borders). Well-known architectures: ResNet, VGG, Inception, EfficientNet.",
    hints: [
          "Conv2D(filters, kernel_size, activation). filters defines how many feature maps to generate.",
          "kernel_size=(3,3) represents the classic standard filter size for image recognition.",
          "conv = Conv2D(32, kernel_size=(3,3), activation='relu')\nprint('Conv2D ready.')"
    ],
    successStory: "You practiced configuring a 2D convolution.",
  },
  "ds-dl-13": {
    title: "MaxPooling 2D",
    description: "Create MaxPooling2D(pool_size=(2,2)) and print 'Pool ok.'.",
    narrative: "Shrink the spatial dimensions and keep the strongest values.",
    concept: "Pooling",
    conceptExplanation: "Pooling shrinks the spatial size between convolution layers: less computation, and the network becomes less sensitive to small shifts in the image. MaxPooling keeps the largest value in each window; AveragePooling takes the mean (a smoother result). The usual size is pool_size=(2,2), with strides=(2,2) by default, which halves the width and height. Classic CNN pattern: Conv2D → ReLU → MaxPooling, repeated, then Flatten + Dense. Newer architectures often replace pooling with strided convolutions or GlobalAveragePooling.",
    hints: [
          "MaxPooling2D(pool_size=(2,2)) halves image dimensions by taking the MAXIMUM value across each 2x2 patch.",
          "It always goes after Conv2D, in the usual pattern Conv → ReLU → Pool.",
          "pool = MaxPooling2D(pool_size=(2,2))\nprint('Pool ok.')"
    ],
    successStory: "You practiced setting up pooling with a 2 × 2 window.",
  },
  "ds-dl-14": {
    title: "LSTM",
    description: "Create LSTM(64) to process sequential streams. Print 'LSTM active.'.",
    narrative: "For text and time series, recurrent networks remember the past.",
    concept: "Recurrent Neural Networks (LSTM)",
    conceptExplanation: "LSTM (Long Short-Term Memory) is the classic recurrent network (RNN) for sequences: text, audio, sensor readings over time. Unlike a feedforward network, it keeps an internal state from one step to the next, so it remembers earlier context. Its gates (forget, input and output) solve the vanishing gradient problem of simple RNNs. Variants: GRU (simpler, fewer gates) and Bidirectional (reads the sequence in both directions). In NLP today, Transformers (BERT, GPT) have largely replaced LSTMs, because they process the whole sequence in parallel and handle long-range context better.",
    hints: [
          "LSTM(units) creates a recurrent layer. Essential for sequential data (text, time-series).",
          "Maintains an internal 'state' across sequence steps: bridging short-term and long-term memory.",
          "lstm = LSTM(64)\nprint('LSTM active.')"
    ],
    successStory: "You instantiated the test LSTM layer.",
  },
  "ds-dl-15": {
    title: "Embedding (NLP)",
    description: "Create Embedding(input_dim=10000, output_dim=128) and print 'Embedding created.'.",
    narrative: "Text becomes dense vectors before it reaches any network.",
    concept: "Embeddings",
    conceptExplanation: "An Embedding layer is the entry point for text and other categorical sequences. It maps each integer token ID in a vocabulary to a dense vector that is learned during training. Advantages over one-hot vectors: (1) far fewer values (a 50,000-word vocabulary maps to 128 dimensions instead of 50,000-wide vectors); (2) similar meanings end up close together (king - queen ≈ man - woman). The weights are learned with the rest of the network or loaded from pretrained vectors (Word2Vec, GloVe). Text models usually start with an Embedding layer before the attention or recurrent layers.",
    hints: [
          "Embedding(vocab_size, dim) maps integer word indices into dense continuous vector embeddings.",
          "First layer in NLP models: inputs are token index integers, outputs are dense continuous vectors.",
          "emb = Embedding(input_dim=10000, output_dim=128)\nprint('Embedding created.')"
    ],
    successStory: "You practiced setting the embedding dimensions.",
  },
  "ds-dl-16": {
    title: "Predict",
    description: "Use model.predict(X), save to pred, and print the first predicted value.",
    narrative: "Apply the trained model to new data.",
    concept: "Inference in Keras",
    conceptExplanation: "model.predict(X) runs the trained network on new data and returns a NumPy array of predictions. X must have the full input shape (batch_size, features...). For binary classification with sigmoid, you get probabilities; for multiclass with softmax, one probability vector per sample. To get the predicted class: np.argmax(predictions, axis=1). For a single sample, keep the batch dimension: model.predict(X[0:1]). When serving many requests, predict_on_batch or exporting the model to a lighter format (such as ONNX) can reduce latency.",
    hints: [
          "predict returns a 2D array structure in this simulator environment.",
          "Access row zero, column zero using pred[0][0].",
          "pred = model.predict(X)\nprint(pred[0][0])"
    ],
    successStory: "You read the sample value 0.8 from predict’s return value.",
  },
  "ds-dl-17": {
    title: "Evaluate",
    description: "Use model.evaluate(X_test, y_test), save to metric_values, and print the accuracy.",
    narrative: "Calculate the loss and the metrics on the test set.",
    concept: "Evaluate",
    conceptExplanation: "model.evaluate(X, y) calculates the loss and every metric set in compile() on the data you pass, similar to scikit-learn's .score(). It returns a list: [loss, metric1, metric2, ...]; model.metrics_names tells you which is which. Always evaluate on a separate test set, never on the training data. predict returns one prediction per sample; evaluate returns summary numbers. It is useful for comparing model versions before a release.",
    hints: [
          "evaluate typically returns [loss, metrics...].",
          "In this setup, accuracy is located at index 1.",
          "metric_values = model.evaluate(X_test, y_test)\nprint(metric_values[1])"
    ],
    successStory: "You read the sample accuracy, 0.95, from the second position.",
  },
  "ds-dl-18": {
    title: "Summary",
    description: "Call model.summary() and print 'Summary generated.'.",
    narrative: "Review the architecture and the parameter count before training.",
    concept: "Model Summary",
    conceptExplanation: "model.summary() prints a table of the network: the name of each layer, its output shape and its number of parameters (weights + biases), plus the total of trainable parameters. Run it right after building the model to check the shapes before spending hours on a training run that won't work. Keep an eye on the total: too many parameters slow training and make overfitting more likely; too few limit what the model can learn. For very large models, consider lighter architectures (MobileNet, EfficientNet) or transfer learning.",
    hints: [
          "model.summary() prints a breakdown table detailing layer topologies, shapes, and weights.",
          "Invoke it right after defining the model to verify layer shapes align properly.",
          "model.summary()"
    ],
    successStory: "You called summary on the test model.",
  },
  "ds-dl-19": {
    title: "Early Stopping",
    description: "Create EarlyStopping(patience=5) and print 'Callback configured.'.",
    narrative: "Stop training automatically when the model stops improving.",
    concept: "Callbacks (Early Stopping)",
    conceptExplanation: "EarlyStopping watches a validation metric during training: if it doesn't improve for N epochs in a row (patience), training stops by itself. This prevents overfitting and saves time. Main arguments: monitor='val_loss' (the metric to watch), patience=N (how many epochs to wait), restore_best_weights=True (goes back to the weights from the best epoch). Pass it to fit: model.fit(..., callbacks=[es]). It is standard practice in deep learning. Other useful callbacks: ModelCheckpoint, ReduceLROnPlateau and TensorBoard.",
    hints: [
          "EarlyStopping monitors a validation metric (val_loss by default).",
          "patience=5 allows 5 epochs without improvement before triggering early termination.",
          "es = EarlyStopping(patience=5)\nprint('Callback configured.')"
    ],
    successStory: "You practiced configuring EarlyStopping with patience=5.",
  },
  "ds-dl-20": {
    title: "Model Checkpoint",
    description: "Create ModelCheckpoint('best.h5', save_best_only=True) and print 'Checkpoint armed.'.",
    narrative: "Save the best model automatically during training.",
    concept: "Model Checkpoint",
    conceptExplanation: "ModelCheckpoint saves the model to disk during training. With save_best_only=True, the file is only overwritten when the monitored metric beats every previous epoch, so you keep the best version instead of the last one, which may already be overfitting. Main arguments: filepath (for example 'best.keras'; older code uses .h5, and the name can include values such as {epoch:02d}), monitor (the metric) and mode ('min' for loss, 'max' for accuracy). Use it with EarlyStopping to keep the best weights however training ends.",
    hints: [
          "ModelCheckpoint(filepath, save_best_only=True) saves checkpoints during training, retaining only the top-performing version.",
          "Monitors val_loss by default: pass monitor='val_accuracy' to track classification accuracy.",
          "mc = ModelCheckpoint('best.h5', save_best_only=True)\nprint('Checkpoint armed.')"
    ],
    successStory: "You configured the checkpoint call to save the best version.",
  },
  "ds-dl-21": {
    title: "Learning Rate",
    description: "Configure Adam(learning_rate=0.001) and print 'LR configured.'.",
    narrative: "The learning rate is the most important hyperparameter of a neural network.",
    concept: "Learning Rate",
    conceptExplanation: "The learning rate (LR) is the size of each step the weights take against the gradient of the loss. Too high: the updates overshoot and training becomes unstable or diverges. Too low: training is very slow and can get stuck in a poor solution. Instead of passing the string 'adam' to compile(), create Adam(learning_rate=0.001) to choose the value yourself. Common starting points: 1e-3 (Adam's default), 1e-4 or 1e-2. Many setups also lower the LR during training with a schedule (ReduceLROnPlateau or cosine decay, for example).",
    hints: [
          "Instead of passing the 'adam' string to compile, instantiate Adam(learning_rate=X) for explicit step-size control.",
          "Typical values: 0.001 (standard Adam default), 0.01, 0.0001. Too high causes divergence; too low stalls training.",
          "opt = Adam(learning_rate=0.001)\nprint('LR configured.')"
    ],
    successStory: "You passed 0.001 as the learning rate to the test optimizer.",
  },
  "ds-dl-22": {
    title: "Save Model",
    description: "Call model.save('network.h5') and print 'Model saved.'.",
    narrative: "Save the trained model to disk for later use.",
    concept: "Model Persistence",
    conceptExplanation: "model.save('model.keras') saves the whole model in a single file: the architecture, the trained weights, the compile settings (loss, optimizer) and the optimizer state, so you can resume training later. In current Keras, the .keras format is the standard; .h5 (HDF5) is the older format you will still see in existing code, as in this exercise. A saved model can be loaded on a server or another device without the code that defined it.",
    hints: [
          "model.save('model.h5') bundles network topology, weights, and optimizer parameters into a single archive.",
          "Modern standard format: 'model.keras' (SavedModel) replacing legacy .h5.",
          "model.save('network.h5')"
    ],
    successStory: "You called save with the path network.h5 in the simulation.",
  },
  "ds-dl-23": {
    title: "Load Model",
    description: "Use load_model('network.h5') and print 'Model loaded.'.",
    narrative: "Load the trained model to make predictions in production.",
    concept: "Load Model",
    conceptExplanation: "load_model(filepath) rebuilds a saved model from disk: it recreates the architecture and restores the trained weights and the optimizer state, so the model is ready for .predict() or more training without the original code. If the model uses custom layers, functions or losses, pass them with custom_objects={'CustomLayer': CustomLayer} when loading. This is how a model gets into production, for example behind an API built with FastAPI or Flask.",
    hints: [
          "load_model(filepath) restores the entire model structure from disk.",
          "Once loaded, the model is instantly primed for .predict() without reconstructing layer definitions.",
          "model = load_model('network.h5')"
    ],
    successStory: "You called load_model with the path network.h5 in the simulation.",
  },
  "ds-dl-24": {
    title: "PyTorch Tensor",
    description: "Import torch. Create t = torch.tensor([1, 2, 3]) and print it.",
    narrative: "PyTorch is the preferred alternative in research.",
    concept: "PyTorch Tensors",
    conceptExplanation: "PyTorch is the standard framework in research and is widely used in industry for deep learning, LLMs and computer vision. Its core data structure is the tensor: an n-dimensional array very similar to NumPy's ndarray, but able to run on a GPU and to track gradients. Ways to create them: torch.tensor([1, 2, 3]), torch.zeros((3, 3)), torch.randn((10, 5)). Converting to and from NumPy is easy: torch.from_numpy(arr) and t.numpy() share the same memory, without copying the data.",
    hints: [
          "Import without an alias: simply write 'import torch'.",
          "torch.tensor(list) parallels NumPy's np.array(), backed by hardware acceleration features.",
          "t = torch.tensor([1, 2, 3])\nprint(t)"
    ],
    successStory: "The exercise displayed the sample tensor representation.",
  },
  "ds-dl-25": {
    title: "nn.Linear",
    description: "Create linear = nn.Linear(in_features=10, out_features=5) and print 'Linear ready.'.",
    narrative: "PyTorch's equivalent of the Keras Dense layer.",
    concept: "PyTorch Layers (nn.Linear)",
    conceptExplanation: "nn.Linear(in_features, out_features) is PyTorch's fully connected layer, the equivalent of Keras' Dense. It computes y = xA^T + b. One difference: Keras works out the input size from the previous layer, while PyTorch asks for both in_features (input size) and out_features (output size). With an input x of shape (batch, 10), Linear(10, 5) returns a tensor of shape (batch, 5). Its trainable parameters are linear.weight and linear.bias.",
    hints: [
          "nn.Linear(in, out) is PyTorch's direct equivalent to Keras Dense.",
          "Unlike Keras (which infers inputs dynamically), PyTorch explicitly requires in_features and out_features.",
          "linear = nn.Linear(in_features=10, out_features=5)\nprint('Linear ready.')"
    ],
    successStory: "You practiced configuring a linear layer from 10 to 5.",
  },
  "ds-dl-26": {
    title: "nn.Module",
    description: "Create a class MyNetwork(nn.Module). Print 'Module created.'.",
    narrative: "The idiomatic way to build networks in PyTorch.",
    concept: "nn.Module",
    conceptExplanation: "In PyTorch, you build a network as a Python class that inherits from nn.Module. The usual pattern: (1) call super().__init__() in the constructor; (2) create the layers (nn.Linear, nn.Conv2d, nn.Dropout) as attributes of self inside __init__; (3) write def forward(self, x):, which describes how the input passes through the layers to produce the output. Inheriting from nn.Module registers the layers, tracks their parameters (model.parameters()) and lets you move the model to a device (model.to('cuda')).",
    hints: [
          "In PyTorch, custom architectures are classes that INHERIT from nn.Module.",
          "Define layers inside __init__ and data flow in forward(self, x). Here, just define the class skeleton.",
          "class MyNetwork(nn.Module): pass\nprint('Module created.')"
    ],
    successStory: "You declared a subclass of the test module.",
  },
  "ds-dl-27": {
    title: "Autograd",
    description: "Create t = torch.tensor(2.0, requires_grad=True) and print 'Gradient enabled.'.",
    narrative: "requires_grad turns on automatic differentiation.",
    concept: "Autograd (Automatic Differentiation)",
    conceptExplanation: "Autograd is what lets networks learn in PyTorch: it records every operation on tensors created with requires_grad=True, building a computation graph as the code runs. When you call loss.backward(), PyTorch goes through that graph backward, from the loss to the inputs (backpropagation), and computes the gradient for every tensor with requires_grad=True. The gradients are stored in tensor.grad, where the optimizer reads them to update the weights. The parameters of an nn.Module already have requires_grad=True by default.",
    hints: [
          "Pass requires_grad=True when creating the tensor: PyTorch will track all downstream operations.",
          "Subsequently calling .backward() computes gradients with respect to this tensor.",
          "t = torch.tensor(2.0, requires_grad=True)\nprint('Gradient enabled.')"
    ],
    successStory: "You passed requires_grad=True to the test function.",
  },
  "ds-dl-28": {
    title: "Adam Optimizer",
    description: "Create optim.Adam(parameters, lr=0.001) and print 'Optim Adam created.'.",
    narrative: "The optimizer is what actually updates the weights at each step.",
    concept: "PyTorch Optimizers",
    conceptExplanation: "torch.optim contains PyTorch's optimizers: Adam, SGD, RMSprop, AdamW. An optimizer needs the model's parameters (model.parameters()) and a learning rate (lr). In PyTorch you write the training step yourself, which makes it more explicit than Keras' fit: (1) optimizer.zero_grad(): clears the gradients from the previous step; (2) forward pass: outputs = model(inputs); (3) loss = criterion(outputs, targets); (4) loss.backward(): computes the gradients with autograd; (5) optimizer.step(): updates the weights using those gradients.",
    hints: [
          "optim.Adam takes model parameters (model.parameters()) and the target learning rate.",
          "Standard training loop: optimizer.zero_grad(), then loss.backward(), followed by optimizer.step().",
          "opt = optim.Adam(parameters, lr=0.001)\nprint('Optim Adam created.')"
    ],
    successStory: "You practiced calling the Adam constructor.",
  },
  "ds-dl-29": {
    title: "GPU with .cuda()",
    description: "Create t = Tensor(), move it to GPU with t.cuda(), and print the device of the returned tensor.",
    narrative: "To train modern networks in a reasonable time, you need a GPU.",
    concept: "GPU Acceleration in PyTorch",
    conceptExplanation: "GPUs are what make modern deep learning practical: training that would take days on a CPU can take hours on a GPU. The usual PyTorch pattern: device = 'cuda' if torch.cuda.is_available() else 'cpu'. Move tensors and models with tensor.to(device) or .cuda(). Rule: everything involved in an operation (inputs, targets, model weights) must be on the same device, or PyTorch raises a device mismatch error. Tips: create tensors directly on the device (torch.tensor([1, 2], device='cuda')); use pin_memory=True in the DataLoader for faster transfers to the GPU. For several GPUs: DistributedDataParallel.",
    hints: [
          "cuda() moves the tensor to GPU memory and returns the allocated tensor reference.",
          "Store the return value of t.cuda() before printing its device attribute.",
          "t = Tensor()\nt_gpu = t.cuda()\nprint(t_gpu.device)"
    ],
    successStory: "The test object now carries the cuda device label.",
  },
  "ds-dl-30": {
    title: "Transfer Learning",
    description: "Load base = ResNet50(weights='imagenet') and print the weights used.",
    narrative: "Start from weights pretrained on millions of images instead of training from scratch.",
    concept: "Transfer Learning",
    conceptExplanation: "Transfer learning is how most real deep learning projects start: instead of training a network from random weights (which needs millions of labeled examples and a lot of GPU time), you load weights pretrained on huge datasets (ImageNet for images, BERT or GPT-style models for text) and adapt them to your task with much less data. Two approaches: (1) feature extraction: freeze the pretrained layers and train only a new output layer; (2) fine-tuning: also unfreeze the top pretrained layers and train them with a small learning rate. In Keras: tf.keras.applications.ResNet50(weights='imagenet'). In PyTorch: torchvision.models.",
    hints: [
          "Transfer learning begins by importing pretrained architectural weights.",
          "Pass weights='imagenet' when instantiating ResNet50.",
          "base = ResNet50(weights='imagenet')\nprint(base.weights)"
    ],
    successStory: "You passed imagenet as the weight option to the test model.",
  },
};
