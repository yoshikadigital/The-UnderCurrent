export type FlowCategory = 'All' | 'Capital & FDI' | 'Trade & Exports' | 'Offshore & Tax' | 'Policy Rates';

export interface FinancialHub {
  code: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  region: string;
  role: 'Reserve Center' | 'Trade Gateway' | 'Offshore Node' | 'Policy Hub';
  outflowIdx: number; // Relative index 0-100
  note: string;
}

export interface BilateralFlow {
  id: string;
  from: string;
  to: string;
  category: Exclude<FlowCategory, 'All'>;
  volumeBn: number; // Illustrative / harmonized annual corridor scale ($B)
  changePct: number;
  riskLevel: 'Elevated' | 'Moderate' | 'Baseline';
  provenance: 'Public Data' | 'Illustrative Simulation';
  summary: string;
}

export const FINANCIAL_HUBS: FinancialHub[] = [
  { code: 'NYC', city: 'New York', country: 'United States', lat: 40.71, lon: -74.01, region: 'North America', role: 'Reserve Center', outflowIdx: 98, note: 'Primary dollar clearing hub, Treasury settlement, and passive equity fund domicile.' },
  { code: 'LDN', city: 'London', country: 'United Kingdom', lat: 51.51, lon: -0.13, region: 'Europe', role: 'Reserve Center', outflowIdx: 92, note: 'Global FX turnover center bridging European savings with dollar offshore lending.' },
  { code: 'FRA', city: 'Frankfurt', country: 'Germany', lat: 50.11, lon: 8.68, region: 'Europe', role: 'Policy Hub', outflowIdx: 74, note: 'Eurozone monetary policy headquarters and advanced manufacturing export clearing hub.' },
  { code: 'ZRH', city: 'Zurich', country: 'Switzerland', lat: 47.37, lon: 8.54, region: 'Europe', role: 'Offshore Node', outflowIdx: 71, note: 'Cross-border private wealth custody and reserve-currency safe-haven gateway.' },
  { code: 'LUX', city: 'Luxembourg', country: 'Luxembourg', lat: 49.61, lon: 6.13, region: 'Europe', role: 'Offshore Node', outflowIdx: 68, note: 'Major European investment fund domicile and corporate holding conduit.' },
  { code: 'DXB', city: 'Dubai', country: 'UAE', lat: 25.2, lon: 55.27, region: 'Middle East', role: 'Trade Gateway', outflowIdx: 64, note: 'Rapidly expanding energy-surplus and commodity re-export corridor.' },
  { code: 'SGP', city: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82, region: 'Asia-Pacific', role: 'Trade Gateway', outflowIdx: 84, note: 'ASEAN wealth, shipping finance, and USD-SGD liquidity nexus.' },
  { code: 'HKG', city: 'Hong Kong', country: 'Hong Kong SAR', lat: 22.32, lon: 114.17, region: 'Asia-Pacific', role: 'Offshore Node', outflowIdx: 79, note: 'Portfolio capital bridge linking global institutional funds to mainland Chinese issuers.' },
  { code: 'TYO', city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.65, region: 'Asia-Pacific', role: 'Policy Hub', outflowIdx: 81, note: 'Largest net external creditor economy and source of global carry-trade liquidity.' },
  { code: 'PVG', city: 'Shanghai', country: 'China', lat: 31.23, lon: 121.47, region: 'Asia-Pacific', role: 'Trade Gateway', outflowIdx: 88, note: 'Industrial export powerhouse managing global goods trade settlement.' },
  { code: 'CAY', city: 'George Town', country: 'Cayman Islands', lat: 19.3, lon: -81.38, region: 'Americas', role: 'Offshore Node', outflowIdx: 76, note: 'Primary jurisdiction for cross-border hedge fund structures and dollar bond SPVs.' },
  { code: 'SYD', city: 'Sydney', country: 'Australia', lat: -33.87, lon: 151.21, region: 'Asia-Pacific', role: 'Reserve Center', outflowIdx: 56, note: 'Commodity-linked pension savings pool feeding global equity markets.' },
  { code: 'SAO', city: 'São Paulo', country: 'Brazil', lat: -23.55, lon: -46.63, region: 'Latin America', role: 'Trade Gateway', outflowIdx: 52, note: 'Latin American agribusiness export and sovereign yield corridor.' },
];

export const BILATERAL_FLOWS: BilateralFlow[] = [
  { id: 'f-nyc-ldn', from: 'NYC', to: 'LDN', category: 'Capital & FDI', volumeBn: 418, changePct: 14.2, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Deepest transatlantic institutional debt and FX swap corridor.' },
  { id: 'f-nyc-cay', from: 'NYC', to: 'CAY', category: 'Offshore & Tax', volumeBn: 342, changePct: 19.4, riskLevel: 'Elevated', provenance: 'Illustrative Simulation', summary: 'Illustrative proxy of pooled hedge-fund and structured-credit flows routing offshore.' },
  { id: 'f-ldn-dxb', from: 'LDN', to: 'DXB', category: 'Capital & FDI', volumeBn: 194, changePct: 26.8, riskLevel: 'Elevated', provenance: 'Illustrative Simulation', summary: 'Growing wealth-management and real-asset allocation linking Europe to Gulf hubs.' },
  { id: 'f-lux-fra', from: 'LUX', to: 'FRA', category: 'Offshore & Tax', volumeBn: 215, changePct: 6.1, riskLevel: 'Moderate', provenance: 'Public Data', summary: 'Fund-domicile reinvestment into Eurozone sovereign and corporate credit.' },
  { id: 'f-zrh-ldn', from: 'ZRH', to: 'LDN', category: 'Capital & FDI', volumeBn: 162, changePct: 4.5, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Private-banking asset flows and multi-currency liquidity clearing.' },
  { id: 'f-sgp-hkg', from: 'SGP', to: 'HKG', category: 'Offshore & Tax', volumeBn: 229, changePct: 11.7, riskLevel: 'Moderate', provenance: 'Illustrative Simulation', summary: 'Dual-hub Asian private wealth allocation and regional treasury routing.' },
  { id: 'f-pvg-nyc', from: 'PVG', to: 'NYC', category: 'Trade & Exports', volumeBn: 486, changePct: -8.3, riskLevel: 'Moderate', provenance: 'Public Data', summary: 'Goods trade surplus recycling back into dollar-denominated liquidity instruments.' },
  { id: 'f-pvg-sgp', from: 'PVG', to: 'SGP', category: 'Trade & Exports', volumeBn: 274, changePct: 22.4, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Supply-chain diversification shifting intermediate assembly through ASEAN ports.' },
  { id: 'f-tyo-nyc', from: 'TYO', to: 'NYC', category: 'Policy Rates', volumeBn: 388, changePct: 9.2, riskLevel: 'Elevated', provenance: 'Public Data', summary: 'Rate-differential yield-seeking flows into U.S. Treasuries and equities.' },
  { id: 'f-tyo-syd', from: 'TYO', to: 'SYD', category: 'Policy Rates', volumeBn: 141, changePct: 13.6, riskLevel: 'Moderate', provenance: 'Public Data', summary: 'Yen carry-trade exposure against higher-yielding Australian assets.' },
  { id: 'f-fra-nyc', from: 'FRA', to: 'NYC', category: 'Policy Rates', volumeBn: 296, changePct: 7.4, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Transatlantic interest-rate spread capital rebalancing.' },
  { id: 'f-sao-nyc', from: 'SAO', to: 'NYC', category: 'Trade & Exports', volumeBn: 118, changePct: 5.9, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Commodity export dollar settlement and sovereign Eurobond issuance.' },
  { id: 'f-cay-lux', from: 'CAY', to: 'LUX', category: 'Offshore & Tax', volumeBn: 184, changePct: 16.3, riskLevel: 'Elevated', provenance: 'Illustrative Simulation', summary: 'Cross-border feeder fund conduits linking Caribbean and EU domiciles.' },
  { id: 'f-hkg-tyo', from: 'HKG', to: 'TYO', category: 'Capital & FDI', volumeBn: 152, changePct: 10.1, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Regional equity rebalancing and semiconductor supply-chain investment.' },
  { id: 'f-dxb-sgp', from: 'DXB', to: 'SGP', category: 'Trade & Exports', volumeBn: 168, changePct: 18.2, riskLevel: 'Moderate', provenance: 'Public Data', summary: 'Energy transit and maritime commodity finance corridor.' },
  { id: 'f-syd-pvg', from: 'SYD', to: 'PVG', category: 'Trade & Exports', volumeBn: 204, changePct: -3.4, riskLevel: 'Baseline', provenance: 'Public Data', summary: 'Raw materials and energy exports sensitive to Chinese industrial cycles.' },
];

/**
 * Simplified continent landmass polygons (lon, lat) for crisp dot-matrix
 * orthographic Canvas projection — zero external geoJSON fetch required.
 */
export const WORLD_POLYGONS: [number, number][][] = [
  // North America
  [[-168, 66], [-152, 70], [-134, 70], [-112, 68], [-94, 68], [-82, 63], [-76, 56], [-64, 59], [-55, 51], [-66, 44], [-71, 41], [-76, 35], [-81, 25], [-84, 30], [-94, 29], [-97, 22], [-89, 21], [-83, 10], [-79, 9], [-85, 11], [-94, 16], [-105, 20], [-111, 28], [-117, 32], [-124, 41], [-125, 49], [-134, 57], [-146, 61], [-162, 56], [-168, 66]],
  // Greenland
  [[-56, 60], [-42, 61], [-22, 70], [-18, 80], [-36, 83], [-58, 80], [-69, 75], [-56, 60]],
  // South America
  [[-79, 9], [-68, 12], [-54, 6], [-48, -1], [-35, -7], [-39, -15], [-42, -23], [-52, -33], [-62, -40], [-67, -54], [-74, -52], [-73, -40], [-71, -18], [-81, -5], [-79, 9]],
  // Europe
  [[-9, 37], [-9, 43], [-2, 48], [3, 51], [9, 54], [10, 58], [5, 62], [15, 69], [30, 70], [42, 67], [58, 67], [58, 52], [44, 44], [30, 46], [26, 40], [20, 39], [15, 41], [13, 45], [5, 43], [-1, 37], [-9, 37]],
  // UK & Ireland
  [[-6, 50], [2, 51], [1, 56], [-4, 59], [-7, 55], [-6, 50]],
  // Africa
  [[-17, 15], [-13, 28], [-6, 36], [11, 37], [25, 32], [33, 31], [43, 12], [51, 12], [42, -2], [39, -16], [33, -26], [25, -34], [18, -34], [14, -22], [12, -6], [8, 4], [-2, 5], [-14, 10], [-17, 15]],
  // Madagascar
  [[44, -25], [47, -25], [50, -14], [47, -14], [44, -25]],
  // Asia
  [[30, 41], [40, 44], [52, 52], [58, 67], [84, 73], [118, 72], [152, 70], [176, 65], [164, 58], [144, 54], [134, 44], [128, 36], [121, 39], [122, 31], [116, 22], [108, 19], [104, 2], [99, 13], [92, 22], [80, 9], [72, 20], [64, 25], [54, 26], [42, 14], [35, 30], [27, 37], [30, 41]],
  // Japan
  [[130, 31], [135, 34], [141, 36], [145, 44], [141, 44], [139, 39], [132, 35], [130, 31]],
  // Australia
  [[114, -22], [124, -17], [136, -12], [146, -18], [153, -27], [150, -37], [139, -35], [126, -32], [115, -34], [114, -22]],
  // New Zealand
  [[167, -46], [173, -41], [178, -37], [174, -35], [170, -40], [167, -46]],
];
