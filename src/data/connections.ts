import { Investigation, ResearchCategory, ResearchNote, ArchiveEntry, RoutePage } from '../types';
import { INVESTIGATIONS } from './investigations';
import { ARCHIVE_ENTRIES, RESEARCH_NOTES } from './archiveAndNotes';
import { DETECTIVE_CASES } from './detectiveCases';

export interface CaseTimelineStep {
  period: string;
  headline: string;
  detail: string;
  metric?: string;
}

export interface CaseStudyRecord {
  id: string;
  fileCode: string;
  title: string;
  domain: ResearchCategory;
  kind: 'Corporate Case' | 'Macro Event' | 'Methodological Audit';
  timeframe: string;
  provenance: 'Public Data' | 'Illustrative Simulation';
  summary: string;
  keyFigure: string;
  keyFigureLabel: string;
  timeline: CaseTimelineStep[];
  exhibits: { label: string; value: string; note: string }[];
  relatedInvestigationSlug?: string;
  relatedArchiveId?: string;
  relatedDetectiveId?: string;
  sourceNote: string;
}

/**
 * Structured chronological case studies grounded exclusively in verified figures
 * and case material already documented in The Undercurrent's research collection.
 */
export const CASE_STUDIES: CaseStudyRecord[] = [
  {
    id: 'case-study-buybacks',
    fileCode: 'CASE-01',
    title: 'Non-Financial Corporate Cash Allocation: Buybacks Over Bricks',
    domain: 'Corporate Behaviour',
    kind: 'Corporate Case',
    timeframe: '1980 – 2024',
    provenance: 'Public Data',
    summary:
      'Traces how S&P 500 non-financial firms shifted nearly half of tangible capital expenditure toward share repurchases and payouts while maintaining steady R&D investment.',
    keyFigure: '58% vs. 31%',
    keyFigureLabel: 'Shareholder payouts vs. tangible capex share',
    timeline: [
      {
        period: '1982',
        headline: 'Safe-harbour repurchase framework established',
        detail: 'SEC Rule 10b-18 provided legal clarity for open-market corporate share buybacks, altering how boards evaluated returning surplus cash.',
      },
      {
        period: '1990s',
        headline: 'Executive equity compensation scales alongside buybacks',
        detail: 'As stock-based pay rose as a share of management compensation, share repurchases increasingly competed directly with physical plant investment.',
      },
      {
        period: '2010–2024',
        headline: 'Payouts surpass tangible capital expenditure',
        detail: 'Across non-financial S&P 500 cash flow, shareholder distributions climbed to roughly 58% while tangible capex dropped toward 31%.',
        metric: '58% Payout',
      },
    ],
    exhibits: [
      { label: 'Shareholder Payouts', value: '~58%', note: 'Dividends plus open-market share repurchases of adjusted cash flow.' },
      { label: 'Tangible Capex', value: '~31%', note: 'Physical plants, equipment, and long-lived infrastructure.' },
      { label: 'Core Finding', value: 'Substitution', note: 'Repurchases displaced physical capex rather than R&D budgets.' },
    ],
    relatedInvestigationSlug: 'corporate-buybacks-vs-capex-allocation',
    sourceNote: 'Cross-referenced with Investigation: Buybacks Over Bricks (public filing synthesis).',
  },
  {
    id: 'case-study-housing',
    fileCode: 'CASE-02',
    title: 'Housing Supply Divergence: Canada vs. Japan',
    domain: 'Public Policy',
    kind: 'Macro Event',
    timeframe: '2000 – 2024',
    provenance: 'Public Data',
    summary:
      'Both economies operated under prolonged low interest rates, yet Canada’s house price-to-income index surged to 184 while Japan’s remained near 91 — driven by stark differences in metropolitan zoning elasticity.',
    keyFigure: '184 vs. 91',
    keyFigureLabel: 'Price-to-income index (2000 = 100)',
    timeline: [
      {
        period: '1968 & 2002',
        headline: 'Japan centralises urban zoning rules',
        detail: 'National land-use frameworks curtailed local veto points, allowing Greater Tokyo to permit high-density residential infill continuously.',
      },
      {
        period: '2000–2015',
        headline: 'Low mortgage rates meet constrained North American supply',
        detail: 'Cheap credit amplified bidding inside cities with strict single-family zoning, pushing prices far faster than household incomes.',
      },
      {
        period: '2024',
        headline: 'Affordability gap widens nearly two-fold',
        detail: 'Tokyo continued permitting ~135,000 units annually (comparable to all of England), anchoring affordability below its 2000 baseline.',
        metric: '135,000 starts',
      },
    ],
    exhibits: [
      { label: 'Canada Index (2024)', value: '184', note: 'OECD price-to-income benchmark (2000 = 100).' },
      { label: 'Japan Index (2024)', value: '91', note: 'Below its 2000 price-to-income baseline.' },
      { label: 'Annual Tokyo Starts', value: '~135,000', note: 'Comparable to annual residential starts across all of England.' },
    ],
    relatedInvestigationSlug: 'metropolitan-housing-supply-elasticity',
    sourceNote: 'Cross-referenced with OECD Analytical House Price Indicators & Japan MLIT.',
  },
  {
    id: 'case-study-trade',
    fileCode: 'CASE-03',
    title: 'Post-2008 Trade Elasticity Slowdown',
    domain: 'International Economics',
    kind: 'Macro Event',
    timeframe: '1990 – 2024',
    provenance: 'Public Data',
    summary:
      'Long before recent tariff debates, global goods trade stopped growing twice as fast as world GDP — falling from an elasticity of 2.08 to roughly 0.96 even as cross-border services expanded.',
    keyFigure: '2.08 → 0.96',
    keyFigureLabel: 'Merchandise trade-to-GDP growth elasticity',
    timeline: [
      {
        period: '1990–2007',
        headline: 'Hyper-globalisation multiplies cross-border parts',
        detail: 'Accession to the WTO, containerisation, and fragmented manufacturing supply chains pushed trade growth to more than double global GDP growth.',
        metric: '2.08× GDP',
      },
      {
        period: '2008–2012',
        headline: 'Structural plateau following the financial crisis',
        detail: 'Domestic production matured in major exporting hubs, shortening intermediate goods chains rather than simply cycling down.',
      },
      {
        period: '2019–2024',
        headline: 'Services rise while physical goods flatten',
        detail: 'Merchandise trade elasticity stabilised near 0.96, while digitally delivered services continued expanding their share of global output.',
        metric: '0.96× GDP',
      },
    ],
    exhibits: [
      { label: 'Pre-2008 Elasticity', value: '2.08', note: 'Average ratio of goods trade volume growth to world GDP growth.' },
      { label: 'Post-2008 Elasticity', value: '0.96', note: 'Goods growth slowed below parity with world GDP growth.' },
      { label: 'Counter-trend', value: 'Services', note: 'Cross-border services quietly reached historic GDP shares.' },
    ],
    relatedInvestigationSlug: 'global-trade-elasticity-slowdown',
    sourceNote: 'Cross-referenced with WTO World Trade Statistical Review & Investigation: Slowing Elasticity.',
  },
  {
    id: 'case-study-inequality-basis',
    fileCode: 'CASE-04',
    title: 'Gini Measurement Audit: India & South Africa Basis Shift',
    domain: 'Economic Inequality',
    kind: 'Methodological Audit',
    timeframe: '2022 – 2024',
    provenance: 'Public Data',
    summary:
      'Demonstrates how comparing consumption-based Gini scores directly against income-based Gini scores distorts international rankings — specifically altering how India (25.5) and recent South Africa (54.1) appear.',
    keyFigure: '25.5 vs. 58%',
    keyFigureLabel: 'India consumption Gini vs. WID top-10% income share',
    timeline: [
      {
        period: 'Baseline',
        headline: 'Income vs. consumption household surveys diverge',
        detail: 'High-income households save a far larger share of earnings than low-income households, compressing spending-based Gini scores mechanically.',
      },
      {
        period: '2022–2023',
        headline: 'India HCES consumption Gini published at 25.5',
        detail: 'Headline comparisons rank India alongside Nordic democracies unless the consumption survey basis is explicitly separated from income surveys.',
        metric: 'Gini 25.5',
      },
      {
        period: '2023–2024',
        headline: 'Cross-verification with WID.world income & wealth',
        detail: 'Distributional income and wealth series show India’s top 10% hold ~58% of income and ~65% of wealth; South Africa’s top 10% hold ~85.7% of wealth.',
        metric: '85.7% Top-10% W',
      },
    ],
    exhibits: [
      { label: 'India (HCES, Consumption)', value: '25.5', note: 'Not directly comparable with income-based Gini figures.' },
      { label: 'South Africa (IES, Consumption)', value: '54.1', note: 'Recent IES consumption basis vs. older WB/OECD income (60–63).' },
      { label: 'Sweden (Income Basis)', value: '29.3', note: 'Post-transfer income registry Gini (OECD: 28.5).' },
    ],
    relatedInvestigationSlug: 'growth-without-equality-international-comparison',
    sourceNote: 'Verified against World Bank WDI/PIP, IMF WEO 2024 PPP, OECD IDD, and WID.world.',
  },
  {
    id: 'case-study-corporate-failure',
    fileCode: 'CASE-05',
    title: 'Warning Signals Inside Corporate Balance-Sheet Failures',
    domain: 'Corporate Behaviour',
    kind: 'Corporate Case',
    timeframe: 'Multi-cycle review',
    provenance: 'Public Data',
    summary:
      'Examines how headline revenue growth and adjusted profitability metrics frequently mask rising leverage, working-capital strain, and cash-conversion deterioration prior to collapse.',
    keyFigure: 'Cash vs. Profit',
    keyFigureLabel: 'Primary divergence preceding insolvency',
    timeline: [
      {
        period: 'Stage 01',
        headline: 'Headline earnings stay positive',
        detail: 'Accrual adjustments, aggressive revenue recognition, and non-GAAP exclusions preserve surface profitability.',
      },
      {
        period: 'Stage 02',
        headline: 'Operating cash flow decouples from net income',
        detail: 'Receivables lengthen, inventory builds, and short-term refinancing obligations climb inside footnotes.',
      },
      {
        period: 'Stage 03',
        headline: 'Liquidity freeze forces restructuring',
        detail: 'When credit tightens, cash obligations expose structural fragility that earnings multiples failed to price.',
      },
    ],
    exhibits: [
      { label: 'Diagnostic Signal', value: 'OCF / NI', note: 'Operating cash flow falling below reported net income.' },
      { label: 'Disclosure Gap', value: 'Footnotes', note: 'Off-balance-sheet leases, guarantees, and debt maturities.' },
    ],
    relatedInvestigationSlug: 'anatomy-of-a-corporate-failure',
    sourceNote: 'Cross-referenced with Investigation: The Anatomy of a Corporate Failure.',
  },
  {
    id: 'case-study-simpson-wage',
    fileCode: 'CASE-06',
    title: 'The April 2020 Compositional Wage Spike (Simpson’s Paradox)',
    domain: 'Economic Inequality',
    kind: 'Methodological Audit',
    timeframe: '2020 – 2025',
    provenance: 'Illustrative Simulation',
    summary:
      'Audits how an aggregate average wage can rise sharply while every individual worker group sees stagnant or declining pay — simply because lower-wage jobs leave the denominator.',
    keyFigure: '+4.7%',
    keyFigureLabel: 'Observed aggregate jump via mix shift',
    timeline: [
      {
        period: 'Phase 01',
        headline: 'Reported company average climbs sharply',
        detail: 'Aggregate payroll divided by total hours produces an apparently strong wage gain with zero arithmetic errors.',
      },
      {
        period: 'Phase 02',
        headline: 'Department-level audits contradict the headline',
        detail: 'Checking hourly pay separately inside every job classification reveals zero raises — or outright cuts.',
      },
      {
        period: 'Phase 03',
        headline: 'Mix-shift weighting isolates the illusion',
        detail: 'When lower-wage employment contracts faster, high-wage shares rise mathematically and pull the mean upward.',
      },
    ],
    exhibits: [
      { label: 'Statistical Trap', value: 'Simpson’s', note: 'Subgroup trends reverse when pooled without fixed weights.' },
      { label: 'Interactive Lab', value: 'Case 01', note: 'Test the payroll audit interactively in Statistical Detective.' },
    ],
    relatedDetectiveId: 'case-simpson',
    sourceNote: 'Paired with Statistical Detective Case 01 (Illustrative Simulation) & BLS compositional wage notes.',
  },
];

export interface ConnectedResearch {
  investigations: Investigation[];
  datasets: ArchiveEntry[];
  notes: ResearchNote[];
  cases: CaseStudyRecord[];
}

export function getConnectedResearch(current: Investigation): ConnectedResearch {
  const sameCategory = INVESTIGATIONS.filter(
    (i) => i.slug !== current.slug && i.category === current.category
  );
  const others = INVESTIGATIONS.filter(
    (i) => i.slug !== current.slug && i.category !== current.category
  );
  const investigations = [...sameCategory, ...others].slice(0, 3);

  const keywords = `${current.title} ${current.category} ${current.dek}`
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length > 4);

  const scoreText = (text: string) => {
    const low = text.toLowerCase();
    return keywords.reduce((acc, kw) => acc + (low.includes(kw) ? 1 : 0), 0);
  };

  const datasets = [...ARCHIVE_ENTRIES]
    .sort((a, b) => scoreText(`${b.title} ${b.description} ${b.tags.join(' ')}`) - scoreText(`${a.title} ${a.description} ${a.tags.join(' ')}`))
    .slice(0, 2);

  const notes = [...RESEARCH_NOTES]
    .sort((a, b) => (a.category === current.category ? -1 : 0) - (b.category === current.category ? -1 : 0))
    .slice(0, 2);

  const cases = CASE_STUDIES.filter(
    (c) => c.relatedInvestigationSlug === current.slug || c.domain === current.category
  ).slice(0, 2);

  return { investigations, datasets, notes, cases };
}

export interface IndexEntry {
  id: string;
  code: string;
  title: string;
  kind: 'Investigation' | 'Dataset' | 'Case Study' | 'Commentary' | 'Paradox';
  topic: string;
  provenance: 'Public Data' | 'Illustrative Simulation';
  date: string;
  summary: string;
  metric?: string;
  route: RoutePage;
  routeId: string;
}

export function buildResearchIndex(): IndexEntry[] {
  const invEntries: IndexEntry[] = INVESTIGATIONS.map((inv) => ({
    id: `idx-inv-${inv.id}`,
    code: inv.issueNumber.replace('Investigation ', 'INV-'),
    title: inv.title,
    kind: 'Investigation',
    topic: inv.category,
    provenance: inv.provenance,
    date: inv.publishedDate,
    summary: inv.dek,
    metric: inv.keyStat.value,
    route: 'article',
    routeId: inv.slug,
  }));

  const datasetEntries: IndexEntry[] = ARCHIVE_ENTRIES.map((a) => ({
    id: `idx-arc-${a.id}`,
    code: a.accessionCode,
    title: a.title,
    kind: 'Dataset',
    topic: a.type,
    provenance: a.provenance,
    date: a.publicationDate,
    summary: a.description,
    metric: a.coverage,
    route: 'archive',
    routeId: a.id,
  }));

  const caseEntries: IndexEntry[] = CASE_STUDIES.map((c) => ({
    id: `idx-case-${c.id}`,
    code: c.fileCode,
    title: c.title,
    kind: 'Case Study',
    topic: c.domain,
    provenance: c.provenance,
    date: c.timeframe,
    summary: c.summary,
    metric: c.keyFigure,
    route: 'archive',
    routeId: c.id,
  }));

  const noteEntries: IndexEntry[] = RESEARCH_NOTES.map((n) => ({
    id: `idx-note-${n.id}`,
    code: n.number,
    title: n.title,
    kind: 'Commentary',
    topic: n.category,
    provenance: n.provenance,
    date: n.date,
    summary: n.summary,
    metric: n.metricHighlight.value,
    route: 'notes',
    routeId: n.id,
  }));

  const detectiveEntries: IndexEntry[] = DETECTIVE_CASES.map((d) => ({
    id: `idx-det-${d.id}`,
    code: d.caseNumber.replace('Case ', 'AUD-'),
    title: d.title,
    kind: 'Paradox',
    topic: d.domain,
    provenance: d.provenance,
    date: 'Interactive Audit',
    summary: d.anomalyHeadline,
    metric: d.anomalyFigure,
    route: 'detective',
    routeId: d.id,
  }));

  return [...invEntries, ...caseEntries, ...noteEntries, ...datasetEntries, ...detectiveEntries];
}
