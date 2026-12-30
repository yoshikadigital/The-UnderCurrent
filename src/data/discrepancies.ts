export type DiscrepancyType =
  | 'truncated-axis'
  | 'dual-axis'
  | 'mean-median'
  | 'selection-bias'
  | 'confounder'
  | 'base-rate';

export interface DiscrepancyExhibit {
  id: DiscrepancyType;
  exhibitNumber: string;
  categoryLabel: string;
  title: string;
  claimQuote: string;
  claimSourceContext: string;
  promptQuestion: string;
  options: { id: string; label: string; isCorrect: boolean }[];
  correctDiagnosis: string;
  explanation: string;
  ruleOfThumb: string;
  provenance: 'Illustrative Simulation';
}

export const DISCREPANCY_EXHIBITS: DiscrepancyExhibit[] = [
  {
    id: 'truncated-axis',
    exhibitNumber: 'Exhibit 01',
    categoryLabel: 'Misleading Graphs',
    title: 'The Truncated Baseline: Turning a 1.8% Shift into a Cliff',
    claimQuote: '“Customer retention suffered a catastrophic collapse in Q4 after the pricing update.”',
    claimSourceContext: 'Illustrative corporate board deck comparing quarterly retention from 96.4% to 94.6%.',
    promptQuestion: 'Adjust the Y-axis floor slider below. What distortion creates the dramatic visual drop?',
    options: [
      { id: 'a', label: 'The bar heights exaggerate a 1.8 pp dip by starting the vertical axis at 94% instead of 0%.', isCorrect: true },
      { id: 'b', label: 'The quarterly dates are spaced unequally along the horizontal axis.', isCorrect: false },
      { id: 'c', label: 'Retention was measured as a cumulative sum rather than a rate.', isCorrect: false },
    ],
    correctDiagnosis: 'Truncated Bar-Chart Baseline (Lie Factor > 9×)',
    explanation:
      'Bar charts encode quantitative magnitude through area and height relative to zero. Starting the Y-axis at 94% makes Q4 (94.6%) look four times shorter than Q1 (96.4%), even though actual retention slipped by only 1.8 percentage points. Line charts can legitimately zoom in with clear axis-break notation; solid bar charts almost never should.',
    ruleOfThumb: 'Always check the bottom-left tick of any bar chart before reading the bar heights.',
    provenance: 'Illustrative Simulation',
  },
  {
    id: 'dual-axis',
    exhibitNumber: 'Exhibit 02',
    categoryLabel: 'Statistical Manipulation',
    title: 'Dual-Axis Alchemy: Making Any Two Lines Tell Your Story',
    claimQuote: '“Notice how tightly corporate debt tracks consumer sentiment — proving leverage drives mood.”',
    claimSourceContext: 'Illustrative macro chart overlaying two unrelated series on independent left and right scales.',
    promptQuestion: 'Drag the right-axis scale multiplier and offset sliders. Why are dual-axis overlays notoriously unreliable?',
    options: [
      { id: 'a', label: 'Arbitrary choices of right-axis bounds and scaling can manufacture fake crossovers or visual lockstep.', isCorrect: true },
      { id: 'b', label: 'Dual-axis charts violate logarithmic scaling rules.', isCorrect: false },
      { id: 'c', label: 'Two series cannot share the same horizontal calendar timeline.', isCorrect: false },
    ],
    correctDiagnosis: 'Arbitrary Dual-Axis Rescaling',
    explanation:
      'With two independent vertical axes, an author holds four free tuning knobs (left min/max, right min/max). By stretching or shifting the right scale, two completely uncorrelated series can be forced to cross at a politically convenient date or appear to move in tight parallel.',
    ruleOfThumb: 'When comparing two variables in different units, prefer indexed small multiples or a scatterplot with explicit Pearson r.',
    provenance: 'Illustrative Simulation',
  },
  {
    id: 'mean-median',
    exhibitNumber: 'Exhibit 03',
    categoryLabel: 'Misinterpreted Averages',
    title: 'The Mean–Median Split: When One Outlier Lifts Every Boat on Paper',
    claimQuote: '“Average household net worth in our district climbed 38% this year — broad-based prosperity!”',
    claimSourceContext: 'Illustrative neighborhood wealth distribution of 11 households.',
    promptQuestion: 'Toggle the single ultra-high-net-worth arrival below. Which summary statistic actually reflects the typical household?',
    options: [
      { id: 'a', label: 'The arithmetic mean surges while the median barely budges — proving gains were concentrated at the extreme right tail.', isCorrect: true },
      { id: 'b', label: 'The median overreacts to extreme values while the mean stays stable.', isCorrect: false },
      { id: 'c', label: 'Both mean and median rise identically when a wealthy outlier enters.', isCorrect: false },
    ],
    correctDiagnosis: 'Right-Skewed Mean Distortion',
    explanation:
      'Income, wealth, firm revenue, and home prices follow heavily right-skewed distributions. Adding a single $2.8M household to a sample of ten households averaging $95k lifts the arithmetic mean by +259%, while the median (50th percentile) shifts from $94k to $98k — virtually unchanged.',
    ruleOfThumb: 'Whenever a headline cites "average" income, wealth, or firm size without reporting the median or interquartile range, suspect tail skew.',
    provenance: 'Illustrative Simulation',
  },
  {
    id: 'selection-bias',
    exhibitNumber: 'Exhibit 04',
    categoryLabel: 'Selection Bias',
    title: 'The Voluntary Survey Mirage: Who Answers Changes the Answer',
    claimQuote: '“74% of readers oppose congestion pricing, according to our 4,200-person online poll!”',
    claimSourceContext: 'Illustrative municipal transport poll comparing self-selected respondents against a stratified random sample.',
    promptQuestion: 'Switch between the Self-Selected Poll and Stratified Population Sample. Why did sample size (n = 4,200) fail to protect accuracy?',
    options: [
      { id: 'a', label: 'Large non-random samples simply measure selection bias with greater precision — commuters who drive responded at 5× the rate of transit riders.', isCorrect: true },
      { id: 'b', label: 'A sample of 4,200 is too small for a metropolitan city.', isCorrect: false },
      { id: 'c', label: 'Transit riders misunderstood the survey wording.', isCorrect: false },
    ],
    correctDiagnosis: 'Non-Response & Self-Selection Bias (The Big Data Paradox)',
    explanation:
      'Statistical error shrinks with sample size ONLY under random probability sampling. When passionate stakeholders (daily car commuters) opt into an open poll at five times the rate of rail commuters, increasing n from 400 to 40,000 makes the biased estimate look falsely authoritative without moving it one inch closer to truth.',
    ruleOfThumb: 'Ask HOW respondents entered the sample before asking HOW MANY respondents answered.',
    provenance: 'Illustrative Simulation',
  },
  {
    id: 'confounder',
    exhibitNumber: 'Exhibit 05',
    categoryLabel: 'Correlation vs. Causation',
    title: 'The Confounded Metric: Municipal Libraries and Urban Crime',
    claimQuote: '“Cities with more public libraries record significantly more annual thefts (r = 0.88).”',
    claimSourceContext: 'Illustrative cross-section of 12 municipalities showing raw totals vs. per-capita rates.',
    promptQuestion: 'Toggle from Raw Totals to Per-Capita Controls below. What omitted variable drives the raw correlation?',
    options: [
      { id: 'a', label: 'City population size: larger cities naturally have both more libraries and more total incidents; per-capita correlation vanishes.', isCorrect: true },
      { id: 'b', label: 'Public libraries attract petty crime near transit stops.', isCorrect: false },
      { id: 'c', label: 'Smaller towns underreport library branches.', isCorrect: false },
    ],
    correctDiagnosis: 'Omitted Scale Confounder (Population Size)',
    explanation:
      'Correlating raw geographic counts (libraries, hospitals, crimes, coffee shops) across cities of unequal size almost always produces r > 0.85 because every variable is simply a proxy for population. Normalizing both axes per 100,000 residents removes the scale confounder and drops r from 0.88 to -0.09.',
    ruleOfThumb: 'Never compare raw aggregate totals across geographic regions without dividing by population or economic base.',
    provenance: 'Illustrative Simulation',
  },
  {
    id: 'base-rate',
    exhibitNumber: 'Exhibit 06',
    categoryLabel: 'Numerical Contradictions',
    title: 'The 100% Risk Surge: Relative Ratios vs. Absolute Base Rates',
    claimQuote: '“Daily consumption of Compound X DOUBLES (+100%) your 10-year risk of Condition Z!”',
    claimSourceContext: 'Illustrative epidemiological press release comparing baseline incidence of 0.4% vs. exposed incidence of 0.8%.',
    promptQuestion: 'Switch between Relative Risk Headline and Absolute 1,000-Person Grid. Why do the two views feel completely different?',
    options: [
      { id: 'a', label: 'When the baseline incidence is tiny (4 in 1,000), a +100% relative jump equals just 4 additional cases per 1,000 people (+0.4 pp).', isCorrect: true },
      { id: 'b', label: 'The press release miscalculated 0.8 / 0.4.', isCorrect: false },
      { id: 'c', label: 'Ten-year risk cannot be expressed per 1,000 people.', isCorrect: false },
    ],
    correctDiagnosis: 'Base-Rate Omission (Relative vs. Absolute Risk)',
    explanation:
      'Both statements — "risk doubled (+100%)" and "992 out of 1,000 people remain unaffected instead of 996" — are mathematically true. Reporting relative risk alone exploits base-rate neglect, making tiny absolute shifts sound catastrophic (or tiny treatment benefits sound miraculous).',
    ruleOfThumb: 'Never evaluate a relative percentage change ("doubled", "cut in half") until you ask: "From what starting number to what ending number?"',
    provenance: 'Illustrative Simulation',
  },
];
