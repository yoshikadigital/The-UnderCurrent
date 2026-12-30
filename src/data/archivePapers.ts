import { STUDENT_PAPERS, STUDENT_SECTIONS_BY_SLUG, StudentSectionBlock } from './studentPapers';
import { FULL_MONOGRAPHS, FullMonograph } from './fullMonographs';
import { Investigation } from '../types';

export interface ArchivePaper extends Investigation {
  fileNumber: string;
  folderTone: {
    bg: string;
    tab: string;
    border: string;
    text: string;
    muted: string;
  };
  studentSections: StudentSectionBlock[];
  monograph: FullMonograph;
}

const FOLDER_TONES = [
  { bg: '#E6E6E6', tab: '#F2F2F2', border: '#A3A3A3', text: '#0B0B0B', muted: '#525252' },
  { bg: '#D8D8D8', tab: '#E8E8E8', border: '#999999', text: '#0B0B0B', muted: '#4A4A4A' },
  { bg: '#CCCCCC', tab: '#DCDCDC', border: '#8F8F8F', text: '#0B0B0B', muted: '#404040' },
  { bg: '#DFDFDF', tab: '#EFEFEF', border: '#A0A0A0', text: '#0B0B0B', muted: '#4E4E4E' },
  { bg: '#D1D1D1', tab: '#E2E2E2', border: '#949494', text: '#0B0B0B', muted: '#454545' },
  { bg: '#EBEBEB', tab: '#F7F7F7', border: '#A8A8A8', text: '#0B0B0B', muted: '#555555' },
];

export const ALL_ARCHIVE_PAPERS: ArchivePaper[] = STUDENT_PAPERS.map((paper, idx) => {
  const monograph = FULL_MONOGRAPHS[paper.slug];
  return {
    ...paper,
    researchQuestion: monograph?.researchQuestion ?? paper.researchQuestion,
    fileNumber: String(idx + 1).padStart(2, '0'),
    folderTone: FOLDER_TONES[idx % FOLDER_TONES.length],
    studentSections: STUDENT_SECTIONS_BY_SLUG[paper.slug] ?? [],
    monograph,
  };
});

export function getPaperBySlug(slug: string): ArchivePaper {
  return ALL_ARCHIVE_PAPERS.find((p) => p.slug === slug) ?? ALL_ARCHIVE_PAPERS[0];
}

export const ACTIVE_PAPER_SLUGS = new Set(ALL_ARCHIVE_PAPERS.map((p) => p.slug));

// Kept for backward compatibility with InteractiveDataModules
export interface SixEconomyRow {
  country: string;
  gdpTrillions: number;
  gdpPerCapita: number;
  gini: number;
  giniBasis: 'Income' | 'Consumption';
  top10IncomeShare: number;
  bottom50IncomeShare: number | null;
  top10WealthShareProse: number;
  top10WealthShareTable: number;
  caveat: string;
}

export const SIX_ECONOMY_BENCHMARKS: SixEconomyRow[] = [
  {
    country: 'Sweden',
    gdpTrillions: 0.68,
    gdpPerCapita: 63133,
    gini: 29.3,
    giniBasis: 'Income',
    top10IncomeShare: 28.6,
    bottom50IncomeShare: 25.4,
    top10WealthShareProse: 68.2,
    top10WealthShareTable: 68.2,
    caveat: 'Strong taxes and public services help keep income more evenly shared.',
  },
  {
    country: 'United States',
    gdpTrillions: 30.77,
    gdpPerCapita: 90027,
    gini: 41.8,
    giniBasis: 'Income',
    top10IncomeShare: 46.8,
    bottom50IncomeShare: 13.4,
    top10WealthShareProse: 69.5,
    top10WealthShareTable: 69.5,
    caveat: 'High average earnings hide a large gap between top and bottom earners.',
  },
  {
    country: 'China',
    gdpTrillions: 19.5,
    gdpPerCapita: 13862,
    gini: 36.0,
    giniBasis: 'Income',
    top10IncomeShare: 43.0,
    bottom50IncomeShare: null,
    top10WealthShareProse: 68.0,
    top10WealthShareTable: 68.0,
    caveat: 'Bottom-50% share was not listed in the original summary table.',
  },
  {
    country: 'Brazil',
    gdpTrillions: 2.28,
    gdpPerCapita: 10713,
    gini: 50.3,
    giniBasis: 'Income',
    top10IncomeShare: 59.1,
    bottom50IncomeShare: 9.3,
    top10WealthShareProse: 70.1,
    top10WealthShareTable: 71.9,
    caveat: 'High inequality despite average income close to China’s.',
  },
  {
    country: 'South Africa',
    gdpTrillions: 0.45,
    gdpPerCapita: 6600,
    gini: 54.1,
    giniBasis: 'Income',
    top10IncomeShare: 66.3,
    bottom50IncomeShare: 5.6,
    top10WealthShareProse: 85.6,
    top10WealthShareTable: 85.7,
    caveat: 'One of the widest income and wealth gaps anywhere in the world.',
  },
  {
    country: 'India',
    gdpTrillions: 3.91,
    gdpPerCapita: 2670,
    gini: 25.5,
    giniBasis: 'Consumption',
    top10IncomeShare: 58.0,
    bottom50IncomeShare: 15.0,
    top10WealthShareProse: 65.0,
    top10WealthShareTable: 65.0,
    caveat: 'Uses spending instead of income, which makes the score look artificially lower.',
  },
];
