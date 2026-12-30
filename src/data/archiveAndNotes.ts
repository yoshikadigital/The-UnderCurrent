import { ArchiveEntry, ResearchNote } from '../types';

export interface StatDiscovery {
  id: string;
  figure: string;
  headline: string;
  explanation: string;
  sourceLabel: string;
  provenance: 'Public Data' | 'Illustrative Simulation';
  targetRoute: 'article' | 'notes' | 'detective' | 'discrepancy';
  targetId?: string;
}

export const FRONT_PAGE_DISCOVERIES: StatDiscovery[] = [
  {
    id: 'disc-1',
    figure: '54 / 500',
    headline: 'Effective breadth inside the S&P 500',
    explanation:
      'Measured by inverse Herfindahl concentration, owning all 500 cap-weighted equities in 2024 delivers the diversification equivalent of just 54 equal-weight stocks.',
    sourceLabel: 'Investigation 013 · S&P Dow Jones Benchmarks',
    provenance: 'Public Data',
    targetRoute: 'article',
    targetId: 'equity-index-concentration-passive-flows',
  },
  {
    id: 'disc-2',
    figure: '135,000',
    headline: 'Annual Tokyo housing starts vs. all of England',
    explanation:
      'Greater Tokyo regularly permits more new dwellings each year than the entirety of England — anchoring Japan’s price-to-income ratio below its 2000 level.',
    sourceLabel: 'Investigation 012 · OECD & Japan MLIT',
    provenance: 'Public Data',
    targetRoute: 'article',
    targetId: 'metropolitan-housing-supply-elasticity',
  },
  {
    id: 'disc-3',
    figure: '+4.7%',
    headline: 'The pandemic wage spike that wasn’t a raise',
    explanation:
      'U.S. average hourly pay jumped sharply in April 2020 purely through Simpson’s Paradox as low-wage service workers dropped out of the payroll denominator.',
    sourceLabel: 'Case 01 · The Statistical Detective',
    provenance: 'Public Data',
    targetRoute: 'detective',
    targetId: 'case-simpson',
  },
  {
    id: 'disc-4',
    figure: '18.1 pts',
    headline: 'How much price-index choice shifts the wage gap',
    explanation:
      'Deflating output by the GDP deflator and wages by CPI accounts for roughly a third of the widely cited U.S. productivity–pay divergence since 1975.',
    sourceLabel: 'Investigation 014 · BLS / OECD',
    provenance: 'Public Data',
    targetRoute: 'article',
    targetId: 'productivity-compensation-decoupling',
  },
];

export const RESEARCH_NOTES: ResearchNote[] = [
  {
    id: 'note-01',
    number: 'Note 042',
    title: 'Why Median Home Buyer Age Jumped Nine Years in a Single Decade',
    category: 'Public Policy',
    date: 'December 2026',
    readTime: '3 min read',
    provenance: 'Public Data',
    summary:
      'When mortgage rates rise sharply after a low-rate decade, existing owners stay locked in — shifting the composition of active buyers dramatically older.',
    body: [
      'Annual housing transaction surveys show the median age of U.S. home buyers rising from 44 in 2015 to 56 in 2024, while first-time buyer share sank to a historic trough of 24%. Headlines often frame this exclusively as generational immobility.',
      'A second compositional force operates simultaneously: the mortgage lock-in effect. Roughly 60% of existing U.S. mortgage holders carry fixed rates below 4.5%. When market rates climbed near 7%, middle-aged trade-up buyers froze in place, leaving cash-heavy older retirees as a disproportionately large slice of the shrunken transaction pool.',
      'In other words, transaction averages during low-volume freezes capture who can still transact without financing — not simply how much older every aspiring buyer became.'
    ],
    openQuestion:
      'Once 30-year mortgage spreads normalize by 150 bps, how much of the buyer-age surge reverses purely through unlocked trade-up supply?',
    sourceNote: 'Based on National Association of Realtors (NAR) Profile of Home Buyers and Sellers historical medians (2014–2024).',
    metricHighlight: { value: '44 → 56 yrs', label: 'Median U.S. Buyer Age (2015–2024)' },
    miniSeries: [
      { label: '2015', value: 44 },
      { label: '2017', value: 45 },
      { label: '2019', value: 47 },
      { label: '2021', value: 45 },
      { label: '2023', value: 49 },
      { label: '2024', value: 56, highlight: true },
    ],
    miniSeriesUnit: ' yrs',
    tags: ['Housing', 'Selection Effects', 'Monetary Policy'],
  },
  {
    id: 'note-02',
    number: 'Note 041',
    title: 'The Strange Persistence of Round-Number Clustering in Corporate Earnings',
    category: 'Corporate Behaviour',
    date: 'November 2026',
    readTime: '4 min read',
    provenance: 'Illustrative Simulation',
    summary:
      'Histogram audits of quarterly EPS surprises show a sharp discontinuity just above zero: firms beat consensus by $0.01 nearly three times more often than they miss by $0.01.',
    body: [
      'In an unmanipulated forecasting world, consensus analyst earnings estimates should produce a smooth, roughly symmetric bell curve of small misses and small beats around $0.00.',
      'Instead, decades of empirical accounting research (Burgstahler & Dichev 1997; Degeorge et al. 1999) document an unmistakable cliff directly below zero. Misses of one cent are suspiciously scarce; beats of one to two cents spike sharply above the smooth density curve.',
      'Two mechanisms generate the cliff: downward expectation management ("walking down" analyst guidance ahead of earnings) and minor accruals timing on the final days of the quarter.'
    ],
    openQuestion:
      'Have algorithmic earnings-call parsers reduced the stock-price penalty for a $0.01 miss — or sharpened it?',
    sourceNote: 'Illustrative frequency profile calibrated to classic Burgstahler & Dichev (1997) EPS surprise discontinuity literature.',
    metricHighlight: { value: '2.9×', label: '+$0.01 Beats vs. -$0.01 Misses' },
    miniSeries: [
      { label: '-3¢', value: 6.2 },
      { label: '-2¢', value: 5.8 },
      { label: '-1¢', value: 4.9 },
      { label: '0¢', value: 13.4, highlight: true },
      { label: '+1¢', value: 14.2, highlight: true },
      { label: '+2¢', value: 11.1 },
    ],
    miniSeriesUnit: '%',
    tags: ['Corporate Governance', 'Discontinuity', 'Accounting'],
  },
  {
    id: 'note-03',
    number: 'Note 040',
    title: 'Why CPI Shelter Lags Real-Time Market Rents by Twelve Months',
    category: 'Financial Markets',
    date: 'October 2026',
    readTime: '3 min read',
    provenance: 'Public Data',
    summary:
      'Official inflation indices sample all existing leases rather than newly signed leases — creating a predictable year-long mechanical echo during inflation turning points.',
    body: [
      'During 2023 and 2024, private market rent indices cooled toward 2%–3% annual growth while official U.S. CPI Shelter remained stubbornly above 5%. Commentators accused statistical agencies of distortion.',
      'In reality, the divergence is intentional index design. Private indices measure newly signed vacant-unit leases (roughly 10% of renters each year), whereas BLS Rent of Primary Residence tracks the average rent paid across all continuing and renewing leases — sampled on a six-month rotating panel.',
      'Because existing leases reprice gradually upon renewal, CPI shelter acts as a 12-month moving average of market rents: understating inflation when rents surge in 2021, and overstating it when rents cool in 2023–2024.'
    ],
    openQuestion:
      'Should central banks weight a new-tenant rent sub-index more heavily when setting forward-looking policy rates?',
    sourceNote: 'Summarized from Federal Reserve Bank of Cleveland & BLS New Tenant Rent Index (NTR) methodology (2022–2024).',
    metricHighlight: { value: '~12 mos', label: 'Official CPI Shelter Lag vs. New Leases' },
    miniSeries: [
      { label: '2021', value: 3.1 },
      { label: '2022', value: 6.2 },
      { label: '2023', value: 7.4, highlight: true },
      { label: '2024', value: 5.1 },
      { label: '2025*', value: 3.4 },
    ],
    miniSeriesUnit: '%',
    tags: ['Inflation', 'Measurement', 'Central Banks'],
  },
  {
    id: 'note-04',
    number: 'Note 039',
    title: 'Tipping Prompts and the Anchoring Shift from 15% to 20%',
    category: 'Behavioural Economics',
    date: 'September 2026',
    readTime: '3 min read',
    provenance: 'Illustrative Simulation',
    summary:
      'Replacing a blank tip line with pre-set tablet buttons [18% | 20% | 25%] alters social reference points — raising average tips even when custom entry remains two taps away.',
    body: [
      'Digital point-of-sale tablets transformed tipping from an unprompted mental calculation into a menu choice with an explicit middle option. In behavioural experiments, consumers display strong "extremeness aversion," gravitating toward the middle preset button as a proxy for the social norm.',
      'When preset arrays shift upward from [10% | 15% | 20%] to [18% | 20% | 25%], average tip rates jump sharply for small counter purchases, though a measurable minority react with "tip fatigue" and hit Custom → 0% at higher rates than before.'
    ],
    openQuestion:
      'At what preset threshold does extremeness aversion break down and trigger higher opt-out (0% tip) backlash?',
    sourceNote: 'Illustrative choice-architecture pattern informed by Haggag & Paci (2014, AEJ: Applied) NYC taxi tip default research.',
    metricHighlight: { value: '+4.4 pp', label: 'Mean Tip Lift Under Higher Presets' },
    miniSeries: [
      { label: 'Blank Line', value: 14.2 },
      { label: '15/18/20', value: 17.6 },
      { label: '18/20/25', value: 18.6, highlight: true },
      { label: '20/25/30', value: 17.1 },
    ],
    miniSeriesUnit: '%',
    tags: ['Anchoring', 'Choice Architecture', 'Retail'],
  },
  {
    id: 'note-05',
    number: 'Note 038',
    title: 'Container Freight Volatility Without Inflation Pass-Through',
    category: 'International Economics',
    date: 'August 2026',
    readTime: '3 min read',
    provenance: 'Public Data',
    summary:
      'When Red Sea rerouting tripled spot container rates in early 2024, consumer goods inflation barely flinched — exposing how small ocean freight is inside final retail price.',
    body: [
      'Spot container shipping benchmarks from Shanghai to Rotterdam jumped from roughly $1,200 per 40-foot box in late 2023 to over $4,500 in mid-2024 following Red Sea diversions. Many analysts braced for a repeat of 2021 goods inflation.',
      'It never materialized. A 40-foot container carries roughly 8,000 pairs of athletic shoes or 2,500 mid-range laptops. Even a $3,500 freight surcharge adds less than $0.45 per pair of shoes — under 0.5% of retail shelf price. In 2021, goods inflation was driven by port bottlenecks plus simultaneous fiscal demand surges, not ocean freight bills alone.'
    ],
    openQuestion:
      'Which low-value-to-volume product categories (furniture, appliances, bulk paper) remain genuinely elastic to maritime surcharges?',
    sourceNote: 'Based on Drewry World Container Index benchmarks and IMF maritime pass-through estimates (2022–2024).',
    metricHighlight: { value: '< 0.4%', label: 'Ocean Freight Share of Apparel Retail Price' },
    miniSeries: [
      { label: '2019', value: 1.4 },
      { label: '2021', value: 9.8, highlight: true },
      { label: '2023', value: 1.5 },
      { label: '2024', value: 4.6 },
    ],
    miniSeriesUnit: 'k $',
    tags: ['Maritime Trade', 'Inflation', 'Supply Chains'],
  },
  {
    id: 'note-06',
    number: 'Note 037',
    title: 'Benford’s Law as a First-Pass Audit of Public Fiscal Tables',
    category: 'Economic Inequality',
    date: 'July 2026',
    readTime: '4 min read',
    provenance: 'Public Data',
    summary:
      'In naturally spanning financial datasets, roughly 30.1% of numbers begin with the digit 1 and only 4.6% begin with 9 — making fabricated flat distributions stand out immediately.',
    body: [
      'Human intuition assumes leading digits in large accounting ledgers should appear roughly uniformly (11.1% each for 1 through 9). Yet for scale-invariant quantities spanning multiple orders of magnitude — municipal budgets, firm revenues, tax line items — leading digits follow a logarithmic law: P(d) = log₁₀(1 + 1/d).',
      'Statisticians do not use Benford deviations as standalone proof of fraud; institutional thresholds (like $9,999 procurement limits) legitimately distort digit frequencies. Instead, Benford chi-squared screening works as an efficient compass telling investigators which filings deserve deeper manual auditing.'
    ],
    openQuestion:
      'How do statutory reporting cutoffs create predictable "benign" Benford spikes that naive forensic tools misclassify?',
    sourceNote: 'Exact mathematical distribution P(d) = log₁₀(1 + 1/d), Newcomb (1881) & Benford (1938).',
    metricHighlight: { value: '30.1%', label: 'Expected Share of Leading Digit "1"' },
    miniSeries: [
      { label: '1', value: 30.1, highlight: true },
      { label: '2', value: 17.6 },
      { label: '3', value: 12.5 },
      { label: '4', value: 9.7 },
      { label: '5', value: 7.9 },
      { label: '6', value: 6.7 },
      { label: '7', value: 5.8 },
      { label: '8', value: 5.1 },
      { label: '9', value: 4.6 },
    ],
    miniSeriesUnit: '%',
    tags: ['Forensic Statistics', 'Public Finance', 'Methodology'],
  },
];

export const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    id: 'arc-001',
    accessionCode: 'ARC-001',
    title: 'OECD Productivity & Unit Labour Costs Database',
    type: 'Public Datasets',
    source: 'Organisation for Economic Co-operation and Development (OECD)',
    publicationDate: 'Updated 2024',
    coverage: '38 OECD Countries · 1970–2024',
    frequency: 'Annual / Quarterly',
    provenance: 'Public Data',
    description:
      'Harmonized cross-national measures of GDP per hour worked, multifactor productivity, capital services, and compensation per hour across industry classifications.',
    methodologyNote:
      'Uses PPP conversion benchmarks for cross-country level comparisons and chain-linked volume indices for growth decomposition.',
    citationText: 'OECD (2024), OECD Compendium of Productivity Indicators, OECD Publishing, Paris.',
    tags: ['Productivity', 'Labour Share', 'OECD', 'Macroeconomics'],
    samplePreview: {
      filename: 'oecd_productivity_sample.csv',
      headers: ['Country', 'Year', 'Output_Per_Hour_Idx', 'Median_Comp_Idx'],
      rows: [
        ['United States', 2024, 188.4, 147.2],
        ['Germany', 2024, 199.1, 174.6],
        ['Japan', 2024, 218.5, 162.9],
      ],
    },
  },
  {
    id: 'arc-002',
    accessionCode: 'ARC-002',
    title: 'FRED — Federal Reserve Economic Data (St. Louis Fed)',
    type: 'Economic Indicators',
    source: 'Federal Reserve Bank of St. Louis',
    publicationDate: 'Continuous (2024)',
    coverage: '800,000+ U.S. & International Series · 1919–Present',
    frequency: 'Daily / Monthly / Quarterly',
    provenance: 'Public Data',
    description:
      'Primary open-access repository for monetary policy rates, CPI & PCE inflation sub-indices, labour market flows, yield curves, and National Income & Product Accounts (NIPA).',
    methodologyNote:
      'Preserves archival vintage releases via ALFRED, enabling researchers to audit how GDP and payroll figures looked prior to subsequent revisions.',
    citationText: 'Federal Reserve Bank of St. Louis (2024), FRED Economic Data Repository.',
    tags: ['Monetary Policy', 'Inflation', 'Yield Curve', 'United States'],
    samplePreview: {
      filename: 'fred_benchmark_rates_sample.csv',
      headers: ['Year', 'Fed_Funds_Eff_Pct', 'Core_PCE_YoY_Pct', '10Y_Treasury_Pct'],
      rows: [
        [2000, 6.24, 1.8, 6.03],
        [2010, 0.18, 1.3, 3.22],
        [2020, 0.38, 1.4, 0.89],
        [2024, 5.14, 2.8, 4.21],
      ],
    },
  },
  {
    id: 'arc-003',
    accessionCode: 'ARC-003',
    title: 'World Inequality Database (WID.world)',
    type: 'Public Datasets',
    source: 'Paris School of Economics / World Inequality Lab',
    publicationDate: '2024 Release',
    coverage: '170+ Countries · 1820–2024',
    frequency: 'Annual',
    provenance: 'Public Data',
    description:
      'Distributional National Accounts (DINA) combining fiscal tax records, household surveys, and national accounts to track pre-tax and post-tax income and wealth shares.',
    methodologyNote:
      'Reconciles survey under-reporting of top capital incomes by anchoring top fractiles to administrative tax filings and national wealth balances.',
    citationText: 'Chancel, L., Piketty, T., Saez, E. & Zucman, G. (2024), World Inequality Database.',
    tags: ['Inequality', 'Wealth Distribution', 'Tax Records', 'Historical'],
  },
  {
    id: 'arc-004',
    accessionCode: 'ARC-004',
    title: 'OECD Analytical House Price Indicators',
    type: 'Economic Indicators',
    source: 'OECD Statistics and Data Directorate',
    publicationDate: 'Q3 2024',
    coverage: '45 Countries · 1970–2024',
    frequency: 'Quarterly',
    provenance: 'Public Data',
    description:
      'Standardized nominal house prices, real deflated house prices, price-to-rent ratios, and price-to-income affordability indices across advanced and emerging economies.',
    methodologyNote:
      'Seasonally adjusted series indexed to 2015 = 100; incorporates quality-adjusted hedonic and repeat-sales national sub-indices where available.',
    citationText: 'OECD (2024), Analytical House Price Indicators, OECD.Stat.',
    tags: ['Housing', 'Affordability', 'Public Policy', 'Real Estate'],
    samplePreview: {
      filename: 'oecd_housing_affordability_sample.csv',
      headers: ['Country', 'PTI_2000', 'PTI_2012', 'PTI_2022', 'PTI_2024'],
      rows: [
        ['Canada', 100, 152, 198, 184],
        ['Australia', 100, 135, 168, 164],
        ['United Kingdom', 100, 129, 158, 149],
        ['United States', 100, 96, 136, 134],
        ['Japan', 100, 84, 92, 91],
      ],
    },
  },
  {
    id: 'arc-005',
    accessionCode: 'ARC-005',
    title: 'Shiller U.S. Long-Term Equity, Earnings & CAPE Dataset',
    type: 'Financial Statistics',
    source: 'Robert J. Shiller, Yale University Department of Economics',
    publicationDate: 'Updated Monthly (2024)',
    coverage: 'United States · 1871–2024',
    frequency: 'Monthly',
    provenance: 'Public Data',
    description:
      '153-year monthly ledger of S&P Composite prices, dividends, GAAP earnings, CPI, long-term interest rates, and the Cyclically Adjusted Price-to-Earnings (CAPE) ratio.',
    methodologyNote:
      'CAPE divides real equity price by the trailing 10-year average of inflation-adjusted earnings to smooth business-cycle fluctuations.',
    citationText: 'Shiller, R. J. (2024), U.S. Stock Markets 1871–Present and CAPE Ratio, Yale University.',
    tags: ['Equities', 'Valuation', 'Historical', 'Financial Markets'],
  },
  {
    id: 'arc-006',
    accessionCode: 'ARC-006',
    title: 'BIS Total Credit to the Non-Financial Sector',
    type: 'Financial Statistics',
    source: 'Bank for International Settlements (BIS)',
    publicationDate: '2024',
    coverage: '44 Economies · 1940–2024',
    frequency: 'Quarterly',
    provenance: 'Public Data',
    description:
      'Long-run credit-to-GDP ratios broken down by borrower (households, non-financial corporations, general government) and lender type across domestic and cross-border channels.',
    methodologyNote:
      'Captures both bank lending and bond market debt securities at market and nominal value to enable systemic leverage comparisons.',
    citationText: 'Bank for International Settlements (2024), Credit to the Non-Financial Sector Statistics.',
    tags: ['Credit', 'Household Debt', 'Banking', 'Macro-Finance'],
  },
  {
    id: 'arc-007',
    accessionCode: 'ARC-007',
    title: 'Jordà-Schularick-Taylor Macrohistory Database (R6)',
    type: 'Historical Data',
    source: 'Federal Reserve Bank of San Francisco / University of Bonn',
    publicationDate: 'Release 6 (2023)',
    coverage: '18 Advanced Economies · 1870–2020',
    frequency: 'Annual',
    provenance: 'Public Data',
    description:
      'The most comprehensive long-horizon macroeconomic and asset-return dataset available, spanning housing, equities, bonds, bills, banking crises, and credit cycles since 1870.',
    methodologyNote:
      'Includes total real return series (capital gain plus rental/dividend yield) for residential real estate alongside equities across 150 years.',
    citationText: 'Jordà, Ò., Knoll, K., Kuvshinov, D., Schularick, M. & Taylor, A. M. (2019), The Rate of Return on Everything, QJE.',
    tags: ['Macrohistory', 'Asset Returns', 'Financial Crises', 'Long-Run'],
  },
  {
    id: 'arc-008',
    accessionCode: 'ARC-008',
    title: 'Maddison Project Database (MPD 2023)',
    type: 'Historical Data',
    source: 'Groningen Growth and Development Centre (GGDC)',
    publicationDate: '2023',
    coverage: '169 Countries · Year 1 CE–2022',
    frequency: 'Annual / Benchmark Centuries',
    provenance: 'Public Data',
    description:
      'Comparative historical real GDP per capita and population estimates allowing multi-century analysis of divergence, industrialization, and convergence.',
    methodologyNote:
      'Standardized in 2011 international benchmark dollars using multiple historical ICP price benchmarks to minimize Gerschenkron index distortion.',
    citationText: 'Bolt, J. & van Zanden, J. L. (2024), Maddison Style Estimates of the Evolution of the World Economy.',
    tags: ['Economic History', 'GDP', 'Long-Run', 'Development'],
  },
  {
    id: 'arc-009',
    accessionCode: 'ARC-009',
    title: 'In Search of the Origins of Financial Fluctuations: The Inelastic Markets Hypothesis',
    type: 'Research Papers',
    source: 'Xavier Gabaix & Ralph S. J. Koijen (NBER / Harvard / Chicago)',
    publicationDate: '2021',
    coverage: 'U.S. Aggregate Equity Flows · 1993–2019',
    frequency: 'Working Paper / Econometrica',
    provenance: 'Public Data',
    description:
      'Demonstrates via granular instrumental variables that institutional equity mandates are far less price-elastic than classic finance assumes, giving passive flows a ~5× price multiplier.',
    methodologyNote:
      'Uses Granular Instrumental Variables (GIV) exploiting idiosyncratic rebalancing shocks among large institutional funds to isolate demand elasticity.',
    citationText: 'Gabaix, X. & Koijen, R. S. J. (2021), NBER Working Paper No. 28967.',
    tags: ['Passive Flows', 'Asset Pricing', 'Market Microstructure'],
  },
  {
    id: 'arc-010',
    accessionCode: 'ARC-010',
    title: 'The Power of Suggestion: Inertia in 401(k) Participation and Savings Behavior',
    type: 'Research Papers',
    source: 'Brigitte C. Madrian & Dennis F. Shea',
    publicationDate: '2001',
    coverage: 'Large U.S. Corporate Payroll Natural Experiment',
    frequency: 'Quarterly Journal of Economics',
    provenance: 'Public Data',
    description:
      'Foundational empirical investigation proving that switching retirement enrolment from opt-in to automatic enrolment nearly doubles new-hire participation while inducing strong default-rate anchoring.',
    methodologyNote:
      'Compares cohorts hired immediately before and after a single firm’s administrative transition to automatic 3% enrolment.',
    citationText: 'Madrian, B. C. & Shea, D. F. (2001), QJE 116(4), 1149–1187.',
    tags: ['Behavioural Economics', 'Defaults', 'Savings', 'Natural Experiment'],
  },
  {
    id: 'arc-011',
    accessionCode: 'ARC-011',
    title: 'IMF World Economic Outlook & Fiscal Monitor',
    type: 'Institutional Reports',
    source: 'International Monetary Fund (IMF)',
    publicationDate: 'October 2024',
    coverage: '196 Economies · 1980–2029 Projections',
    frequency: 'Semi-Annual',
    provenance: 'Public Data',
    description:
      'Biannual institutional benchmark report and open database covering real GDP growth, inflation, public debt trajectories, current account balances, and sovereign fiscal deficits.',
    methodologyNote:
      'Separates realized historical national accounts from forecast horizons; forecast-error audit studies reveal systematic optimism bias on multi-year debt ratios.',
    citationText: 'International Monetary Fund (2024), World Economic Outlook, Washington, DC.',
    tags: ['Fiscal Policy', 'Sovereign Debt', 'Global Macro', 'Forecasting'],
  },
  {
    id: 'arc-012',
    accessionCode: 'ARC-012',
    title: 'WTO Trade in Value Added (TiVA) & World Trade Statistical Review',
    type: 'Institutional Reports',
    source: 'World Trade Organization & OECD',
    publicationDate: '2024',
    coverage: '76 Economies · 45 Industries · 1995–2023',
    frequency: 'Annual',
    provenance: 'Public Data',
    description:
      'Decomposes gross bilateral customs trade into domestic vs. foreign value added, eliminating the double-counting distortion of intermediate components crossing borders repeatedly.',
    methodologyNote:
      'Built from Inter-Country Input-Output (ICIO) tables linking national supply-use matrices with harmonized bilateral merchandise and services flows.',
    citationText: 'OECD-WTO (2024), Trade in Value Added (TiVA) Principal Indicators.',
    tags: ['Global Trade', 'Supply Chains', 'Value Added', 'WTO'],
  },
  {
    id: 'arc-013',
    accessionCode: 'ARC-013',
    title: 'The Effect: An Introduction to Research Design and Causality',
    type: 'Research Resources',
    source: 'Nick Huntington-Klein (Open Access Quantitative Manual)',
    publicationDate: '2022',
    coverage: 'Causal Diagrams, Diff-in-Diff, IV, RDD, Fixed Effects',
    frequency: 'Reference Text',
    provenance: 'Public Data',
    description:
      'Accessible modern econometric reference explaining directed acyclic graphs (DAGs), backdoor paths, panel fixed effects, and identification pitfalls with R, Stata, and Python code.',
    methodologyNote:
      'Emphasizes research design and identification strategy before estimation mechanics.',
    citationText: 'Huntington-Klein, N. (2022), The Effect: An Introduction to Research Design and Causality, Chapman & Hall.',
    tags: ['Econometrics', 'Causal Inference', 'Methodology', 'Open Resource'],
  },
  {
    id: 'arc-014',
    accessionCode: 'ARC-014',
    title: 'Spurious Regressions in Econometrics (Diagnostic Checklist)',
    type: 'Research Resources',
    source: 'C. W. J. Granger & P. Newbold / The Undercurrent Methods Desk',
    publicationDate: '1974 / Rev. 2026',
    coverage: 'Time-Series Stationarity & Cointegration Diagnostics',
    frequency: 'Methodological Standard',
    provenance: 'Public Data',
    description:
      'Foundational time-series diagnostic protocol showing why high R² combined with low Durbin-Watson statistics signals spurious level correlation rather than causal linkage.',
    methodologyNote:
      'Requires unit-root testing (ADF/KPSS), first-differencing checks, and Engle-Granger cointegration verification before reporting long-run level regressions.',
    citationText: 'Granger, C. W. J. & Newbold, P. (1974), Journal of Econometrics, 2(2), 111–120.',
    tags: ['Time Series', 'Spurious Correlation', 'Diagnostics', 'Statistics'],
  },
];
