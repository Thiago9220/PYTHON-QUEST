import type { LocalizedChallengeFields } from "./worlds_en";

export const CHALLENGES_EN_DS2A: Record<string, LocalizedChallengeFields> = {
  "ds-stat-01": {
    introStory: "AURORA is never certain, she calculates probabilities. The trouble starts when 'likely' becomes 'guilty'. Learn statistics and you'll be able to prove when she's wrong.",
    "title": "Mean, Median & Mode",
    "description": "Given data=[2,4,4,4,5,5,7,9], compute and print the mean and median using statistics.",
    "narrative": "The three measures of central tendency are your first line of telemetry inspection.",
    "concept": "Central Tendency",
    "conceptExplanation": "The mean divides the sum by the count. The median uses the central position and is less sensitive to an isolated extreme.\n\n```python\nfrom statistics import mean, median\nreadings = [9, 10, 11, 50]\nprint(mean(readings), median(readings))\n```\n\n```text\n20 10.5\n```",
    "hints": [
      "statistics.mean(data) computes the mean; statistics.median(data) computes the median.",
      "Print each one on separate lines with two print() calls.",
      "print(statistics.mean(data))\nprint(statistics.median(data))"
    ],
    "successStory": "Mean and median calculated. When the two drift apart, some value is pulling the result."
  },
  "ds-stat-02": {
    "title": "Variance & Standard Deviation",
    "description": "Compute statistics.variance(data) and statistics.stdev(data), printing each one.",
    "narrative": "Dispersion metrics reveal how widely the signals scatter around the center.",
    "concept": "Dispersion (Variance & Standard Deviation)",
    "conceptExplanation": "Variance measures squared deviations from the mean. Its square root, the standard deviation, returns to the original unit.\n\n```python\nfrom statistics import pvariance, pstdev\nreadings = [10, 14]\nprint(pvariance(readings), pstdev(readings))\n```\n\n```text\n4 2.0\n```",
    "hints": [
      "statistics.variance(data) computes sample variance; stdev is the square root of variance.",
      "Print them on separate lines.",
      "print(statistics.variance(data))\nprint(statistics.stdev(data))"
    ],
    "successStory": "Variance and deviation say how spread out the data is. A mean without them tells only half the story."
  },
  "ds-stat-03": {
    "title": "Normal Distribution",
    "description": "Use stats.norm.pdf(0, loc=0, scale=1) to compute the probability density at 0 for the standard normal distribution. Print it.",
    "narrative": "The bell curve governs half of classical statistics.",
    "concept": "Normal Distribution",
    "conceptExplanation": "A normal distribution is symmetric around its mean. Increasing the standard deviation spreads it out.\n\n```python\nfrom statistics import NormalDist\nmodel = NormalDist(mu=12, sigma=2)\nprint(model.cdf(12))\n```\n\n```text\n0.5\n```",
    "hints": [
      "stats.norm is the normal distribution. PDF (probability density function) is evaluated at a point.",
      "loc is the mean (μ), scale is the standard deviation (σ). Standard normal: loc=0, scale=1.",
      "print(stats.norm.pdf(0, loc=0, scale=1))"
    ],
    "successStory": "The height of the normal curve at zero. That's the center of the bell."
  },
  "ds-stat-04": {
    "title": "Z-Score",
    "description": "Given value=85, average=70, deviation=10, compute z = (value - average) / deviation and print it.",
    "narrative": "Z-score normalizes any telemetry reading into units of standard deviation.",
    "concept": "Z-Score (Standardization)",
    "conceptExplanation": "A z-score expresses distance from the mean in standard deviations. A zero standard deviation makes it undefined.\n\n```python\nreading, mean, deviation = 16, 12, 2\nprint((reading - mean) / deviation)\n```\n\n```text\n2.0\n```",
    "hints": [
      "Z-score = (value - average) / deviation. It measures how many standard deviations away from the mean a value sits.",
      "Positive Z = above average; negative = below. |Z| > 3 typically flags an outlier.",
      "z = (value - average) / deviation\nprint(z)"
    ],
    "successStory": "z = 1.5. That value is one and a half deviations above the mean."
  },
  "ds-stat-05": {
    "title": "CDF (Cumulative Probability)",
    "description": "Use stats.norm.cdf(1.96) to compute P(Z ≤ 1.96) in the standard normal distribution. Print it.",
    "narrative": "CDF answers one key question: what is the probability of being LESS THAN OR EQUAL TO X?",
    "concept": "PDF vs CDF",
    "conceptExplanation": "The PDF gives the density at a point. The CDF gives the probability at or below a threshold.\n\n```python\nfrom statistics import NormalDist\nmodel = NormalDist()\nprint(round(model.pdf(0), 3), model.cdf(0))\n```\n\n```text\n0.399 0.5\n```",
    "hints": [
      "CDF (Cumulative Distribution Function) returns P(X ≤ value): accumulated probability up to that threshold.",
      "1.96 is the classic critical z-value: cdf returns ~0.975 (95% two-tailed confidence).",
      "print(stats.norm.cdf(1.96))"
    ],
    "successStory": "About 97.5% of values fall below 1.96. That number will come back when we talk about confidence."
  },
  "ds-stat-06": {
    "title": "Binomial Distribution",
    "description": "Compute stats.binom.pmf(k=3, n=10, p=0.5): the probability of exactly 3 successes in 10 trials with p=0.5. Print it.",
    "narrative": "Binary outcomes: pass or fail, repeated N times.",
    "concept": "Binomial Distribution",
    "conceptExplanation": "The binomial distribution counts successes in a fixed number of independent trials with the same success probability.\n\n```python-external\nfrom scipy.stats import binom\nprint(round(binom.pmf(2, n=3, p=0.5), 3))\n```\n\n```text\n0.375\n```",
    "hints": [
      "Binomial counts successes across N independent trials with fixed probability p.",
      "PMF (Probability Mass Function) for discrete variables is the counterpart to PDF for continuous ones.",
      "print(stats.binom.pmf(k=3, n=10, p=0.5))"
    ],
    "successStory": "The chance of exactly 3 successes in 10 tries, at 50% each. Calculations like this decide if a pattern is real or luck."
  },
  "ds-stat-07": {
    "title": "Poisson Distribution",
    "description": "Compute stats.poisson.pmf(k=5, mu=3): the probability of 5 events when the average rate is 3. Print it.",
    "narrative": "Model rare events arriving across fixed intervals of time or space.",
    "concept": "Poisson Distribution",
    "conceptExplanation": "Poisson models counts in an interval with a constant average rate and independent events. Its PMF gives the probability of an exact count.\n\n```python-external\nfrom scipy.stats import poisson\nprint(round(poisson.pmf(0, mu=2), 3))\n```\n\n```text\n0.135\n```",
    "hints": [
      "Poisson models event counts when you only know the average rate (mu): no fixed N trials needed.",
      "Examples: calls/hour, server requests/minute, errors/day.",
      "print(stats.poisson.pmf(k=5, mu=3))"
    ],
    "successStory": "If the average is 3 per interval, that's the chance of seeing 5. Poisson is for counting rare events."
  },
  "ds-stat-08": {
    "title": "Quartiles & Percentiles",
    "description": "Use np.percentile(data, 75) to compute the third quartile (Q3). Print it.",
    "narrative": "Quartiles slice sorted telemetry into four equal quadrants.",
    "concept": "Quartiles, Percentiles & IQR",
    "conceptExplanation": "Q1 and Q3 are the 25th and 75th percentiles. Their difference measures the spread of the middle 50% of the data.\n\n```python\nimport numpy as np\nq1, q3 = np.percentile([2, 4, 6, 8, 10], [25, 75])\nprint(q3 - q1)\n```\n\n```text\n4.0\n```",
    "hints": [
      "np.percentile(data, 75) returns the cutoff below which 75% of the values fall.",
      "Q1=25, Q2=50 (median), Q3=75. IQR (interquartile range) = Q3 - Q1.",
      "print(np.percentile(data, 75))"
    ],
    "successStory": "The third quartile: 75% of the data falls below it."
  },
  "ds-stat-09": {
    "title": "Pearson Correlation",
    "description": "Use stats.pearsonr(x, y) and print the correlation coefficient (first return value).",
    "narrative": "Measure the strength and direction of a LINEAR relationship between two signals.",
    "concept": "Pearson Correlation",
    "conceptExplanation": "Pearson measures linear association on a scale from -1 to 1. A value near zero still allows a nonlinear relationship.\n\n```python-external\nfrom scipy.stats import pearsonr\nprint(round(pearsonr([1, 2, 3], [9, 6, 3]).statistic, 2))\n```\n\n```text\n-1.0\n```",
    "hints": [
      "stats.pearsonr returns a TUPLE (coefficient, p_value). Index with [0] or unpack it.",
      "Values range from -1 to 1: 1 = perfect positive linear correlation, -1 = perfect negative, 0 = no linear relation.",
      "r, p = stats.pearsonr(x, y)\nprint(r)"
    ],
    "successStory": "Pearson's coefficient shows whether the two variables rise together in a straight line, and how strongly."
  },
  "ds-stat-10": {
    "title": "Spearman Correlation",
    "description": "Use stats.spearmanr(x, y) and print the correlation coefficient.",
    "narrative": "Capture monotonic trends even when the curve isn't a straight line.",
    "concept": "Spearman Correlation",
    "conceptExplanation": "Spearman measures whether values tend to rise or fall together using their ranks. The relationship can be curved.\n\n```python-external\nfrom scipy.stats import spearmanr\nprint(round(spearmanr([1, 2, 3, 4], [1, 4, 9, 16]).statistic, 2))\n```\n\n```text\n1.0\n```",
    "hints": [
      "spearmanr operates on RANKS (sorted positions) rather than raw numbers.",
      "Detects monotonic relationships (as one grows, the other consistently moves in one direction, even non-linearly).",
      "r, p = stats.spearmanr(x, y)\nprint(r)"
    ],
    "successStory": "Spearman catches relationships that rise together even without forming a straight line."
  },
  "ds-stat-11": {
    "title": "Hypothesis Testing (Concept)",
    "description": "Given p_value=0.03 and alpha=0.05, print 'Reject H0' if p_value < alpha, otherwise 'Fail to reject H0'.",
    "narrative": "The decision core of classical statistical inference.",
    "concept": "Hypothesis Testing (H0, H1, α)",
    "conceptExplanation": "Set the null, alternative, and alpha threshold before inspecting the results. Compare the p-value with that threshold.\n\n```python\nalpha = 0.05\np_value = 0.03\nprint(p_value <= alpha)\n```\n\n```text\nTrue\n```",
    "hints": [
      "H0 (null hypothesis) is the baseline assumption. Reject it only on strong evidence: p_value < alpha.",
      "alpha=0.05 (standard) means accepting a 5% false-positive risk of rejecting a true H0.",
      "if p_value < alpha:\n    print('Reject H0')\nelse:\n    print('Fail to reject H0')"
    ],
    "successStory": "p of 0.03, below 0.05: we reject H0. But there's still a chance we're wrong."
  },
  "ds-stat-12": {
    "title": "One-Sample T-Test",
    "description": "Use stats.ttest_1samp(data, popmean=50) and print the p-value (second return value).",
    "narrative": "Benchmark your sample mean against a known system baseline.",
    "concept": "One-Sample T-Test",
    "conceptExplanation": "A one-sample t-test compares the observed mean with a reference value. The statistic grows when the difference is large relative to the standard error.\n\n```python-external\nfrom scipy.stats import ttest_1samp\nresult = ttest_1samp([11, 12, 13, 14, 15], popmean=10)\nprint(round(result.statistic, 2))\n```\n\n```text\n4.24\n```",
    "hints": [
      "ttest_1samp tests if the sample mean differs from a target popmean.",
      "It returns (t_statistic, p_value). Print only the p_value.",
      "t, p = stats.ttest_1samp(data, popmean=50)\nprint(p)"
    ],
    "successStory": "The p-value says whether the sample mean differs from 50 or the gap could be chance."
  },
  "ds-stat-13": {
    "title": "Two-Sample T-Test",
    "description": "Use stats.ttest_ind(group_a, group_b) and print the p-value.",
    "narrative": "Compare means across two independent cohorts: the classic A/B test.",
    "concept": "Independent Two-Sample T-Test",
    "conceptExplanation": "Use an independent t-test for unpaired groups. Welch's version allows their variances to differ.\n\n```python-external\nfrom scipy.stats import ttest_ind\nresult = ttest_ind([9, 10, 12, 11], [6, 8, 7, 7], equal_var=False)\nprint(result.pvalue < 0.05)\n```\n\n```text\nTrue\n```",
    "hints": [
      "ttest_ind tests whether TWO independent groups have significantly different means.",
      "It's the standard test for A/B experiments: control group vs. treatment group.",
      "t, p = stats.ttest_ind(group_a, group_b)\nprint(p)"
    ],
    "successStory": "The p-value compares the two groups. Now we can say whether the difference between them holds up to a test."
  },
  "ds-stat-14": {
    "title": "Paired T-Test",
    "description": "Use stats.ttest_rel(before, after) to compare paired measurements. Print the p-value.",
    "narrative": "Same subject measured before and after a patch: pairing boosts statistical power.",
    "concept": "Paired T-Test",
    "conceptExplanation": "A paired t-test works on differences between two measurements from the same unit. Keep matching observations aligned.\n\n```python-external\nfrom scipy.stats import ttest_rel\nbefore = [11, 9, 12, 14]\nafter = [13, 10, 16, 17]\nprint(round(ttest_rel(after, before).statistic, 2))\n```\n\n```text\n3.87\n```",
    "hints": [
      "ttest_rel is for REPEATED / PAIRED measures: the same entity measured in two states.",
      "More powerful than ttest_ind because it removes baseline individual variance.",
      "t, p = stats.ttest_rel(before, after)\nprint(p)"
    ],
    "successStory": "Same people, before and after. The paired test says whether the change was real."
  },
  "ds-stat-15": {
    "title": "ANOVA",
    "description": "Use stats.f_oneway(g1, g2, g3) to test whether three groups have different means. Print the p-value.",
    "narrative": "Compare three or more groups simultaneously without inflating Type I errors.",
    "concept": "ANOVA (Analysis of Variance)",
    "conceptExplanation": "One-way ANOVA tests whether all group means are equal. A significant result calls for follow-up to find which groups differ.\n\n```python-external\nfrom scipy.stats import f_oneway\nresult = f_oneway([4, 5, 6], [5, 6, 7], [9, 10, 11])\nprint(round(result.statistic, 2))\n```\n\n```text\n21.0\n```",
    "hints": [
      "f_oneway (one-way ANOVA) checks whether at least ONE group mean differs from the others.",
      "Use ANOVA instead of stacked t-tests to keep family-wise Type I error under control.",
      "f, p = stats.f_oneway(g1, g2, g3)\nprint(p)"
    ],
    "successStory": "Three groups in a single test. The p-value says whether at least one has a different mean."
  },
  "ds-stat-16": {
    "title": "Chi-Square Test",
    "description": "Use stats.chi2_contingency(table) and print the p-value (second return value).",
    "narrative": "Test whether two categorical variables are statistically independent.",
    "concept": "Chi-Square (Independence)",
    "conceptExplanation": "The chi-square test of independence compares observed and expected counts in a table. Use category counts.\n\n```python-external\nfrom scipy.stats import chi2_contingency\nresult = chi2_contingency([[14, 6], [6, 14]], correction=False)\nprint(round(result.statistic, 2))\n```\n\n```text\n6.4\n```",
    "hints": [
      "chi2_contingency takes a frequency matrix and tests INDEPENDENCE between two categorical variables.",
      "Returns (chi2, p_value, dof, expected). Print the second element.",
      "chi2, p, dof, expected = stats.chi2_contingency(table)\nprint(p)"
    ],
    "successStory": "The test says whether the two categories go together or are independent."
  },
  "ds-stat-17": {
    "title": "Normality Test",
    "description": "Use stats.shapiro(data) to test for normality. Print the p-value.",
    "narrative": "Before running parametric protocols, verify whether your distribution is Gaussian.",
    "concept": "Normality Tests",
    "conceptExplanation": "Shapiro–Wilk tests a normal-distribution hypothesis. A high p-value means the test did not find enough evidence to reject it.\n\n```python-external\nfrom scipy.stats import shapiro\nresult = shapiro([8, 9, 10, 11, 12, 14])\nprint(round(result.statistic, 3))\n```",
    "hints": [
      "shapiro tests H0: data comes from a normal distribution. p > 0.05 does not reject normality.",
      "On huge samples, tiny quirks trigger low p-values: always inspect visually with a Q-Q plot too.",
      "w, p = stats.shapiro(data)\nprint(p)"
    ],
    "successStory": "The Shapiro test says whether the data looks normal. That decides which test to use next."
  },
  "ds-stat-18": {
    "title": "Mann-Whitney U",
    "description": "Use stats.mannwhitneyu(a, b): the non-parametric alternative to the t-test. Print the p-value.",
    "narrative": "When Gaussian assumptions collapse, rank-based inference holds the line.",
    "concept": "Non-Parametric Tests",
    "conceptExplanation": "Mann–Whitney uses ranks to compare independent samples. Interpreting it as a median difference requires additional assumptions.\n\n```python-external\nfrom scipy.stats import mannwhitneyu\nprint(mannwhitneyu([4, 5, 6], [8, 9, 10], alternative=\"two-sided\").statistic)\n```\n\n```text\n0.0\n```",
    "hints": [
      "mannwhitneyu is the non-parametric counterpart to ttest_ind: it compares ranks instead of means.",
      "Use it when distributions are skewed or data is ordinal (Likert scales, rankings).",
      "u, p = stats.mannwhitneyu(a, b)\nprint(p)"
    ],
    "successStory": "Mann-Whitney compares the groups by the ranks of their values, with no normal curve required."
  },
  "ds-stat-19": {
    "title": "Confidence Interval",
    "description": "Given average=50 and sem=2, compute the 95% CI: average ± 1.96 * sem. Print the lower and upper bounds.",
    "narrative": "Report uncertainty alongside every point estimate.",
    "concept": "Confidence Intervals",
    "conceptExplanation": "A confidence interval uses a procedure with known long-run coverage under the model's assumptions.\n\n```python-external\nfrom scipy import stats\nvalues = [9, 10, 11, 12, 13]\nlow, high = stats.t.interval(0.95, df=4, loc=11, scale=stats.sem(values))\nprint(round(low, 2), round(high, 2))\n```\n\n```text\n9.04 12.96\n```",
    "hints": [
      "95% CI = average ± Z * sem, with Z=1.96 for 95% confidence.",
      "Print the lower bound (average - 1.96*sem) and upper bound (average + 1.96*sem).",
      "print(average - 1.96 * sem)\nprint(average + 1.96 * sem)"
    ],
    "successStory": "From 46.08 to 53.92. Now the report shows the estimate with its margin of uncertainty."
  },
  "ds-stat-20": {
    "title": "Standard Error of the Mean",
    "description": "Compute sem = deviation / sqrt(n) with deviation=10 and n=25. Print it.",
    "narrative": "Precision of your estimated mean scales with the square root of sample size.",
    "concept": "Standard Error of the Mean (SEM)",
    "conceptExplanation": "The standard error estimates how much the sample mean varies across new samples. For independent observations, divide the sample standard deviation by the square root of n.\n\n```python-external\nfrom scipy.stats import sem\nprint(round(sem([8, 10, 12, 14]), 3))\n```\n\n```text\n1.291\n```",
    "hints": [
      "SEM (Standard Error of the Mean) = σ / √n. Larger N shrinks SEM.",
      "Use math.sqrt(n) for the square root.",
      "sem = deviation / math.sqrt(n)\nprint(sem)"
    ],
    "successStory": "Standard error of 2. With more samples, that number drops and the mean gets more precise."
  },
  "ds-stat-21": {
    "title": "Central Limit Theorem",
    "description": "Simulate sample means of size 5 over samples = [[1,2,3,4,5], [2,4,6,8,10], [10,10,10,10,10]]. Build the list averages and print round(overall_average, 1).",
    "narrative": "The single most foundational theorem in classical statistics.",
    "concept": "Central Limit Theorem",
    "conceptExplanation": "The central limit theorem concerns the distribution of sample means. With independent observations and finite variance, it approaches normality as sample size grows.\n\n```python\nimport numpy as np\nrng = np.random.default_rng(7)\nsamples = rng.exponential(size=(1000, 40))\nmeans = samples.mean(axis=1)\nprint(round(means.mean(), 1))\n```\n\n```text\n1.0\n```",
    "hints": [
      "Each sample mean can be calculated via sum(sample) / len(sample).",
      "Store those sample means in a list named averages.",
      "averages = [sum(a) / len(a) for a in samples]\noverall_average = sum(averages) / len(averages)\nprint(round(overall_average, 1))"
    ],
    "successStory": "The sample means gather around a center. That's what the central limit theorem promises."
  },
  "ds-stat-22": {
    "title": "Sample Size",
    "description": "Compute required per-group n using the rule-of-thumb approximation n = ceil(16 / effect**2) for effect=0.5. Print n.",
    "narrative": "How many observations do you need before launching an experiment?",
    "concept": "Power Analysis & Sample Size",
    "conceptExplanation": "Statistical power is the chance of detecting a specified effect when it exists. Sample sizing also needs an alpha level and a test design.\n\n```python-external\nfrom math import ceil\nfrom statsmodels.stats.power import TTestIndPower\nper_group = TTestIndPower().solve_power(effect_size=0.5, alpha=0.05, power=0.8)\nprint(ceil(per_group))\n```\n\n```text\n64\n```",
    "hints": [
      "Use math.ceil to round up to the nearest integer.",
      "Exponentiation in Python uses **2.",
      "n = math.ceil(16 / effect**2)\nprint(n)"
    ],
    "successStory": "That's 64 per group. With fewer, a real difference could go unnoticed."
  },
  "ds-stat-23": {
    "title": "A/B Testing Framework",
    "description": "Print 'Variant B is significantly better.' if p_value < 0.05, otherwise print 'Inconclusive.'.",
    "narrative": "The industry protocol for validating product and system upgrades.",
    "concept": "A/B Testing",
    "conceptExplanation": "In an A/B test, randomly assign units to variants and define the metric ahead of time. Compare proportions for binary outcomes.\n\n```python-external\nfrom statsmodels.stats.proportion import proportions_ztest\nstatistic, p_value = proportions_ztest([18, 27], [100, 100])\nprint(round(p_value, 3))\n```\n\n```text\n0.128\n```",
    "hints": [
      "Structure: if p_value < 0.05 → winner; else → inconclusive.",
      "Print the exact required string literal.",
      "if p_value < 0.05:\n    print('Variant B is significantly better.')\nelse:\n    print('Inconclusive.')"
    ],
    "successStory": "The test said whether variant B is better or whether it's too early to tell. Without a p-value, it would just be opinion."
  },
  "ds-stat-24": {
    "title": "Bootstrap",
    "description": "Implement deterministic bootstrap resampling: data=[2,4,6], indices=[0,0,2]. Build boot_sample and print its mean.",
    "narrative": "When no closed-form formula exists, resample directly from your own data.",
    "concept": "Bootstrap",
    "conceptExplanation": "Bootstrap draws same-sized samples with replacement. Recomputing the statistic on each one estimates its variability.\n\n```python\nimport numpy as np\nrng = np.random.default_rng(7)\nreadings = [7, 10, 12, 15]\nmeans = rng.choice(readings, size=(2000, len(readings)), replace=True).mean(axis=1)\nprint(np.percentile(means, [2.5, 97.5]))\n```",
    "hints": [
      "Bootstrap draws with replacement; here indices are fixed so the test stays deterministic.",
      "Use a list comprehension: [data[i] for i in indices].",
      "boot_sample = [data[i] for i in indices]\nprint(sum(boot_sample) / len(boot_sample))"
    ],
    "successStory": "I resampled from the data itself and took the mean. You can measure uncertainty even without a ready-made formula."
  },
  "ds-stat-25": {
    "title": "Bonferroni Correction",
    "description": "For 5 simultaneous tests, compute adjusted alpha = 0.05/5 = 0.01. Print alpha / n_tests.",
    "narrative": "Multiple simultaneous tests inflate false positives: divide alpha to hold the line.",
    "concept": "Multiple Comparisons Correction",
    "conceptExplanation": "More tests increase the chance of a false positive. Bonferroni divides alpha by the number of tests to control that chance across the family.\n\n```python-external\nfrom statsmodels.stats.multitest import multipletests\nreject, _, _, _ = multipletests([0.01, 0.04, 0.10], alpha=0.05, method=\"bonferroni\")\nprint(reject.tolist())\n```\n\n```text\n[True, False, False]\n```",
    "hints": [
      "Bonferroni: alpha_adj = alpha / n_tests.",
      "Simply divide alpha by n_tests.",
      "print(alpha / n_tests)"
    ],
    "successStory": "With 5 tests, the threshold drops to 0.01. The more tests you run, the easier it is to find a false positive."
  },
  "ds-stat-26": {
    "title": "Linear Regression (Statsmodels)",
    "description": "Use sm.OLS(y, X).fit() and print 'Regression fitted.'.",
    "narrative": "Statsmodels delivers regression with full inferential telemetry (p-values, CIs, R²).",
    "concept": "Statsmodels (Inference)",
    "conceptExplanation": "statsmodels provides coefficients and uncertainty estimates. In OLS, add a constant column when you want an intercept.\n\n```python-external\nimport statsmodels.api as sm\nX = sm.add_constant([1, 2, 3, 4, 5])\nfit = sm.OLS([4, 6, 7, 10, 12], X).fit()\nprint(fit.conf_int().shape)\n```\n\n```text\n(2, 2)\n```",
    "hints": [
      "sm.OLS(y, X) initializes the model; .fit() estimates the parameters.",
      "Unlike scikit-learn (prediction-first), statsmodels targets STATISTICAL INFERENCE with coefficient p-values and CIs.",
      "model = sm.OLS(y, X).fit()\nprint('Regression fitted.')"
    ],
    "successStory": "The regression is fitted, with p-values and intervals for each coefficient. Anyone reviewing can check it all."
  },
  "ds-stat-27": {
    "title": "Adjusted R²",
    "description": "Given r2=0.85, n=100, k=5 features, compute r2_ajustado = 1 - (1-r2)*(n-1)/(n-k-1) and print it.",
    "narrative": "Penalize raw R² for adding useless noise features.",
    "concept": "Adjusted R²",
    "conceptExplanation": "Adjusted R² penalizes additional predictors according to sample size. It can fall when you add a weakly informative variable.\n\n```python-external\nimport statsmodels.api as sm\nfit = sm.OLS([5, 7, 8, 11, 13], sm.add_constant([1, 2, 3, 4, 5])).fit()\nprint(fit.rsquared_adj <= fit.rsquared)\n```\n\n```text\nTrue\n```",
    "hints": [
      "Formula: 1 - (1 - r2) * (n - 1) / (n - k - 1).",
      "Mind operator precedence: wrap terms in parentheses carefully.",
      "r2_ajustado = 1 - (1 - r2) * (n - 1) / (n - k - 1)\nprint(r2_ajustado)"
    ],
    "successStory": "Adjusted R² discounts the extra columns. It's a more honest measure than plain R²."
  },
  "ds-stat-28": {
    "title": "Bayesian Inference",
    "description": "Compute a simple Bayesian posterior for a positive test: prior=0.01, sensitivity=0.95, false_positive=0.05. Print round(posterior, 3).",
    "narrative": "Update beliefs dynamically as fresh evidence hits the stream.",
    "concept": "Bayesian Inference",
    "conceptExplanation": "Bayesian inference combines a prior distribution with evidence. With a Beta prior and binary trials, add successes and failures to the corresponding parameters.\n\n```python-external\nfrom scipy.stats import beta\nposterior = beta(2 + 7, 2 + 3)\nprint(round(posterior.mean(), 3))\n```\n\n```text\n0.643\n```",
    "hints": [
      "The denominator (marginal probability of a positive test) is sensitivity*prior + false_positive*(1-prior).",
      "Divide the joint probability (sensitivity * prior) by that denominator.",
      "posterior = (sensitivity * prior) / (sensitivity * prior + false_positive * (1 - prior))\nprint(round(posterior, 3))"
    ],
    "successStory": "Even with a positive test, the real chance is only 16%. When a case is rare, most positives are false alarms. That's how she locked gates."
  },
  "ds-stat-29": {
    "title": "Student's t-Distribution",
    "description": "Use stats.t.cdf(2.0, df=10) and print the result.",
    "narrative": "Bell-shaped like the normal curve, but with heavier tails built for small samples.",
    "concept": "Student's t-Distribution",
    "conceptExplanation": "Student's t has heavier tails than the normal with few degrees of freedom. It approaches the normal as those degrees increase.\n\n```python-external\nfrom scipy.stats import t\nprint(round(t.ppf(0.975, df=4), 3))\n```\n\n```text\n2.776\n```",
    "hints": [
      "Student's t takes parameter 'df' (degrees of freedom), typically n-1 in a one-sample t-test.",
      "For large df (>30) it approximates the normal; for small df, tails stay heavier.",
      "print(stats.t.cdf(2.0, df=10))"
    ],
    "successStory": "Student's t looks like the normal curve, but with heavier tails. It's more careful with small samples."
  },
  "ds-stat-30": {
    "title": "Type I vs Type II Error",
    "description": "Create a function classify_error(h0_true, rejected_h0) returning 'Type I', 'Type II', or 'No error'. Test with h0_true=True and rejected_h0=True.",
    "narrative": "Master the two failure modes underlying every statistical decision.",
    "concept": "Error Types",
    "conceptExplanation": "A type I error rejects a true null hypothesis. A type II error fails to reject a false null hypothesis.\n\n```python\ndef classify_error(null_true, rejected):\n    if null_true and rejected:\n        return \"I\"\n    if not null_true and not rejected:\n        return \"II\"\n\nprint(classify_error(True, True), classify_error(False, False))\n```\n\n```text\nI II\n```",
    "hints": [
      "Type I ('Type I') occurs when H0 is true (h0_true=True) and you reject it (rejected_h0=True).",
      "Type II ('Type II') occurs when H0 is false and you fail to reject it.",
      "def classify_error(h0_true, rejected_h0):\n    if h0_true and rejected_h0:\n        return 'Type I'\n    if not h0_true and not rejected_h0:\n        return 'Type II'\n    return 'No error'\n\nprint(classify_error(True, True))"
    ],
    "successStory": "Rejecting H0 when it's true is a Type I error: a false positive. Each one was a gate shut for no reason."
  },
  "ds-ts-01": {
    introStory: "AURORA forecasts the city's future: traffic, energy, crowds. Her forecasts become orders. To challenge them, you need to understand how time series work.",
    "title": "Pandas Datetime",
    "description": "Convert the string '2024-03-15' to a Timestamp using pd.to_datetime and print it.",
    "narrative": "Everything in time series starts with converting raw string telemetry into proper datetime objects.",
    "concept": "pd.to_datetime",
    "conceptExplanation": "to_datetime parses strings into timestamps. Supply format when the input follows a known, potentially ambiguous format.\n\n```python\nimport pandas as pd\nstamp = pd.to_datetime(\"03/06/2026\", format=\"%d/%m/%Y\")\nprint(stamp.date())\n```\n\n```text\n2026-06-03\n```",
    "hints": [
      "pd.to_datetime(string) converts any common format into a Timestamp.",
      "For custom formats: pd.to_datetime(s, format='%d/%m/%Y').",
      "print(pd.to_datetime('2024-03-15'))"
    ],
    "successStory": "The date became a Timestamp. Now Python knows it's a date, not just text."
  },
  "ds-ts-02": {
    "title": "DatetimeIndex",
    "description": "Create dates = pd.date_range('2024-01-01', periods=5, freq='D') and print it.",
    "narrative": "Regular date sequences form the temporal grid for any time series stream.",
    "concept": "date_range",
    "conceptExplanation": "date_range generates timestamps separated by a frequency. Set a start and number of periods.\n\n```python\nimport pandas as pd\nprint(pd.date_range(\"2026-01-01\", periods=3, freq=\"2D\").day.tolist())\n```\n\n```text\n[1, 3, 5]\n```",
    "hints": [
      "pd.date_range(start, periods, freq) generates a sequence of dates. freq='D' = daily, 'H' = hourly, 'M' = monthly.",
      "periods sets the count; alternatively pass end instead of periods.",
      "dates = pd.date_range('2024-01-01', periods=5, freq='D')\nprint(dates)"
    ],
    "successStory": "Five days in a row, starting January 1st. Every series starts with dates in order."
  },
  "ds-ts-03": {
    "title": "Datetime Components",
    "description": "Given dt = pd.to_datetime('2024-03-15'), print dt.year and dt.month on separate lines.",
    "narrative": "Direct access to year, month, day, hour: no regex or string splitting required.",
    "concept": "Datetime Attributes",
    "conceptExplanation": "After converting a Series to timestamps, use .dt to extract attributes such as month and weekday.\n\n```python\nimport pandas as pd\nstamps = pd.Series(pd.to_datetime([\"2026-02-01\", \"2026-04-01\"]))\nprint(stamps.dt.month.tolist())\n```\n\n```text\n[2, 4]\n```",
    "hints": [
      "Timestamp provides attributes: .year, .month, .day, .hour, .minute, .second, .dayofweek, .quarter.",
      "Use two print() calls to output each on a separate line.",
      "print(dt.year)\nprint(dt.month)"
    ],
    "successStory": "Year and month pulled out without slicing text. The date knows how to split itself."
  },
  "ds-ts-04": {
    "title": "Resample (Downsample)",
    "description": "Given daily series 'series', aggregate by month with .resample('M').sum() and print 'Resample OK.'.",
    "narrative": "Convert high-frequency daily telemetry into monthly metrics: temporal aggregation.",
    "concept": "Resampling (Downsampling)",
    "conceptExplanation": "resample groups data into time intervals. Pick a sum for accumulated counts or a mean for comparable measurements.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\nprint(series.resample(\"2D\").sum().tolist())\n```\n\n```text\n[23, 27, 33, 37]\n```",
    "hints": [
      "series.resample(freq) groups by time interval; chain it with .sum(), .mean(), .max(), etc.",
      "Freq: 'D' daily, 'W' weekly, 'M' month-end, 'Q' quarter, 'Y' annual.",
      "series.resample('M').sum()\nprint('Resample OK.')"
    ],
    "successStory": "The days became months. Summed by month, the bigger pattern shows up."
  },
  "ds-ts-05": {
    "title": "Moving Average (Rolling)",
    "description": "Apply a 7-day moving average: series.rolling(window=7).mean(). Print 'Rolling OK.'.",
    "narrative": "Filter out high-frequency sensor noise to reveal the underlying trend.",
    "concept": "Rolling Windows",
    "conceptExplanation": "A rolling window recomputes a statistic at each position. By default, an entire integer-sized window must be available to return a value.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\nprint(series.rolling(2).mean().iloc[1:4].tolist())\n```\n\n```text\n[11.5, 12.5, 13.5]\n```",
    "hints": [
      "series.rolling(window=N) creates a sliding window of size N; chain an aggregation.",
      "A window of 7 = weekly average. Other aggregations: .std(), .sum(), .max().",
      "series.rolling(window=7).mean()\nprint('Rolling OK.')"
    ],
    "successStory": "A 7-day moving average. The daily ups and downs fade, and the trend appears."
  },
  "ds-ts-06": {
    "title": "Differencing",
    "description": "Calculate diff = series.diff() and print 'Differenced.'.",
    "narrative": "Strip out linear drift by subtracting each reading from its predecessor.",
    "concept": "Differencing",
    "conceptExplanation": "diff subtracts the previous value from the current one. The first difference is missing because it has no predecessor.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\nprint(series.diff().dropna().astype(int).tolist())\n```\n\n```text\n[1, 1, 1, 2, 1, 1, 1]\n```",
    "hints": [
      "series.diff() subtracts each value from the previous one (lag 1). For lag N: diff(N).",
      "Useful for making a series stationary: a prerequisite for ARIMA.",
      "series.diff()"
    ],
    "successStory": "Each value minus the one before. Now we see only how much changed from one day to the next."
  },
  "ds-ts-07": {
    "title": "Shift / Lag",
    "description": "Create feature lag1 = series.shift(1) and print 'Lag created.'.",
    "narrative": "Use past values as predictive features. This is the basis of time series feature engineering.",
    "concept": "Shift / Lag",
    "conceptExplanation": "Without freq, shift moves values while keeping the index. Use it to align an earlier reading with the current one.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\nprior = series.shift(1)\nprint(prior.iloc[1:3].astype(int).tolist())\n```\n\n```text\n[11, 12]\n```",
    "hints": [
      "series.shift(N) shifts values N steps forward: y[t] aligns with y[t-N].",
      "Negative lag (shift(-1)) shifts backward: used to build future TARGET labels.",
      "series.shift(1)"
    ],
    "successStory": "Each row now carries the previous day's value. The model can look back."
  },
  "ds-ts-08": {
    "title": "Seasonal Decomposition",
    "description": "Use seasonal_decompose(series, period=12) and print 'Decomposed.'.",
    "narrative": "Deconstruct telemetry into trend, seasonality, and residual noise.",
    "concept": "Time Series Decomposition",
    "conceptExplanation": "Decomposition separates trend, seasonality, and residuals. Specify the seasonal period and supply at least two full cycles.\n\n```python-external\nfrom statsmodels.tsa.seasonal import seasonal_decompose\nvalues = [8, 12, 9, 13, 10, 14, 11, 15]\nparts = seasonal_decompose(values, period=2)\nprint(parts.seasonal[:2].tolist())\n```\n\n```text\n[-1.75, 1.75]\n```",
    "hints": [
      "seasonal_decompose returns an object containing .trend, .seasonal, and .resid (residuals).",
      "period represents the seasonal cycle: 12 for monthly/yearly, 7 for daily/weekly, 24 for hourly/daily.",
      "seasonal_decompose(series, period=12)\nprint('Decomposed.')"
    ],
    "successStory": "The series is split into trend, cycle and noise. Each part tells a different story."
  },
  "ds-ts-09": {
    "title": "ACF (Autocorrelation)",
    "description": "Use plot_acf(series) and print 'ACF plotted.'.",
    "narrative": "How strongly does the signal correlate with its own past echoes?",
    "concept": "ACF / Autocorrelation",
    "conceptExplanation": "Autocorrelation compares a series with lagged versions of itself. Check whether a trend is driving the correlations.\n\n```python-external\nfrom statsmodels.tsa.stattools import acf\nvalues = [3, 5, 3, 5, 3, 5]\nprint(round(acf(values, nlags=1)[1], 2))\n```\n\n```text\n-0.83\n```",
    "hints": [
      "plot_acf plots autocorrelation coefficients across different lag intervals.",
      "High spikes at specific lags indicate seasonality or underlying AR/MA orders.",
      "plot_acf(series)\nprint('ACF plotted.')"
    ],
    "successStory": "The chart shows how much each value resembles earlier ones. The series has memory."
  },
  "ds-ts-10": {
    "title": "PACF",
    "description": "Use plot_pacf(series) and print 'PACF plotted.'.",
    "narrative": "Partial autocorrelation: isolate direct dependencies while stripping intermediate lag echoes.",
    "concept": "PACF / Partial Autocorrelation",
    "conceptExplanation": "PACF measures the association at a lag after accounting for shorter lags. It can suggest autoregressive terms.\n\n```python-external\nfrom statsmodels.tsa.stattools import pacf\nvalues = [3, 4, 6, 4, 3, 5, 7, 6, 4, 5]\nprint(pacf(values, nlags=2, method=\"ywm\").round(2))\n```",
    "hints": [
      "plot_pacf: partial autocorrelation, controlling for intervening lags.",
      "Useful for identifying the AR/ARIMA order p: look for a sharp cutoff after lag p.",
      "plot_pacf(series)\nprint('PACF plotted.')"
    ],
    "successStory": "The PACF shows the direct link to each lag, without the effect of the ones in between."
  },
  "ds-ts-11": {
    "title": "Stationarity Test",
    "description": "Use adfuller(series) and print the p-value (second element).",
    "narrative": "Before launching ARIMA, verify that the signal is stationary.",
    "concept": "Stationarity and ADF Test",
    "conceptExplanation": "The ADF test checks the unit-root hypothesis. A low p-value gives evidence against it. Read the test alongside an inspection of the series.\n\n```python-external\nfrom statsmodels.tsa.stattools import adfuller\nvalues = [5, 8, 5, 3, 6, 4, 5, 6, 9, 5, 6, 4]\np_value = adfuller(values, maxlag=1, autolag=None)[1]\nprint(round(p_value, 3))\n```",
    "hints": [
      "adfuller (Augmented Dickey-Fuller) returns a tuple. The second element is the p-value.",
      "H0: the series is NOT stationary. p < 0.05 -> REJECT -> the series is stationary.",
      "result = adfuller(series)\nprint(result[1])"
    ],
    "successStory": "The p-value says whether the series is stable enough for ARIMA. Without that, the forecast misleads."
  },
  "ds-ts-12": {
    "title": "ARIMA (Concept)",
    "description": "Create a dictionary params with p=1, d=1, q=1 and print the tuple (p, d, q).",
    "narrative": "The classic time series model: understand its three core pillars.",
    "concept": "ARIMA",
    "conceptExplanation": "In ARIMA(p, d, q), d controls differencing used to stabilize the series level. Evaluate forecasts on periods after training.\n\n```python-external\nfrom statsmodels.tsa.arima.model import ARIMA\nvalues = [11, 12, 10, 14, 13, 15, 14, 17, 16, 15, 17, 18]\nfit = ARIMA(values, order=(1, 1, 0)).fit()\nprint(len(fit.forecast(steps=2)))\n```\n\n```text\n2\n```",
    "hints": [
      "Use a dict: params = {'p': 1, 'd': 1, 'q': 1}.",
      "The final tuple should be (params['p'], params['d'], params['q']).",
      "params = {'p': 1, 'd': 1, 'q': 1}\nprint((params['p'], params['d'], params['q']))"
    ],
    "successStory": "(1, 1, 1): how much of the past to look at, how many differences to take, and how much of the past error to use."
  },
  "ds-ts-13": {
    "title": "Train ARIMA",
    "description": "Create ARIMA(series, order=(1,1,1)).fit() and print 'ARIMA trained.'.",
    "narrative": "Fit the model to historical telemetry.",
    "concept": "ARIMA Fitting",
    "conceptExplanation": "Fitting ARIMA estimates its parameters and stores residuals. Inspect whether temporal structure remains in those errors.\n\n```python-external\nfrom statsmodels.tsa.arima.model import ARIMA\nvalues = [11, 12, 10, 14, 13, 15, 14, 17, 16, 15, 17, 18]\nfit = ARIMA(values, order=(1, 0, 0)).fit()\nprint(len(fit.resid))\n```\n\n```text\n12\n```",
    "hints": [
      "ARIMA(data, order=(p, d, q)). Chain .fit() to train.",
      "order=(1,1,1) is the simplest non-trivial ARIMA: 1 AR, 1 diff, 1 MA.",
      "model = ARIMA(series, order=(1,1,1)).fit()"
    ],
    "successStory": "ARIMA learned from the history. Now we have a forecast to compare with what really happened."
  },
  "ds-ts-14": {
    "title": "ARIMA Forecast",
    "description": "Use model.forecast(steps=5) and print 'Forecast of 5 steps.'.",
    "narrative": "Deploy the trained model to project future trajectories.",
    "concept": "Forecasting",
    "conceptExplanation": "A forecast covers steps past the end of training. get_forecast exposes the point estimates and model intervals.\n\n```python-external\nfrom statsmodels.tsa.arima.model import ARIMA\nvalues = [11, 12, 10, 14, 13, 15, 14, 17, 16, 15, 17, 18]\nfit = ARIMA(values, order=(1, 0, 0)).fit()\nresult = fit.get_forecast(steps=3)\nprint(result.conf_int().shape)\n```\n\n```text\n(3, 2)\n```",
    "hints": [
      "model.forecast(steps=N) returns forecasts for N future periods.",
      "To include confidence intervals: get_forecast(steps=N).summary_frame().",
      "model.forecast(steps=5)"
    ],
    "successStory": "Five steps ahead. A forecast, not an order."
  },
  "ds-ts-15": {
    "title": "Seasonal SARIMA",
    "description": "Assemble the tuple seasonal_order=(1,1,1,12), store it in seasonal_order, and print the last value s.",
    "narrative": "ARIMA with explicit seasonality: capturing repeating annual, monthly, or weekly cycles.",
    "concept": "SARIMA",
    "conceptExplanation": "SARIMA's seasonal order adds terms at multiples of a period. Monthly data with a yearly cycle use period 12.\n\n```python-external\nfrom statsmodels.tsa.statespace.sarimax import SARIMAX\nmodel = SARIMAX([5, 9, 6, 10, 6, 9, 5, 11], order=(0, 0, 0), seasonal_order=(1, 0, 0, 2))\nprint(model.seasonal_order)\n```\n\n```text\n(1, 0, 0, 2)\n```",
    "hints": [
      "The seasonal order contains four parameters: P, D, Q, and the period s.",
      "The last item of the tuple can be accessed with seasonal_order[-1].",
      "seasonal_order = (1, 1, 1, 12)\nprint(seasonal_order[-1])"
    ],
    "successStory": "s = 12: the pattern repeats every 12 periods, like the months of a year."
  },
  "ds-ts-16": {
    "title": "Prophet (Meta)",
    "description": "Create model = Prophet() and print 'Prophet initialized.'.",
    "narrative": "Meta's forecasting engine: robust and automated modeling for enterprise time series.",
    "concept": "Facebook Prophet",
    "conceptExplanation": "Prophet expects dates in ds and observations in y. Generate future dates and pass the table to predict.\n\n```python-external\nimport pandas as pd\nfrom prophet import Prophet\nhistory = pd.DataFrame({\"ds\": pd.date_range(\"2026-01-01\", periods=8), \"y\": [8, 9, 10, 10, 11, 11, 12, 13]})\nmodel = Prophet().fit(history)\nforecast = model.predict(model.make_future_dataframe(periods=2))\nprint(len(forecast))\n```\n\n```text\n10\n```",
    "hints": [
      "Prophet (by Meta) is optimized for business time series with seasonality and holidays.",
      "Works well with minimal tuning: robust against outliers and missing data.",
      "model = Prophet()\nprint('Prophet initialized.')"
    ],
    "successStory": "Prophet is ready. It handles trend and seasonality without much tuning."
  },
  "ds-ts-17": {
    "title": "Prophet with Holidays",
    "description": "Create Prophet(holidays=holiday_list) and print 'Holidays configured.'.",
    "narrative": "Special calendar anomalies skew the timeline: incorporate them explicitly.",
    "concept": "Holidays in Prophet",
    "conceptExplanation": "Known events can have their own effect in Prophet. Supply their names and dates in a holidays DataFrame.\n\n```python-external\nimport pandas as pd\nfrom prophet import Prophet\nclosures = pd.DataFrame({\"holiday\": [\"dock_maintenance\"], \"ds\": [pd.Timestamp(\"2026-06-03\")]})\nmodel = Prophet(holidays=closures)\n```",
    "hints": [
      "Prophet(holidays=df_feriados): DataFrame with columns 'holiday', 'ds', 'lower_window', 'upper_window'.",
      "Also includes built-in country holidays: model.add_country_holidays(country_name='BR').",
      "model = Prophet(holidays=holiday_list)\nprint('Holidays configured.')"
    ],
    "successStory": "Holidays are marked now. An unusual day won't be mistaken for the pattern."
  },
  "ds-ts-18": {
    "title": "Exponential Smoothing",
    "description": "Create config = {'trend':'add', 'seasonal':'add', 'seasonal_periods':12} and print config['seasonal_periods'].",
    "narrative": "Classical forecasting family driven by exponentially weighted moving averages.",
    "concept": "Exponential Smoothing (Holt-Winters)",
    "conceptExplanation": "Exponential smoothing gives newer observations more weight. Holt–Winters can represent level, trend, and seasonality.\n\n```python-external\nfrom statsmodels.tsa.holtwinters import ExponentialSmoothing\nvalues = [8, 12, 9, 13, 10, 14, 11, 15]\nfit = ExponentialSmoothing(values, trend=\"add\", seasonal=\"add\", seasonal_periods=2).fit()\nprint(len(fit.forecast(2)))\n```\n\n```text\n2\n```",
    "hints": [
      "Use the strings 'add' for trend and seasonal.",
      "The annual seasonal period for monthly data is 12.",
      "config = {'trend': 'add', 'seasonal': 'add', 'seasonal_periods': 12}\nprint(config['seasonal_periods'])"
    ],
    "successStory": "A 12-period cycle, with additive trend and seasonality. Recent data weighs more."
  },
  "ds-ts-19": {
    "title": "Forecast RMSE",
    "description": "Given y_actual=[100,102,105], y_pred=[101,100,107]. Compute rmse using np.sqrt(np.mean((y_actual-y_pred)**2)). Print it.",
    "narrative": "The standard metric for quantifying error in continuous numerical forecasting.",
    "concept": "RMSE",
    "conceptExplanation": "RMSE is the square root of the mean squared error. It returns to the target's units while retaining a larger penalty for big errors.\n\n```python\nfrom math import sqrt\nerrors = [3, 4]\nprint(round(sqrt(sum(e ** 2 for e in errors) / len(errors)), 2))\n```\n\n```text\n3.54\n```",
    "hints": [
      "RMSE = sqrt(mean((real - pred)²)). Use np.sqrt and np.mean.",
      "Subtract, square, mean, and square root. You can use parentheses or intermediate variables.",
      "rmse = np.sqrt(np.mean((y_actual - y_pred)**2))\nprint(rmse)"
    ],
    "successStory": "RMSE says, in the data's own units, how far off the forecast is on average."
  },
  "ds-ts-20": {
    "title": "MAPE",
    "description": "Given y_actual=[100,200] and y_pred=[110,180]. Compute MAPE = mean(|real-pred|/|real|) * 100. Print it.",
    "narrative": "Error expressed as a PERCENTAGE: instantly interpretable across disparate telemetry streams.",
    "concept": "MAPE",
    "conceptExplanation": "MAPE measures absolute error relative to the actual value. Zeros make the formula undefined and near-zero values can dominate it.\n\n```python\nactual, forecast = [10, 20], [9, 24]\nerrors = [abs((a - f) / a) for a, f in zip(actual, forecast)]\nprint(100 * round(sum(errors) / len(errors), 2))\n```\n\n```text\n15.0\n```",
    "hints": [
      "MAPE = mean(|real - pred| / |real|) * 100. Use np.abs and np.mean.",
      "Warning: if y_actual contains zeros, MAPE explodes. Exercise caution with values near zero.",
      "mape = np.mean(np.abs((y_actual - y_pred) / y_actual)) * 100\nprint(mape)"
    ],
    "successStory": "Average error of 10%. As a percentage, you can compare series of different sizes."
  },
  "ds-ts-21": {
    "title": "Temporal Train/Test Split",
    "description": "Split using split=int(len(series)*0.8). train=series[:split], test=series[split:]. Print len(train).",
    "narrative": "IN TIME SERIES, never shuffle: splits must strictly adhere to the chronological timeline.",
    "concept": "Chronological Splitting",
    "conceptExplanation": "Split the series in time order. Training ends before testing, as it would in a real forecast.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\ntrain, test = series.iloc[:5], series.iloc[5:]\nprint(train.index.max() < test.index.min())\n```\n\n```text\nTrue\n```",
    "hints": [
      "Do NOT use sklearn's train_test_split with shuffling: it leads to temporal data leakage.",
      "Use array slicing: series[:split] for training, series[split:] for testing.",
      "split = int(len(series) * 0.8)\ntrain = series[:split]\nprint(len(train))"
    ],
    "successStory": "The first 80% for training, the rest for testing, no shuffling. The forecast can't peek at the future."
  },
  "ds-ts-22": {
    "title": "Walk-Forward Validation",
    "description": "Implement simple walk-forward validation: for series=[10,12,13,15], generate naive predictions using the last observed value before each test point. Print predictions.",
    "narrative": "Simulate real deployment: step forward through time, updating forecasts with each incoming tick.",
    "concept": "Walk-Forward Validation",
    "conceptExplanation": "Walk-forward validation repeats evaluation while moving the time cutoff forward. Each round uses only data available before the target.\n\n```python\nimport pandas as pd\ndays = pd.date_range(\"2026-06-01\", periods=8, freq=\"D\")\nseries = pd.Series([11, 12, 13, 14, 16, 17, 18, 19], index=days)\nfor end in range(4, 7):\n    history = series.iloc[:end]\n    actual = series.iloc[end]\n    print(actual - history.iloc[-1])\n```\n\n```text\n2\n1\n1\n```",
    "hints": [
      "In a naive baseline, the forecast for the next step is simply the most recently observed value.",
      "Use range(2, len(series)) to generate predictions for the last two points.",
      "for i in range(2, len(series)):\n    predictions.append(series[i - 1])\nprint(predictions)"
    ],
    "successStory": "Each prediction used only what had already happened. That's how you test honestly."
  },
  "ds-ts-23": {
    "title": "Temporal Feature Engineering",
    "description": "Given df with datetime column 'data', create df['weekday'] = df['data'].dt.dayofweek. Print 'Features created.'.",
    "narrative": "Extracting timestamp attributes into tabular features is step one for machine learning on temporal data.",
    "concept": "Datetime Features",
    "conceptExplanation": "Date attributes can become model features. Compute them from dates known at prediction time.\n\n```python\nimport pandas as pd\ndates = pd.date_range(\"2026-06-05\", periods=3, freq=\"D\")\nprint((dates.dayofweek >= 5).tolist())\n```\n\n```text\n[False, True, True]\n```",
    "hints": [
      "Use the .dt accessor on datetime Series: df['data'].dt.dayofweek.",
      "Other components: .dt.month, .dt.day, .dt.hour, .dt.quarter, .dt.is_weekend, .dt.is_month_end.",
      "df['weekday'] = df['data'].dt.dayofweek"
    ],
    "successStory": "Each date now carries its day of the week. Mondays and Saturdays tend to look very different."
  },
  "ds-ts-24": {
    "title": "Cyclical Seasonality",
    "description": "For hour=23 and period=24, calculate hour_sin and hour_cos using math.sin/math.cos. Print round(hour_sin, 3) and round(hour_cos, 3).",
    "narrative": "Encode cyclical time variables on a unit circle: hour 23 is immediately adjacent to hour 0.",
    "concept": "Cyclical Encoding",
    "conceptExplanation": "Sine and cosine map a cyclical variable to coordinates so that 23:00 is close to 00:00.\n\n```python\nfrom math import cos, sin, tau\nhour = 23\nangle = tau * hour / 24\nprint(round(sin(angle), 2), round(cos(angle), 2))\n```\n\n```text\n-0.26 0.97\n```",
    "hints": [
      "The angle is 2 * math.pi * hour / period.",
      "Compute two features: math.sin(angle) and math.cos(angle).",
      "angle = 2 * math.pi * hour / period\nhour_sin = math.sin(angle)\nhour_cos = math.cos(angle)"
    ],
    "successStory": "Sine and cosine put the hour on a circle. That way 11 p.m. sits close to midnight, like in real life."
  },
  "ds-ts-25": {
    "title": "Anomaly Detection",
    "description": "For a series with mean=50, std=10, flag an anomaly if |x - 50| > 3*10. Print 'Anomaly' for x=85.",
    "narrative": "Standard Z-score thresholding to flag aberrant signals along the temporal trace.",
    "concept": "Time Series Anomaly Detection",
    "conceptExplanation": "Compare each measurement with a recent baseline computed from past values only. An unusual deviation flags a point for investigation.\n\n```python\nimport pandas as pd\nreadings = pd.Series([11, 12, 11, 28])\nbaseline = readings.shift(1).rolling(3).median()\nprint(((readings - baseline).abs() > 5).tolist())\n```\n\n```text\n[False, False, False, True]\n```",
    "hints": [
      "Classic anomaly threshold: |z-score| > 3. Compute |x - average| and compare against 3*std.",
      "abs(x - average) > 3 * std -> print 'Anomaly'.",
      "if abs(x - average) > 3 * std:\n    print('Anomaly')"
    ],
    "successStory": "85 is more than three deviations from the mean. That's an anomaly, and it deserves a human look."
  },
  "ds-ts-26": {
    "title": "Pct_change",
    "description": "Calculate series.pct_change(): period-over-period percentage variation. Print 'Changes calculated.'.",
    "narrative": "In quantitative finance and signals, rate of return outweighs raw price levels.",
    "concept": "Percentage Change",
    "conceptExplanation": "pct_change returns a fractional change relative to the previous period. Multiply by 100 to read it as a percentage.\n\n```python\nimport pandas as pd\nvalues = pd.Series([10, 12, 9])\nprint(values.pct_change().mul(100).dropna().round(1).tolist())\n```\n\n```text\n[20.0, -25.0]\n```",
    "hints": [
      "series.pct_change() returns (series[t] / series[t-1]) - 1 = percentage change.",
      "Equivalent to series.diff() / series.shift(1).",
      "series.pct_change()"
    ],
    "successStory": "The percentage change from one period to the next. It shows the pace of change."
  },
  "ds-ts-27": {
    "title": "LSTM for Time Series",
    "description": "Create windows for LSTM: series=[1,2,3,4,5], window_size=3. Assemble X and y, where each X contains 3 points and y is the next value. Print X and y.",
    "narrative": "When linear models hit capacity limits, recurrent neural architectures take control.",
    "concept": "LSTM for Forecasting",
    "conceptExplanation": "For LSTM forecasting, each input is a sequence of known observations and its target comes after that window.\n\n```python-external\nimport keras\nfrom keras import layers\nmodel = keras.Sequential([layers.Input((4, 1)), layers.LSTM(8), layers.Dense(1)])\nprint(model.output_shape)\n```\n\n```text\n(None, 1)\n```",
    "hints": [
      "For each index i, X receives series[i:i+window_size] and y receives series[i+window_size].",
      "The loop must iterate up to len(series) - window_size.",
      "for i in range(len(series) - window_size):\n    X.append(series[i:i+window_size])\n    y.append(series[i+window_size])"
    ],
    "successStory": "Each window has 3 values, and the target is the next one. That's how an LSTM learns to follow a sequence."
  },
  "ds-ts-28": {
    "title": "Windowing for LSTM",
    "description": "For a series of size 100 with window_size=5, n_amostras = 100 - 5 = 95. Print 95.",
    "narrative": "Before feeding the recurrent network, slice the raw stream into sliding input windows.",
    "concept": "Sliding Windows (Windowing)",
    "conceptExplanation": "A sliding window uses the last k values to predict the next. Move forward one step to build the next training pair.\n\n```python\nvalues = [8, 9, 11, 12, 14]\nwidth = 3\npairs = [(values[i:i+width], values[i+width]) for i in range(len(values) - width)]\nprint(pairs)\n```\n\n```text\n[([8, 9, 11], 12), ([9, 11, 12], 14)]\n```",
    "hints": [
      "n_amostras = size - window_size. Each window uses 'window_size' points as X and the next as y.",
      "Print the subtraction result directly.",
      "print(size - window_size)"
    ],
    "successStory": "That's 95 windows of 5 values. Each one links what was known to what came next."
  },
  "ds-ts-29": {
    "title": "Concept Drift",
    "description": "Given errors=[4,5,7,12], set drift=True if the last error exceeds 1.5 times the average of the previous errors. Print drift.",
    "narrative": "Temporal forecasting models degrade as system dynamics shift: track performance degradation.",
    "concept": "Concept Drift",
    "conceptExplanation": "Concept drift occurs when the relationship between inputs and target changes. Rising error over time tells you when to investigate that possibility.\n\n```python\nearly_errors = [1, 2, 1]\nrecent_errors = [5, 4, 6]\nprint(sum(recent_errors) / len(recent_errors) > 2 * sum(early_errors) / len(early_errors))\n```\n\n```text\nTrue\n```",
    "hints": [
      "Mean of previous values: sum(errors[:-1]) / len(errors[:-1]).",
      "Drift triggers if errors[-1] > average * 1.5.",
      "average = sum(errors[:-1]) / len(errors[:-1])\ndrift = errors[-1] > average * 1.5\nprint(drift)"
    ],
    "successStory": "The last error is more than 1.5 times the average of the earlier ones. The model has gone stale and needs retraining."
  },
  "ds-ts-30": {
    "title": "Hierarchical Forecasting",
    "description": "Given sales={'north':[100,120], 'south':[80,90]}, calculate forecast_total by summing the last value of each region. Print forecast_total.",
    "narrative": "Multi-tiered forecasting: node level, cluster level, network total, mathematically reconciled.",
    "concept": "Hierarchical Forecasting",
    "conceptExplanation": "In hierarchical forecasting, levels should add up. Summing sector forecasts is one way to produce a coherent total.\n\n```python\nsector_forecasts = {\"east\": [8, 9], \"west\": [4, 5]}\ncity_forecast = [sum(period) for period in zip(*sector_forecasts.values())]\nprint(city_forecast)\n```\n\n```text\n[12, 14]\n```",
    "hints": [
      "Use dictionary values to access each regional list.",
      "The last item in a list is accessed with list[-1].",
      "forecast_total = sum(region[-1] for region in sales.values())\nprint(forecast_total)"
    ],
    "successStory": "North and south add up to the total. The regional and overall forecasts tell the same story."
  }
};
