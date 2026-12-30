export type RoutePage =
  | 'home'
  | 'investigations'
  | 'article'
  | 'board'
  | 'datalab'
  | 'detective'
  | 'discrepancy'
  | 'archive'
  | 'notes'
  | 'index'
  | 'methodology';

export type ResearchCategory =
  | 'Behavioural Economics'
  | 'Financial Markets'
  | 'Economic Inequality'
  | 'Corporate Behaviour'
  | 'Public Policy'
  | 'Consumer Psychology'
  | 'International Economics';

export type DataProvenance = 'Public Data' | 'Illustrative Simulation';

export interface ChartSeriesPoint {
  x: string | number;
  values: Record<string, number>;
  annotation?: string;
}

export interface SeriesConfig {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
  unit?: string;
}

export interface ArticleChartConfig {
  id: string;
  figureNumber: string;
  title: string;
  subtitle: string;
  sourceNote: string;
  provenance: DataProvenance;
  chartType: 'line' | 'bar' | 'area-diff';
  yUnit: string;
  yDomain?: [number, number];
  controls?: {
    label: string;
    options: { id: string; label: string }[];
  };
  datasetsByControl: Record<
    string,
    {
      series: SeriesConfig[];
      points: ChartSeriesPoint[];
      callout?: string;
    }
  >;
}

export interface ArticleVariable {
  name: string;
  symbol: string;
  definition: string;
  source: string;
}

export interface ArticleCitation {
  id: number;
  author: string;
  year: string;
  title: string;
  publication: string;
  note?: string;
}

export interface Investigation {
  id: string;
  slug: string;
  issueNumber: string;
  category: ResearchCategory;
  title: string;
  subtitle: string;
  dek: string;
  authors: string[];
  publishedDate: string;
  readTime: string;
  provenance: DataProvenance;
  provenanceDetail: string;
  featured?: boolean;
  image?: string;
  imageCaption?: string;
  imageCropTight?: boolean;
  keyStat: {
    value: string;
    label: string;
    context: string;
  };
  researchQuestion: string;
  hypothesis: string;
  introduction: string[];
  methodology: {
    summary: string;
    datasetDescription: string;
    statisticalMethods: string[];
    variables: ArticleVariable[];
  };
  chart: ArticleChartConfig;
  findings: {
    headline: string;
    paragraphs: string[];
    pullQuote: string;
    keyNumbers: { metric: string; value: string; note: string }[];
  };
  limitations: string[];
  citations: ArticleCitation[];
  marginNotes: { id: string; anchor: string; title: string; body: string }[];
  csvFilename: string;
  csvHeaders: string[];
  csvRows: (string | number)[][];
}

export interface ResearchNote {
  id: string;
  number: string;
  title: string;
  category: ResearchCategory;
  date: string;
  readTime: string;
  provenance: DataProvenance;
  summary: string;
  body: string[];
  openQuestion: string;
  sourceNote: string;
  metricHighlight: {
    value: string;
    label: string;
  };
  miniSeries: { label: string; value: number; highlight?: boolean }[];
  miniSeriesUnit: string;
  tags: string[];
}

export type ArchiveResourceType =
  | 'Public Datasets'
  | 'Economic Indicators'
  | 'Financial Statistics'
  | 'Research Papers'
  | 'Historical Data'
  | 'Institutional Reports'
  | 'Research Resources';

export interface ArchiveEntry {
  id: string;
  accessionCode: string;
  title: string;
  type: ArchiveResourceType;
  source: string;
  publicationDate: string;
  coverage: string;
  frequency: string;
  provenance: DataProvenance;
  description: string;
  methodologyNote: string;
  citationText: string;
  tags: string[];
  samplePreview?: {
    headers: string[];
    rows: (string | number)[][];
    filename: string;
  };
}
