import { ALL_ARCHIVE_PAPERS } from './archivePapers';

export type SupplementalSourceType = 'user-provided' | 'search-verified' | 'verify-manually';

export type SupplementalKind =
  | 'Growth & Inequality'
  | 'Measurement Limit'
  | 'Data Gap (DINA)'
  | 'Country Caveat'
  | 'Definition'
  | 'Counter-Argument'
  | 'Dataset Caveat'
  | 'Methodological Trap';

export interface SupplementalCard {
  id: string;
  paperSlug: string;
  kind: SupplementalKind;
  title: string;
  summary: string;
  body: string;
  sourceType: SupplementalSourceType;
  sourceLabel: string;
  year: string;
  caveat: string;
  claimsToCheck: string[];
}

// 6 concise Supplemental Research cards specifically curated for Growth Without Equality
// Strict rule: zero fabricated DOIs, exact page numbers, or unverified statistics.
const GROWTH_EQUALITY_SUPPLEMENTAL: SupplementalCard[] = [
  {
    id: 'sup-gwe-1',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Growth & Inequality',
    title: 'Non-linear growth vs. inequality (beyond Kuznets)',
    summary:
      'Modern cross-country panels reject a single automatic inverted-U curve linking GDP growth to falling inequality.',
    body: 'Kuznets hypothesized that inequality rises during early industrialization and falls automatically as economies mature. Subsequent multi-country panel evaluations indicate the relationship is non-linear and institution-dependent: steady GDP growth can coincide with rising inequality when labour bargaining weakens or returns to capital outpace wage growth.',
    sourceType: 'search-verified',
    sourceLabel: 'World Bank panel literature & Kuznets hypothesis reviews (no DOI fabricated)',
    year: '2024–2026 review',
    caveat: 'Direction and turning points depend heavily on sample window, development tier, and whether pre-tax or post-tax income is used.',
    claimsToCheck: [
      'Confirm whether the specific cross-country comparison year aligns GDP growth with contemporaneous or lagged Gini changes.',
      'Check if post-1980 OECD divergence is framed as institutional policy rather than an inevitable growth phase.',
    ],
  },
  {
    id: 'sup-gwe-2',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Measurement Limit',
    title: 'Limits of the Gini index as a single headline score',
    summary:
      'Two countries with very different top-vs-bottom profiles can share an identical Gini index.',
    body: 'The Gini coefficient compresses an entire distribution into one number (0–100). It is most sensitive to shifts around the middle of the distribution rather than extremes at the top 1% or bottom 10%, reveals nothing about underlying causes, and cannot distinguish income flows from accumulated household wealth.',
    sourceType: 'user-provided',
    sourceLabel: 'Growth Without Equality — Section 2 & Limits Discussion',
    year: '2026 draft',
    caveat: 'Never cite a Gini rank without pairing it with tail shares (top 10%, bottom 50%) and clarifying whether the base is pre-tax or disposable income.',
    claimsToCheck: [
      'Pair every Gini figure in the main paper with its matching top-10% and bottom-50% income share where available.',
      'Verify whether the paper clearly separates income inequality (flow) from wealth inequality (stock).',
    ],
  },
  {
    id: 'sup-gwe-3',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Data Gap (DINA)',
    title: 'Tax / DINA records vs. household-survey gaps',
    summary:
      'Household surveys frequently undercount ultra-wealthy respondents, capital gains, and retained corporate earnings.',
    body: 'World Bank Poverty and Inequality Platform (PIP) estimates rely largely on national household surveys, which capture median living standards well but miss the extreme upper tail. Distributional National Accounts (DINA) compiled by the World Inequality Database (WID) combine tax filings, national accounts, and surveys to allocate 100% of national income — typically raising measured top-10% shares sharply.',
    sourceType: 'search-verified',
    sourceLabel: 'World Bank PIP documentation & World Inequality Database (WID / DINA)',
    year: 'Ongoing series',
    caveat: 'Mixing a survey-based Gini from one source with a DINA top-10% share from another introduces definitional breaks that must be explicitly disclosed.',
    claimsToCheck: [
      'Document which source (World Bank PIP vs. WID DINA vs. national agency) supplies each column of your main comparison table.',
      'Flag whether top-10% shares represent pre-tax national income or post-tax disposable household income.',
    ],
  },
  {
    id: 'sup-gwe-4',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Country Caveat',
    title: 'Sweden & United States: market vs. disposable income',
    summary:
      'Both economies show substantial market-income inequality, but fiscal redistribution widens the final gap.',
    body: 'Comparing Sweden (Gini 29.3 in supplied data) with the United States (41.8) highlights the role of taxes and cash transfers. OECD and Our World in Data comparisons show Sweden relies on more progressive taxation and universal transfers to compress disposable-income inequality, while U.S. survey metrics still omit significant unrealized capital gains captured by DINA.',
    sourceType: 'search-verified',
    sourceLabel: 'OECD Income Distribution Database & supplied benchmark table',
    year: 'Check exact survey yr',
    caveat: 'Exact year labels are absent from the supplied 6-country table; verify whether Sweden and U.S. Gini entries refer to identical reference years.',
    claimsToCheck: [
      'Confirm the exact survey year for Sweden (29.3) and United States (41.8) disposable-income Gini.',
      'Verify U.S. top-10% wealth share (69.5% in supplied table) against Federal Reserve DFA vs. WID definitions.',
    ],
  },
  {
    id: 'sup-gwe-5',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Country Caveat',
    title: 'China & Brazil: urban–rural blending & prose-vs-table variance',
    summary:
      'China omits a bottom-50% income row in the supplied table, while Brazil carries a rounded prose vs. table discrepancy.',
    body: 'China’s official household statistics blend urban and rural survey modules administered by NBS, complicating direct alignment with pure tax-adjusted series. For Brazil, the supplied paper reports a top-10% wealth share of ~70.1% in prose alongside 71.9% in the expanded table — a minor discrepancy that should be reconciled to one primary source before final publication.',
    sourceType: 'verify-manually',
    sourceLabel: 'Supplied monograph table + NBS China / World Bank PIP methodology notes',
    year: 'Unreconciled yr',
    caveat: 'Two different rounded wealth-share figures appear for Brazil inside the primary draft; lock to one verified source release and year.',
    claimsToCheck: [
      'Locate a matching bottom-50% pre-tax income share for China from WID to fill the blank table cell.',
      'Reconcile Brazil top-10% wealth share (70.1% prose vs. 71.9% table) against one cited release year.',
    ],
  },
  {
    id: 'sup-gwe-6',
    paperSlug: 'growth-without-equality-international-comparison',
    kind: 'Country Caveat',
    title: 'South Africa & India: extreme dispersion vs. consumption base',
    summary:
      'India’s Gini is consumption-based (not income-based), and South Africa’s supplied Gini (54.1) needs verification against World Bank PIP.',
    body: 'India’s World Bank Gini (~25.5 in supplied data) measures household consumption expenditure, which compresses upper-tail savings and makes direct comparison to income-based Ginis misleading. South Africa appears as 54.1 in the supplied table, yet World Bank PIP income-based estimates routinely place South Africa above 60 — warranting an immediate manual check of series definition (e.g., consumption vs. income or alternate dataset).',
    sourceType: 'verify-manually',
    sourceLabel: 'World Bank PIP methodology notes & supplied monograph dataset',
    year: 'Check exact survey yr',
    caveat: 'High-priority discrepancy: confirm why the supplied table lists South Africa Gini at 54.1 versus commonly cited >60 World Bank income Gini figures.',
    claimsToCheck: [
      'Verify South Africa Gini source and basis (54.1 in supplied table vs. >60 typical World Bank income series).',
      'Explicitly label India (25.5) as consumption-based wherever displayed beside income-based peers.',
      'Reconcile South Africa top-10% wealth share (85.6% prose vs. 85.7% table).',
    ],
  },
];

// Curated authentic cards for the other 12 papers derived directly from their supplied margin notes & limitations
function buildCardsForOtherPapers(): SupplementalCard[] {
  const cards: SupplementalCard[] = [];
  for (const paper of ALL_ARCHIVE_PAPERS) {
    if (paper.slug === 'growth-without-equality-international-comparison') continue;

    paper.marginNotes.slice(0, 2).forEach((mn, idx) => {
      cards.push({
        id: `sup-${paper.id}-mn-${idx}`,
        paperSlug: paper.slug,
        kind: idx === 0 ? 'Definition' : 'Methodological Trap',
        title: mn.title,
        summary: mn.anchor,
        body: mn.body,
        sourceType: 'user-provided',
        sourceLabel: `${paper.issueNumber} · Supplied margin note`,
        year: paper.publishedDate,
        caveat: 'Derived directly from the paper draft; verify against the linked primary source release before citing externally.',
        claimsToCheck: [`Cross-check "${mn.title}" against the primary institution listed in the references section.`],
      });
    });

    if (paper.limitations[0]) {
      cards.push({
        id: `sup-${paper.id}-lim-0`,
        paperSlug: paper.slug,
        kind: 'Dataset Caveat',
        title: `Key limitation: ${paper.category}`,
        summary: 'Primary constraint flagged inside the paper’s own methodology audit.',
        body: paper.limitations[0],
        sourceType: 'user-provided',
        sourceLabel: `${paper.issueNumber} · Limitations section`,
        year: paper.publishedDate,
        caveat: paper.provenanceDetail,
        claimsToCheck: [
          'Check whether downstream conclusions account for this limitation.',
          'Attach the exact institutional table release date in the citation note slot.',
        ],
      });
    }

    if (paper.limitations[1]) {
      cards.push({
        id: `sup-${paper.id}-lim-1`,
        paperSlug: paper.slug,
        kind: 'Counter-Argument',
        title: 'Alternative interpretation to test',
        summary: 'Secondary caveat or competing explanation noted in the supplied research.',
        body: paper.limitations[1],
        sourceType: 'verify-manually',
        sourceLabel: `${paper.issueNumber} · Open verification item`,
        year: paper.publishedDate,
        caveat: 'Manual verification recommended before adopting this finding in external briefs.',
        claimsToCheck: ['Confirm whether newer data releases reverse or narrow this secondary caveat.'],
      });
    }
  }
  return cards;
}

export const ALL_SUPPLEMENTAL_CARDS: SupplementalCard[] = [
  ...GROWTH_EQUALITY_SUPPLEMENTAL,
  ...buildCardsForOtherPapers(),
];

export function getSupplementalCardsForPaper(slug: string): SupplementalCard[] {
  return ALL_SUPPLEMENTAL_CARDS.filter((c) => c.paperSlug === slug);
}
