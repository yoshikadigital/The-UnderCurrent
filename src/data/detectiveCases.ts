export interface DetectiveClue {
  id: string;
  label: string;
  title: string;
  insight: string;
  chartMode: 'initial' | 'clue1' | 'clue2' | 'clue3';
}

export interface DetectiveHypothesis {
  id: string;
  label: string;
  description: string;
  isCorrect: boolean;
  feedback: string;
}

export interface DetectiveBarGroup {
  label: string;
  seriesA: number;
  seriesB: number;
  seriesALabel: string;
  seriesBLabel: string;
  note?: string;
}

export interface DetectiveCase {
  id: string;
  caseNumber: string;
  title: string;
  domain: string;
  difficulty: 'Intermediate' | 'Advanced';
  provenance: 'Illustrative Simulation';
  briefing: string;
  anomalyHeadline: string;
  anomalyFigure: string;
  unit: string;
  yDomain: [number, number];
  chartStates: Record<
    'initial' | 'clue1' | 'clue2' | 'clue3',
    {
      chartTitle: string;
      chartSubtitle: string;
      bars: DetectiveBarGroup[];
    }
  >;
  evidenceTable: {
    caption: string;
    headers: string[];
    rows: (string | number)[][];
  };
  clues: DetectiveClue[];
  hypotheses: DetectiveHypothesis[];
  resolution: {
    conceptName: string;
    summary: string;
    mathematicalIntuition: string;
    realWorldPrecedent: string;
  };
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: 'case-simpson',
    caseNumber: 'Case 01',
    title: 'The Rising Wage Where Every Department Took a Cut',
    domain: 'Corporate Behaviour · Aggregation Paradox',
    difficulty: 'Intermediate',
    provenance: 'Illustrative Simulation',
    briefing:
      'Northstar Logistics proudly reported that average hourly pay across the firm rose from $31.20 in 2022 to $34.80 in 2025 (+11.5%). Yet employee union representatives presented payroll audits showing that median and mean pay fell inside EVERY single job classification. Both spreadsheets audited cleanly with zero arithmetic errors. How is this mathematically possible?',
    anomalyHeadline: 'Company-wide average pay rose +11.5% while both divisions declined.',
    anomalyFigure: '+$3.60 / hr',
    unit: '$',
    yDomain: [0, 55],
    chartStates: {
      initial: {
        chartTitle: 'Reported Company-Wide Average Hourly Pay (2022 vs. 2025)',
        chartSubtitle: 'Aggregate payroll divided by total hours shows an unmistakable +11.5% climb.',
        bars: [
          { label: 'All Employees (Aggregate)', seriesA: 31.2, seriesB: 34.8, seriesALabel: '2022', seriesBLabel: '2025' },
        ],
      },
      clue1: {
        chartTitle: 'Disaggregated by Division: Both Divisions Fell',
        chartSubtitle: 'Splitting the payroll into Warehouse Operations and Software Engineering reverses the sign.',
        bars: [
          { label: 'Warehouse Operations', seriesA: 24.0, seriesB: 22.8, seriesALabel: '2022', seriesBLabel: '2025', note: '-5.0%' },
          { label: 'Software & Analytics', seriesA: 48.0, seriesB: 46.8, seriesALabel: '2022', seriesBLabel: '2025', note: '-2.5%' },
        ],
      },
      clue2: {
        chartTitle: 'Headcount Composition Shift (% of Workforce)',
        chartSubtitle: 'Between 2022 and 2025, automated hubs cut warehouse headcount while engineering expanded.',
        bars: [
          { label: 'Warehouse Share (%)', seriesA: 70, seriesB: 50, seriesALabel: '2022', seriesBLabel: '2025' },
          { label: 'Engineering Share (%)', seriesA: 30, seriesB: 50, seriesALabel: '2022', seriesBLabel: '2025' },
        ],
      },
      clue3: {
        chartTitle: 'Fixed-Weight (2022 Mix) vs. Reported Aggregate Pay',
        chartSubtitle: 'Holding 2022 headcount weights constant reveals a genuine -3.8% underlying pay decline.',
        bars: [
          { label: 'Reported Aggregate', seriesA: 31.2, seriesB: 34.8, seriesALabel: '2022', seriesBLabel: '2025', note: '+11.5%' },
          { label: 'Mix-Adjusted (2022 Weights)', seriesA: 31.2, seriesB: 30.0, seriesALabel: '2022', seriesBLabel: '2025', note: '-3.8%' },
        ],
      },
    },
    evidenceTable: {
      caption: 'Audited Payroll Summary by Division (Illustrative Simulation)',
      headers: ['Division', '2022 Staff', '2022 Avg Pay', '2025 Staff', '2025 Avg Pay'],
      rows: [
        ['Warehouse Operations', 700, '$24.00', 500, '$22.80'],
        ['Software & Analytics', 300, '$48.00', 500, '$46.80'],
        ['Total / Weighted Avg', 1000, '$31.20', 1000, '$34.80'],
      ],
    },
    clues: [
      {
        id: 'c1',
        label: 'Clue 1: Audit Divisions',
        title: 'Both job groups experienced pay cuts',
        insight: 'Warehouse average fell from $24.00 to $22.80 (-5.0%), and Software Engineering fell from $48.00 to $46.80 (-2.5%).',
        chartMode: 'clue1',
      },
      {
        id: 'c2',
        label: 'Clue 2: Check Headcount Mix',
        title: 'Workforce weights shifted dramatically',
        insight: 'The high-paid Engineering division grew from 30% of staff to 50%, while lower-paid Warehouse staff shrank from 70% to 50%.',
        chartMode: 'clue2',
      },
      {
        id: 'c3',
        label: 'Clue 3: Hold Composition Constant',
        title: 'Laspeyres fixed-weight index flips the conclusion',
        insight: 'Applying 2022 division weights (70/30) to 2025 wages yields $30.00/hr — proving the +$3.60 headline gain is 100% compositional.',
        chartMode: 'clue3',
      },
    ],
    hypotheses: [
      {
        id: 'h1',
        label: 'Accounting Error in Overtime Allocation',
        description: 'Executive bonuses or overtime hours were accidentally double-counted in the 2025 aggregate numerator.',
        isCorrect: false,
        feedback: 'Both spreadsheets audited cleanly: (500 × $22.80 + 500 × $46.80) / 1000 equals $34.80 exactly.',
      },
      {
        id: 'h2',
        label: 'Simpson’s Paradox via Workforce Compositional Shift',
        description: 'Shifting headcount weight toward the higher-paid division raised the blended average even as every individual group’s wage fell.',
        isCorrect: true,
        feedback: 'Exactly right. Because the weighting variable (headcount share) moved strongly toward the higher-base category, the weighted aggregate reversed the trend of every subgroup.',
      },
      {
        id: 'h3',
        label: 'Inflation Deflator Mismatch',
        description: 'The 2022 figures were reported in real dollars while 2025 figures were reported in nominal dollars.',
        isCorrect: false,
        feedback: 'Nominal vs. real scaling would affect both the divisional and aggregate averages in the same direction — it cannot reverse the sign.',
      },
      {
        id: 'h4',
        label: 'Outlier Distortion from C-Suite Pay',
        description: 'A single executive grant lifted the company mean while leaving divisional medians untouched.',
        isCorrect: false,
        feedback: 'Even divisional means (not just medians) declined; the table shows no outlier division — only a weighting shift.',
      },
    ],
    resolution: {
      conceptName: 'Simpson’s Paradox (Compositional Effect)',
      summary:
        'A trend that appears consistently within every disaggregated subgroup can vanish or completely reverse when the groups are combined with shifting weights.',
      mathematicalIntuition:
        'In 2022: (0.70 × 24.00) + (0.30 × 48.00) = $31.20. In 2025: (0.50 × 22.80) + (0.50 × 46.80) = $34.80. The +$4.80 gain from moving 20% of headcount into the higher-paid tier overwhelmed the -$1.20 wage cut across both tiers.',
      realWorldPrecedent:
        'During Q2 2020 in the United States, Bureau of Labor Statistics headline average hourly earnings spiked +4.7% in a single month — not because workers received raises, but because pandemic layoffs disproportionately removed lower-wage hospitality and retail workers from the denominator.',
    },
  },
  {
    id: 'case-survivorship',
    caseNumber: 'Case 02',
    title: 'The Miraculous Decade of Active Equity Managers',
    domain: 'Financial Markets · Sampling Truncation',
    difficulty: 'Intermediate',
    provenance: 'Illustrative Simulation',
    briefing:
      'An industry brochure examines all 120 actively managed equity funds currently listed in its 2015–2025 database and reports an impressive 9.8% annualized return — beating the passive benchmark’s 8.6% by 1.2 percentage points per year. Yet pension plans that invested equally across active funds in 2015 earned only 7.3%. Where did the missing 2.5% per year go?',
    anomalyHeadline: 'Database of active funds beats the index by +1.2%/yr, yet actual 2015 investors lagged by -1.3%/yr.',
    anomalyFigure: '2.5% / yr gap',
    unit: '%',
    yDomain: [0, 12],
    chartStates: {
      initial: {
        chartTitle: 'Reported 10-Year Annualized Return: Active Database vs. Index',
        chartSubtitle: 'Looking exclusively at funds active in 2025 suggests strong active outperformance.',
        bars: [
          { label: 'Active Funds in 2025 DB', seriesA: 9.8, seriesB: 8.6, seriesALabel: 'Active DB', seriesBLabel: 'Index Benchmark', note: '+1.2% alpha' },
        ],
      },
      clue1: {
        chartTitle: 'Fund Roster Count: 2015 Cohort vs. 2025 Survivors',
        chartSubtitle: 'Of 210 active funds operating in January 2015, 90 were liquidated or merged before 2025.',
        bars: [
          { label: '2015 Cohort (Scaled /20)', seriesA: 10.5, seriesB: 6.0, seriesALabel: 'Started (210)', seriesBLabel: 'Survived (120)', note: '43% attrition' },
        ],
      },
      clue2: {
        chartTitle: 'Performance Before Closure: Liquidated vs. Surviving Funds',
        chartSubtitle: 'Funds deleted from the database averaged just 3.9% annualized prior to liquidation.',
        bars: [
          { label: 'Surviving Funds (n=120)', seriesA: 9.8, seriesB: 8.6, seriesALabel: 'Group Return', seriesBLabel: 'Index' },
          { label: 'Closed/Merged Funds (n=90)', seriesA: 3.9, seriesB: 8.6, seriesALabel: 'Pre-Closure', seriesBLabel: 'Index', note: 'Omitted from DB' },
        ],
      },
      clue3: {
        chartTitle: 'True Full-Cohort Return vs. Survivor-Only Database',
        chartSubtitle: 'Restoring the 90 dead funds drags the true 2015 investor return down to 7.3% — trailing the index.',
        bars: [
          { label: 'Survivor-Only Brochure', seriesA: 9.8, seriesB: 8.6, seriesALabel: 'Active', seriesBLabel: 'Index' },
          { label: 'Full 2015 Cohort (n=210)', seriesA: 7.3, seriesB: 8.6, seriesALabel: 'True Active', seriesBLabel: 'Index', note: '-1.3% lag' },
        ],
      },
    },
    evidenceTable: {
      caption: 'Active Fund Cohort Attrition Audit, 2015–2025 (Illustrative Simulation)',
      headers: ['Cohort Segment', 'Fund Count', 'Share of 2015 Cohort', 'Annualized Return', 'In 2025 Brochure?'],
      rows: [
        ['Surviving Funds', 120, '57.1%', '9.8%', 'Yes'],
        ['Merged / Liquidated Funds', 90, '42.9%', '3.9%', 'No (Purged)'],
        ['All 2015 Funds Combined', 210, '100.0%', '7.3%', 'Benchmark: 8.6%'],
      ],
    },
    clues: [
      {
        id: 'c1',
        label: 'Clue 1: Inspect Historical Roster',
        title: '43% of the 2015 funds vanished',
        insight: 'Checking regulatory filings from January 2015 reveals 210 active funds originally existed — 90 are missing from the 2025 query.',
        chartMode: 'clue1',
      },
      {
        id: 'c2',
        label: 'Clue 2: Audit Closed Funds',
        title: 'Closed funds were severe underperformers',
        insight: 'Asset managers routinely merge poorly performing funds into winning flagship funds, erasing their bad track records from live screens.',
        chartMode: 'clue2',
      },
      {
        id: 'c3',
        label: 'Clue 3: Reconstruct Full Cohort',
        title: 'Re-weighting all 210 funds flips alpha negative',
        insight: '(0.571 × 9.8%) + (0.429 × 3.9%) = 7.27%, matching actual pension investor experience and trailing the 8.6% benchmark.',
        chartMode: 'clue3',
      },
    ],
    hypotheses: [
      {
        id: 'h1',
        label: 'Survivorship Bias in Fund Databases',
        description: 'Liquidated and merged underperforming funds were excluded from the 2025 sample, artificially inflating the historical average.',
        isCorrect: true,
        feedback: 'Correct. Conditioning a historical average on entities that survived to the end date systematically removes the left tail of the performance distribution.',
      },
      {
        id: 'h2',
        label: 'Look-Ahead Leakage in Benchmark Dates',
        description: 'The passive index used calendar-year dates while active funds used fiscal-year dates.',
        isCorrect: false,
        feedback: 'Small calendar offsets cannot generate a persistent 2.5 percentage-point annualized gap over ten years.',
      },
      {
        id: 'h3',
        label: 'High Management Fees Excluded from Both',
        description: 'Active fees averaged 2.5% per year and were omitted from the database.',
        isCorrect: false,
        feedback: 'Standard institutional equity mutual fund expense ratios average 0.6%–0.9%, far below 2.5%, and the missing funds already explain the exact gap.',
      },
      {
        id: 'h4',
        label: 'Small-Cap Liquidity Premium',
        description: 'Active funds tilted toward illiquid stocks that could not be traded by pension funds.',
        isCorrect: false,
        feedback: 'The attrition audit accounts for the entire 2.5-point gap directly via the 90 closed funds.',
      },
    ],
    resolution: {
      conceptName: 'Survivorship Bias',
      summary:
        'Evaluating a population using only members that passed a survival threshold systematically overstates expected outcomes because failures disappear from the visible record.',
      mathematicalIntuition:
        'E[Return | Survived] ≫ E[Return]. Whenever closure probability correlates negatively with past returns, truncating dead funds creates upward bias proportional to both the attrition rate and the performance gap of closed funds.',
      realWorldPrecedent:
        'S&P Dow Jones SPIVA scorecards document that roughly 40%–50% of U.S. active equity funds are merged or liquidated over any 15-year window, creating ~1.0–1.6% annual survivorship inflation in unadjusted databases.',
    },
  },
  {
    id: 'case-confounding',
    caseNumber: 'Case 03',
    title: 'Why the Premier Research Hospital Has Double the Mortality Rate',
    domain: 'Public Policy · Confounding & Selection',
    difficulty: 'Intermediate',
    provenance: 'Illustrative Simulation',
    briefing:
      'A municipal transparency portal publishes raw 30-day surgical mortality rates for two hospitals. St. Jude Regional Teaching Hospital shows a 6.4% mortality rate, while Pinecrest Community Clinic posts just 2.8%. Local commentators demand an immediate investigation into St. Jude. Before publishing the headline, inspect the clinical registry.',
    anomalyHeadline: 'Flagship research hospital shows 2.3× higher raw mortality than a small community clinic.',
    anomalyFigure: '6.4% vs. 2.8%',
    unit: '%',
    yDomain: [0, 14],
    chartStates: {
      initial: {
        chartTitle: 'Unadjusted 30-Day Surgical Mortality Rate (%)',
        chartSubtitle: 'Raw aggregate hospital figures make the flagship teaching hospital look far more dangerous.',
        bars: [
          { label: 'All Surgical Patients', seriesA: 6.4, seriesB: 2.8, seriesALabel: 'St. Jude Teaching', seriesBLabel: 'Pinecrest Clinic', note: '2.3× higher' },
        ],
      },
      clue1: {
        chartTitle: 'Patient Acuity Mix (% High-Risk Trauma / Complex Cases)',
        chartSubtitle: 'St. Jude receives regional trauma transfers; 70% of its caseload is high-risk vs. 15% at Pinecrest.',
        bars: [
          { label: 'High-Risk Share (÷10)', seriesA: 7.0, seriesB: 1.5, seriesALabel: 'St. Jude (70%)', seriesBLabel: 'Pinecrest (15%)' },
          { label: 'Low-Risk Share (÷10)', seriesA: 3.0, seriesB: 8.5, seriesALabel: 'St. Jude (30%)', seriesBLabel: 'Pinecrest (85%)' },
        ],
      },
      clue2: {
        chartTitle: 'Mortality Stratified by Pre-Operative Severity Tier (%)',
        chartSubtitle: 'Within BOTH low-risk and high-risk patient groups, St. Jude actually achieves lower mortality.',
        bars: [
          { label: 'Low-Risk Procedures', seriesA: 0.8, seriesB: 1.2, seriesALabel: 'St. Jude', seriesBLabel: 'Pinecrest', note: 'St. Jude better' },
          { label: 'High-Risk / Trauma', seriesA: 8.8, seriesB: 11.9, seriesALabel: 'St. Jude', seriesBLabel: 'Pinecrest', note: 'St. Jude better' },
        ],
      },
      clue3: {
        chartTitle: 'Risk-Adjusted Standardized Mortality Rate (%)',
        chartSubtitle: 'Evaluating both hospitals on an identical regional case mix reverses the performance ranking completely.',
        bars: [
          { label: 'Raw Unadjusted Rate', seriesA: 6.4, seriesB: 2.8, seriesALabel: 'St. Jude', seriesBLabel: 'Pinecrest' },
          { label: 'Risk-Adjusted Rate', seriesA: 4.0, seriesB: 5.5, seriesALabel: 'St. Jude', seriesBLabel: 'Pinecrest', note: 'Ranking flips' },
        ],
      },
    },
    evidenceTable: {
      caption: 'Surgical Registry Stratified by Patient Risk Tier (Illustrative Simulation)',
      headers: ['Risk Tier', 'St. Jude Cases', 'St. Jude Mortality', 'Pinecrest Cases', 'Pinecrest Mortality'],
      rows: [
        ['Low-Risk Elective', 300, '0.8%', 850, '1.2%'],
        ['High-Risk / Complex', 700, '8.8%', 150, '11.9%'],
        ['Unadjusted Aggregate', 1000, '6.4%', 1000, '2.8%'],
      ],
    },
    clues: [
      {
        id: 'c1',
        label: 'Clue 1: Inspect Intake Referrals',
        title: 'Severely ill patients are routed to St. Jude',
        insight: '70% of St. Jude’s surgeries are complex high-risk referrals, whereas 85% of Pinecrest’s surgeries are low-risk elective procedures.',
        chartMode: 'clue1',
      },
      {
        id: 'c2',
        label: 'Clue 2: Stratify by Severity',
        title: 'St. Jude outperforms in every severity stratum',
        insight: 'For low-risk cases: 0.8% vs 1.2%. For high-risk cases: 8.8% vs 11.9%. A patient of any risk level has better survival odds at St. Jude.',
        chartMode: 'clue2',
      },
      {
        id: 'c3',
        label: 'Clue 3: Risk-Standardize',
        title: 'Standardized mortality flips the leaderboard',
        insight: 'Applying a common 40% high-risk / 60% low-risk regional benchmark gives St. Jude 4.0% vs. Pinecrest’s 5.5%.',
        chartMode: 'clue3',
      },
    ],
    hypotheses: [
      {
        id: 'h1',
        label: 'Case-Mix Confounding (Severity Selection Bias)',
        description: 'Patient severity confounds hospital choice: the teaching hospital treats far sicker patients, masking superior risk-adjusted clinical care.',
        isCorrect: true,
        feedback: 'Spot on. Patient acuity acts as a classic confounder that causes raw hospital league tables to penalize institutions that accept the hardest cases.',
      },
      {
        id: 'h2',
        label: 'Post-Discharge Reporting Lag',
        description: 'Pinecrest fails to record deaths occurring after day 14.',
        isCorrect: false,
        feedback: 'Both hospitals report on the same standardized 30-day civil registry; the stratified table explains the full discrepancy without missing deaths.',
      },
      {
        id: 'h3',
        label: 'Hospital-Acquired Infection Outbreak',
        description: 'Higher patient density at St. Jude doubled post-operative mortality.',
        isCorrect: false,
        feedback: 'If hospital-acquired infections drove the gap, mortality would be elevated within the low-risk and high-risk strata too — yet St. Jude is lower in both.',
      },
      {
        id: 'h4',
        label: 'Small-Sample Noise',
        description: 'With 1,000 cases per hospital, random variation produced a 3.6-point difference.',
        isCorrect: false,
        feedback: 'At n=1,000 per hospital, a 6.4% vs 2.8% gap has a p-value below 0.0002 — it is structural, not random noise.',
      },
    ],
    resolution: {
      conceptName: 'Confounding & Risk-Adjustment Bias',
      summary:
        'When an unobserved or unadjusted variable (baseline severity) drives both assignment to an institution and the outcome, raw institutional rankings become actively misleading.',
      mathematicalIntuition:
        'Publishing unadjusted outcome scorecards creates perverse incentives ("cream-skimming"): surgeons and clinics can boost their raw rankings by refusing high-risk patients rather than improving clinical skill.',
      realWorldPrecedent:
        'When New York State first published cardiac surgeon mortality report cards in the 1990s, economists Dranove et al. (2003, JPE) documented measurable avoidance of severely ill patients until robust risk-adjustment algorithms were adopted.',
    },
  },
  {
    id: 'case-spurious',
    caseNumber: 'Case 04',
    title: 'The r = 0.91 Correlation Between Port Cranes and University Tuition',
    domain: 'Macroeconomics · Non-Stationary Time Series',
    difficulty: 'Advanced',
    provenance: 'Illustrative Simulation',
    briefing:
      'A quantitative newsletter uncovers an astonishing Pearson correlation of r = 0.91 (p < 0.0001) between Annual European Container Port Throughput and Average U.S. Private University Tuition from 2000 to 2024, proposing a sweeping theory about "globalized capital inflating credential rents." Before accepting the theory, test the time series.',
    anomalyHeadline: 'Raw levels correlate at r = 0.91 across 25 years — yet year-over-year changes show near-zero link.',
    anomalyFigure: 'r = 0.91 → 0.06',
    unit: 'idx',
    yDomain: [80, 260],
    chartStates: {
      initial: {
        chartTitle: 'Raw Indexed Levels (2000 = 100): Correlation r = 0.91',
        chartSubtitle: 'Plotted in cumulative levels, both series march steadily upward together.',
        bars: [
          { label: '2000', seriesA: 100, seriesB: 100, seriesALabel: 'Port Volume Idx', seriesBLabel: 'Tuition Idx' },
          { label: '2006', seriesA: 142, seriesB: 138, seriesALabel: 'Port Volume Idx', seriesBLabel: 'Tuition Idx' },
          { label: '2012', seriesA: 164, seriesB: 179, seriesALabel: 'Port Volume Idx', seriesBLabel: 'Tuition Idx' },
          { label: '2018', seriesA: 205, seriesB: 214, seriesALabel: 'Port Volume Idx', seriesBLabel: 'Tuition Idx' },
          { label: '2024', seriesA: 228, seriesB: 246, seriesALabel: 'Port Volume Idx', seriesBLabel: 'Tuition Idx' },
        ],
      },
      clue1: {
        chartTitle: 'Testing Annual Growth Rates (First Differences, % YoY)',
        chartSubtitle: 'When port volumes plunged -14% in 2009 and dipped in 2020, tuition kept growing smoothly at +3.5%.',
        bars: [
          { label: '2009 Shock (×10+150)', seriesA: 110, seriesB: 192, seriesALabel: 'Port (-4.0%)', seriesBLabel: 'Tuition (+4.2%)' },
          { label: '2014 Calm (×10+150)', seriesA: 196, seriesB: 185, seriesALabel: 'Port (+4.6%)', seriesBLabel: 'Tuition (+3.5%)' },
          { label: '2020 Shock (×10+150)', seriesA: 122, seriesB: 178, seriesALabel: 'Port (-2.8%)', seriesBLabel: 'Tuition (+2.8%)' },
          { label: '2022 Rebound (×10+150)', seriesA: 218, seriesB: 171, seriesALabel: 'Port (+6.8%)', seriesBLabel: 'Tuition (+2.1%)' },
        ],
      },
      clue2: {
        chartTitle: 'Comparing Correlation Before and After Detrending (×100)',
        chartSubtitle: 'Removing a simple linear time trend collapses Pearson r from 0.91 to 0.06 (statistically indistinguishable from noise).',
        bars: [
          { label: 'Raw Levels (r × 100)', seriesA: 191, seriesB: 100, seriesALabel: 'r = 0.91 (+100)', seriesBLabel: 'Zero Baseline' },
          { label: 'First Differences (r × 100)', seriesA: 106, seriesB: 100, seriesALabel: 'r = 0.06 (+100)', seriesBLabel: 'Zero Baseline' },
        ],
      },
      clue3: {
        chartTitle: 'Simulated Random Walks With Drift Also Hit r > 0.85',
        chartSubtitle: 'Any two unrelated quantities that grow ~3–4% per year naturally produce r > 0.90 in levels.',
        bars: [
          { label: 'Observed Pair (r×100+100)', seriesA: 191, seriesB: 106, seriesALabel: 'Levels (0.91)', seriesBLabel: 'Changes (0.06)' },
          { label: 'Unrelated Drifts (r×100+100)', seriesA: 194, seriesB: 102, seriesALabel: 'Levels (0.94)', seriesBLabel: 'Changes (0.02)' },
        ],
      },
    },
    evidenceTable: {
      caption: 'Diagnostic Time-Series Tests (Illustrative Simulation, N = 25 Annual Observations)',
      headers: ['Specification', 'Pearson r', 'R²', 'p-value', 'Interpretation'],
      rows: [
        ['Raw Levels (Y_t vs X_t)', '0.91', '0.83', '< 0.0001', 'Misleadingly significant'],
        ['Linear-Detrended Residuals', '0.11', '0.01', '0.60', 'No structural link'],
        ['Year-over-Year Growth (Δ%Y vs Δ%X)', '0.06', '0.004', '0.78', 'Pure common time drift'],
      ],
    },
    clues: [
      {
        id: 'c1',
        label: 'Clue 1: Inspect Crisis Years',
        title: 'Shocks to ports never move tuition',
        insight: 'When maritime trade contracted sharply in 2009 and 2020, university tuition continued its steady 3–4% upward drift unbothered.',
        chartMode: 'clue1',
      },
      {
        id: 'c2',
        label: 'Clue 2: Run First Differences',
        title: 'Correlation collapses from 0.91 to 0.06',
        insight: 'Regressing annual percentage changes instead of cumulative levels eliminates the shared time trend and reveals R² = 0.004.',
        chartMode: 'clue2',
      },
      {
        id: 'c3',
        label: 'Clue 3: Check Non-Stationarity',
        title: 'Two independent upward drifts always correlate',
        insight: 'Granger & Newbold (1974) proved that regressing two non-stationary trending series yields high R² and tiny p-values by pure mathematics.',
        chartMode: 'clue3',
      },
    ],
    hypotheses: [
      {
        id: 'h1',
        label: 'Spurious Regression of Non-Stationary Trending Series',
        description: 'Both variables drift upward over time independently; correlating cumulative levels picks up calendar time rather than an economic mechanism.',
        isCorrect: true,
        feedback: 'Exact diagnosis. Without differencing or cointegration testing, any two growing macroeconomic series will produce illusory r > 0.90 correlations.',
      },
      {
        id: 'h2',
        label: 'Reverse Causality from Universities to Shipping',
        description: 'Higher U.S. tuition increased demand for imported European goods.',
        isCorrect: false,
        feedback: 'If a causal channel ran in either direction, shocks to one series would appear in the first-differenced growth rates of the other.',
      },
      {
        id: 'h3',
        label: 'Measurement Error in Currency Conversion',
        description: 'Euro-to-dollar exchange fluctuations artificially aligned the series.',
        isCorrect: false,
        feedback: 'Port volume is measured in physical containers (TEUs), not currency — currency noise does not drive the shared upward trend.',
      },
      {
        id: 'h4',
        label: 'Seasonal Quarter-End Clustering',
        description: 'Both shipping and tuition bills peak in September.',
        isCorrect: false,
        feedback: 'The dataset is annual (one observation per year), so within-year seasonality cannot explain the 25-year level correlation.',
      },
    ],
    resolution: {
      conceptName: 'Spurious Regression (Non-Stationary Trends)',
      summary:
        'Standard correlation and t-statistics assume stationary data with constant means. When two unrelated series share upward drift (inflation, population growth, or GDP expansion), level correlations routinely exceed 0.90.',
      mathematicalIntuition:
        'If X_t = α + β·t + ε_t and Y_t = γ + δ·t + η_t, then Corr(X_t, Y_t) → 1 as T grows, even when Cov(ε_t, η_t) = 0. Always inspect first differences (ΔX_t vs ΔY_t) or test formally for cointegration.',
      realWorldPrecedent:
        'Financial macro newsletters frequently overlay two trending balance-sheet levels (such as central bank assets and equity indices) on dual axes without differencing, mistaking shared nominal growth for tight mechanical causation.',
    },
  },
];
