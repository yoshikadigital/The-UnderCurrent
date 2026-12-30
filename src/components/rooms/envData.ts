export interface VerifiedCountry {
  id: string;
  code: string;
  country: string;
  // Paper Table + Verified World Bank / IMF / OECD / WID figures
  gdpPaperT: string;
  wbGdp2024T: number;
  gdpCapPaper: string;
  wbGdpCap2024: number;
  imfPppCap2024: number;
  giniPaper: number;
  wbGini: number;
  oecdGini: number;
  giniBasis: 'Income' | 'Consumption';
  giniYearNote: string;
  top10Income: number;
  bottom50Income: number | null;
  top10WealthPaper: number;
  top10WealthWid: number;
  // Physical folder visuals
  folderBg: string;
  folderInk: string;
  folderMuted: string;
  image: string;
  scrim: string;
  initPos: { x: number; y: number; rot: number };
  headline: string;
  summary: string;
  auditNote: string;
  sourceUrl: string;
}

export const VERIFIED_COUNTRIES: VerifiedCountry[] = [
  {
    id: 'se',
    code: 'FILE-SE',
    country: 'Sweden',
    gdpPaperT: '$0.68T',
    wbGdp2024T: 0.605,
    gdpCapPaper: '$63,133',
    wbGdpCap2024: 57500,
    imfPppCap2024: 72334,
    giniPaper: 29.3,
    wbGini: 29.3,
    oecdGini: 28.5,
    giniBasis: 'Income',
    giniYearNote: '2023 (Income, registry/LIS)',
    top10Income: 28.6,
    bottom50Income: 25.4,
    top10WealthPaper: 68.2,
    top10WealthWid: 68.2,
    folderBg: '#4E5E66',
    folderInk: '#F7F2E8',
    folderMuted: '#D6E0E5',
    image: '/src/assets/images/editorial_central_bank_colonnade_1797595648430.jpg',
    scrim: 'rgba(34, 48, 56, 0.80)',
    initPos: { x: 26, y: 26, rot: -2.6 },
    headline: 'High output paired with compressed income inequality.',
    summary:
      'Lower GDP per capita than the U.S., yet a Gini score 12.5 points lower (29.3 vs 41.8). Progressive taxation and universal services flatten market gaps — though net wealth stays moderately concentrated (68.2%).',
    auditNote:
      'World Bank WDI/PIP (2023–24, income basis); OECD IDD disposable Gini (~0.28–0.29); IMF WEO 2024 PPP ($72,334); WID.world top-10% income (28.6%) & wealth (68.2%).',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=SE',
  },
  {
    id: 'us',
    code: 'FILE-US',
    country: 'United States',
    gdpPaperT: '$30.77T',
    wbGdp2024T: 29.38,
    gdpCapPaper: '$90,027',
    wbGdpCap2024: 86417,
    imfPppCap2024: 86417,
    giniPaper: 41.8,
    wbGini: 41.8,
    oecdGini: 39.5,
    giniBasis: 'Income',
    giniYearNote: '2023 (Income, Census/LIS)',
    top10Income: 46.8,
    bottom50Income: 13.4,
    top10WealthPaper: 69.5,
    top10WealthWid: 70.0,
    folderBg: '#1C1A17',
    folderInk: '#EDE6D6',
    folderMuted: '#C8B99A',
    image: '/src/assets/images/editorial_exchange_architecture_1797645848411.jpg',
    scrim: 'rgba(14, 13, 11, 0.78)',
    initPos: { x: 325, y: 18, rot: 1.8 },
    headline: 'Highest average output — yet Gini 41.8.',
    summary:
      'Leads all six economies in both total GDP ($29.38T WB 2024) and GDP per capita ($86,417 WB 2024), yet records far wider income inequality than Sweden because top earners lift the mean sharply.',
    auditNote:
      'World Bank WDI/PIP (2023–24, income basis); OECD IDD (~0.39–0.40); IMF WEO 2024; WID.world top-10% income (46.8%), bottom-50% (13.4%), wealth (~69.5–70%).',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=US',
  },
  {
    id: 'cn',
    code: 'FILE-CN',
    country: 'China',
    gdpPaperT: '$19.50T',
    wbGdp2024T: 18.93,
    gdpCapPaper: '$13,862',
    wbGdpCap2024: 13441,
    imfPppCap2024: 27189,
    giniPaper: 36.0,
    wbGini: 35.7,
    oecdGini: 36.0,
    giniBasis: 'Income',
    giniYearNote: 'Recent household survey (Income)',
    top10Income: 43.0,
    bottom50Income: null,
    top10WealthPaper: 68.0,
    top10WealthWid: 68.0,
    folderBg: '#6B5524',
    folderInk: '#F7F2E8',
    folderMuted: '#EFE0BE',
    image: '/src/assets/images/editorial_maritime_port_grid_1797595651033.jpg',
    scrim: 'rgba(74, 56, 18, 0.80)',
    initPos: { x: 632, y: 34, rot: -1.6 },
    headline: 'Close to Brazil in average output, 14+ Gini points lower.',
    summary:
      'Second-largest global economy. Adjusting for local living costs (IMF PPP) doubles China’s GDP per capita from $13,441 to $27,189. Top 10% receive ~43% of income and hold ~68% of wealth.',
    auditNote:
      'World Bank WDI 2024 ($18.93T nominal); PIP Gini (~35.7–36.0); IMF WEO ICP-2021 PPP ($27,189); WID.world top-10% income (~43%) & wealth (~65–70%).',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=CN',
  },
  {
    id: 'br',
    code: 'FILE-BR',
    country: 'Brazil',
    gdpPaperT: '$2.28T',
    wbGdp2024T: 2.19,
    gdpCapPaper: '$10,713',
    wbGdpCap2024: 10282,
    imfPppCap2024: 22343,
    giniPaper: 50.3,
    wbGini: 51.6,
    oecdGini: 50.0,
    giniBasis: 'Income',
    giniYearNote: '2023 (51.6) / 2024 (50.3)',
    top10Income: 59.1,
    bottom50Income: 9.3,
    top10WealthPaper: 71.9,
    top10WealthWid: 70.1,
    folderBg: '#464A2B',
    folderInk: '#F7F2E8',
    folderMuted: '#D9DFC8',
    image: '/src/assets/images/editorial_industrial_capital_1797645848001.jpg',
    scrim: 'rgba(42, 46, 24, 0.80)',
    initPos: { x: 48, y: 268, rot: 1.9 },
    headline: 'Entrenched income and asset concentration.',
    summary:
      'GDP per capita sits close to China, yet Brazil’s Gini index (50.3–51.6) is far higher. The richest 10% receive 59.1% of income (bottom 50%: 9.3%) and hold ~70–72% of total wealth.',
    auditNote:
      'World Bank WDI 2024 ($2.19T nominal); PIP (51.6 in 2023, 50.3 in 2024); OECD (~0.48–0.52); IMF WEO 2024 PPP ($22,343); WID.world.',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=BR',
  },
  {
    id: 'za',
    code: 'FILE-ZA',
    country: 'South Africa',
    gdpPaperT: '$0.45T',
    wbGdp2024T: 0.401,
    gdpCapPaper: '$6,600',
    wbGdpCap2024: 6600,
    imfPppCap2024: 15750,
    giniPaper: 54.1,
    wbGini: 54.1,
    oecdGini: 61.5,
    giniBasis: 'Consumption',
    giniYearNote: 'Recent IES (Consumption); older WB 63.0',
    top10Income: 66.3,
    bottom50Income: 5.6,
    top10WealthPaper: 85.7,
    top10WealthWid: 85.7,
    folderBg: '#7A1C1F',
    folderInk: '#F7F2E8',
    folderMuted: '#F1D2D2',
    image: '/src/assets/images/macro_torn_red_banknote_1798203919549.jpg',
    scrim: 'rgba(92, 18, 22, 0.82)',
    initPos: { x: 356, y: 262, rot: -2.1 },
    headline: 'Smallest GDP in the study — sharpest concentration.',
    summary:
      'Demonstrates that economy size reveals nothing about fairness. Top 10% receive ~66.3% of income (bottom 50%: ~5.6%) and hold an estimated ~85.7% of total wealth.',
    auditNote:
      'World Bank WDI 2024 ($401B nominal); recent IES consumption Gini (54.1) vs older World Bank/OECD (60–63); IMF WEO 2024 PPP ($15,750); WID.world.',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=ZA',
  },
  {
    id: 'in',
    code: 'FILE-IN',
    country: 'India',
    gdpPaperT: '$3.91T',
    wbGdp2024T: 3.76,
    gdpCapPaper: '$2,670',
    wbGdpCap2024: 2591,
    imfPppCap2024: 10807,
    giniPaper: 25.5,
    wbGini: 25.5,
    oecdGini: 25.5,
    giniBasis: 'Consumption',
    giniYearNote: '2022–23 HCES (Consumption)',
    top10Income: 58.0,
    bottom50Income: 15.0,
    top10WealthPaper: 65.0,
    top10WealthWid: 65.0,
    folderBg: '#B8A889',
    folderInk: '#0A0A0A',
    folderMuted: '#3E362A',
    image: '/src/assets/images/macro_fingerprint_redacted_ledger_1798203918708.jpg',
    scrim: 'rgba(208, 194, 166, 0.80)',
    initPos: { x: 650, y: 268, rot: 2.3 },
    headline: 'Low consumption Gini (25.5) masks high income/wealth concentration.',
    summary:
      'India’s Gini (2022–23 HCES) measures household consumption, not income. Because wealthier households save far more than they spend, WID income/wealth estimates reveal top 10% hold ~58% of income and ~65% of wealth.',
    auditNote:
      'World Bank WDI 2024 ($3.76T nominal); 2022–23 HCES (25.5 consumption basis); IMF WEO 2024 PPP ($10,807); WID.world (2024 report).',
    sourceUrl: 'https://data.worldbank.org/indicator/SI.POV.GINI?locations=IN',
  },
];

export const VERIFIED_SOURCES = [
  {
    name: 'World Bank — WDI & PIP',
    note: '2024 Nominal GDP, GDP/cap (USD) & Gini Index with basis flags',
    url: 'https://data.worldbank.org/indicator/SI.POV.GINI',
  },
  {
    name: 'IMF — World Economic Outlook',
    note: '2024 GDP per capita PPP (ICP-2021 int’l dollars)',
    url: 'https://www.imf.org/en/Publications/WEO',
  },
  {
    name: 'World Inequality Database',
    note: 'Top-10% / Bottom-50% income & Top-10% net wealth shares',
    url: 'https://wid.world/data/',
  },
  {
    name: 'OECD — IDD Database',
    note: 'Post-tax disposable-income Gini benchmarks (×100 scale)',
    url: 'https://www.oecd.org/en/data/datasets/income-and-wealth-distribution-database.html',
  },
];
