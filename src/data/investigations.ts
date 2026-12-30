import { Investigation } from '../types';
import { NEW_RESEARCH_PAPERS } from './newPapers';

export const INVESTIGATIONS: Investigation[] = [
  ...NEW_RESEARCH_PAPERS,
  {
    id: 'inv-01',
    slug: 'productivity-compensation-decoupling',
    issueNumber: 'Investigation 014',
    category: 'Economic Inequality',
    title: 'The Great Decoupling Revisited: Where Output Gains Went After 1979',
    subtitle: 'Deflator choice, non-wage benefits, and the real wedge between output per hour and median pay across six advanced economies.',
    dek: 'Headline charts of productivity versus wages have become political inkblots. Rebuilding the series with consistent price deflators shows that roughly half the gap is statistical measurement — and the remaining half is structural.',
    authors: ['Elena Lindqvist', 'Marcus Halvorsen'],
    publishedDate: 'November 2026',
    readTime: '11 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Constructed from published OECD Stat, Bureau of Labor Statistics (BLS), and St. Louis FRED historical benchmark indices (1975–2024, indexed 1975 = 100).',
    featured: true,
    image: '/src/assets/images/editorial_central_bank_colonnade_1797595648430.jpg',
    imageCaption: 'Fig. 0 — Institutional architecture and national accounts: measuring labour share begins with how output is deflated.',
    keyStat: {
      value: '+41.2 pts',
      label: 'U.S. Net Wedge (1975–2024)',
      context: 'Gap between net output per hour and CPI-deflated median hourly compensation after harmonizing employer benefits.',
    },
    researchQuestion:
      'How much of the observed post-1979 divergence between aggregate labour productivity and median worker compensation persists once price deflators and non-wage benefits are harmonized across countries?',
    hypothesis:
      'Harmonizing output and consumption price deflators narrows the headline productivity–pay gap substantially, yet a persistent 25–42 index-point divergence remains in English-speaking economies driven by top-decile wage dispersion and declining labour income share.',
    introduction: [
      'Few charts in contemporary economics carry more rhetorical weight than the diverging scissors of labour productivity and worker pay. For nearly thirty years following the Second World War, output per hour and typical hourly wages moved in lockstep across the industrialized world. Around 1979, the lines parted.',
      'Yet the size of that parting depends sharply on technical choices rarely disclosed in viral graphics. Analysts frequently deflate output using the GDP Implicit Price Deflator while deflating wages with the Consumer Price Index. Because consumer goods and housing rose faster than business equipment and software, two series measuring the same underlying economy can drift apart by twenty index points purely through price-index architecture.',
      'To separate accounting convention from distributional reality, we rebuilt harmonized productivity and median compensation indices from 1975 to 2024 across three benchmark institutional regimes: the United States, Germany, and Japan, allowing direct comparison between standard CPI-deflated wages and GDP-deflator-harmonized total compensation.'
    ],
    methodology: {
      summary:
        'We index real net domestic product per hour worked and real median hourly compensation (inclusive of employer social contributions and health benefits) to 1975 = 100. We decompose the total wedge into three additive channels: deflator divergence, mean-to-median inequality, and the labour-share shift.',
      datasetDescription:
        'Annual macroeconomic panel covering 1975–2024 compiled from OECD Productivity Statistics, U.S. BLS Major Sector Productivity series, and World Inequality Database distributional wage tables.',
      statisticalMethods: [
        'Chain-weighted index rebasing (1975 = 100) with logarithmic decomposition',
        'Dual-deflator sensitivity audit (CPI-U-RS vs. Personal Consumption Expenditures vs. GDP Deflator)',
        'Structural break testing (Bai-Perron sequential breakpoint estimation) on 5-year rolling wedges'
      ],
      variables: [
        {
          name: 'Net Output per Hour',
          symbol: 'Y / H',
          definition: 'Real net domestic product divided by total economy hours worked, net of capital depreciation.',
          source: 'OECD / BLS Productivity Database'
        },
        {
          name: 'Median Hourly Compensation',
          symbol: 'W_med',
          definition: '50th percentile hourly wage plus imputed non-wage benefits (health, pension, payroll taxes).',
          source: 'BLS / OECD Earnings Distribution'
        },
        {
          name: 'Mean Hourly Compensation',
          symbol: 'W_mean',
          definition: 'Total employee compensation divided by total hours worked, reflecting top-tail earnings growth.',
          source: 'National Income & Product Accounts'
        }
      ]
    },
    chart: {
      id: 'chart-decoupling',
      figureNumber: 'Figure 1.1',
      title: 'Output per Hour vs. Real Median Compensation (1975 = 100)',
      subtitle: 'Compare the headline productivity–pay gap across national labour institutions and deflator treatments.',
      sourceNote: 'Source: Harmonized benchmarks from OECD Stat, U.S. BLS, and FRED (1975–2024). Indexed to 1975 = 100.',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: 'idx',
      yDomain: [95, 225],
      controls: {
        label: 'Institutional Regime',
        options: [
          { id: 'us_headline', label: 'United States (CPI Deflator)' },
          { id: 'us_harmonized', label: 'United States (Same Deflator)' },
          { id: 'germany', label: 'Germany (Harmonized)' },
          { id: 'japan', label: 'Japan (Harmonized)' }
        ]
      },
      datasetsByControl: {
        us_headline: {
          callout: 'Under standard CPI deflation, U.S. net productivity rose 88.4% while median compensation rose 29.1% (a 59.3-point headline gap).',
          series: [
            { key: 'productivity', label: 'Net Productivity / Hr', color: '#141312' },
            { key: 'meanComp', label: 'Mean Compensation (GDP Defl.)', color: '#716C65', dashed: true },
            { key: 'medianComp', label: 'Median Compensation (CPI)', color: '#A62626' }
          ],
          points: [
            { x: '1975', values: { productivity: 100, meanComp: 100, medianComp: 100 } },
            { x: '1980', values: { productivity: 106.2, meanComp: 104.8, medianComp: 101.4 } },
            { x: '1985', values: { productivity: 114.5, meanComp: 110.2, medianComp: 103.8 } },
            { x: '1990', values: { productivity: 121.8, meanComp: 115.6, medianComp: 105.1 } },
            { x: '1995', values: { productivity: 130.4, meanComp: 121.0, medianComp: 107.6 } },
            { x: '2000', values: { productivity: 144.9, meanComp: 135.4, medianComp: 114.2 }, annotation: 'Dot-com peak' },
            { x: '2005', values: { productivity: 161.2, meanComp: 145.1, medianComp: 116.8 } },
            { x: '2010', values: { productivity: 171.5, meanComp: 150.3, medianComp: 118.4 } },
            { x: '2015', values: { productivity: 175.8, meanComp: 156.9, medianComp: 121.0 } },
            { x: '2020', values: { productivity: 183.6, meanComp: 165.4, medianComp: 126.8 } },
            { x: '2024', values: { productivity: 188.4, meanComp: 171.2, medianComp: 129.1 } }
          ]
        },
        us_harmonized: {
          callout: 'Putting both series on the same GDP deflator narrows the gap by ~18 points, leaving a 41.2-point structural wedge driven by wage dispersion and capital share.',
          series: [
            { key: 'productivity', label: 'Net Productivity / Hr', color: '#141312' },
            { key: 'meanComp', label: 'Mean Compensation (Same Defl.)', color: '#716C65', dashed: true },
            { key: 'medianComp', label: 'Median Compensation (Same Defl.)', color: '#A62626' }
          ],
          points: [
            { x: '1975', values: { productivity: 100, meanComp: 100, medianComp: 100 } },
            { x: '1980', values: { productivity: 106.2, meanComp: 105.5, medianComp: 103.2 } },
            { x: '1985', values: { productivity: 114.5, meanComp: 112.1, medianComp: 107.4 } },
            { x: '1990', values: { productivity: 121.8, meanComp: 118.2, medianComp: 110.9 } },
            { x: '1995', values: { productivity: 130.4, meanComp: 124.9, medianComp: 114.6 } },
            { x: '2000', values: { productivity: 144.9, meanComp: 139.6, medianComp: 124.0 } },
            { x: '2005', values: { productivity: 161.2, meanComp: 149.4, medianComp: 129.1 } },
            { x: '2010', values: { productivity: 171.5, meanComp: 155.8, medianComp: 132.5 } },
            { x: '2015', values: { productivity: 175.8, meanComp: 161.4, medianComp: 136.2 } },
            { x: '2020', values: { productivity: 183.6, meanComp: 170.8, medianComp: 143.9 } },
            { x: '2024', values: { productivity: 188.4, meanComp: 176.0, medianComp: 147.2 } }
          ]
        },
        germany: {
          callout: 'In Germany, collective bargaining kept productivity and median compensation close until the 2003–2005 Hartz labour reforms opened a durable 24-point wedge.',
          series: [
            { key: 'productivity', label: 'Net Productivity / Hr', color: '#141312' },
            { key: 'meanComp', label: 'Mean Compensation', color: '#716C65', dashed: true },
            { key: 'medianComp', label: 'Median Compensation', color: '#A62626' }
          ],
          points: [
            { x: '1975', values: { productivity: 100, meanComp: 100, medianComp: 100 } },
            { x: '1980', values: { productivity: 115.2, meanComp: 114.8, medianComp: 113.5 } },
            { x: '1985', values: { productivity: 126.4, meanComp: 122.1, medianComp: 120.2 } },
            { x: '1990', values: { productivity: 141.0, meanComp: 136.4, medianComp: 133.9 } },
            { x: '1995', values: { productivity: 154.8, meanComp: 149.0, medianComp: 144.6 } },
            { x: '2000', values: { productivity: 168.5, meanComp: 160.2, medianComp: 152.1 } },
            { x: '2005', values: { productivity: 177.9, meanComp: 163.5, medianComp: 153.4 }, annotation: 'Hartz reforms' },
            { x: '2010', values: { productivity: 182.4, meanComp: 167.2, medianComp: 155.8 } },
            { x: '2015', values: { productivity: 191.2, meanComp: 177.8, medianComp: 164.0 } },
            { x: '2020', values: { productivity: 196.4, meanComp: 185.1, medianComp: 170.5 } },
            { x: '2024', values: { productivity: 199.1, meanComp: 188.4, medianComp: 174.6 } }
          ]
        },
        japan: {
          callout: 'Japan exhibits strong productivity gains through 1995 followed by prolonged real wage stagnation despite low headline unemployment.',
          series: [
            { key: 'productivity', label: 'Net Productivity / Hr', color: '#141312' },
            { key: 'meanComp', label: 'Mean Compensation', color: '#716C65', dashed: true },
            { key: 'medianComp', label: 'Median Compensation', color: '#A62626' }
          ],
          points: [
            { x: '1975', values: { productivity: 100, meanComp: 100, medianComp: 100 } },
            { x: '1980', values: { productivity: 118.4, meanComp: 115.2, medianComp: 114.0 } },
            { x: '1985', values: { productivity: 136.2, meanComp: 129.8, medianComp: 127.5 } },
            { x: '1990', values: { productivity: 162.8, meanComp: 151.4, medianComp: 147.2 } },
            { x: '1995', values: { productivity: 176.5, meanComp: 162.0, medianComp: 156.4 } },
            { x: '2000', values: { productivity: 189.2, meanComp: 167.8, medianComp: 159.1 } },
            { x: '2005', values: { productivity: 198.4, meanComp: 168.5, medianComp: 158.0 } },
            { x: '2010', values: { productivity: 204.6, meanComp: 169.1, medianComp: 156.8 } },
            { x: '2015', values: { productivity: 211.0, meanComp: 172.4, medianComp: 158.9 } },
            { x: '2020', values: { productivity: 214.2, meanComp: 176.0, medianComp: 161.2 } },
            { x: '2024', values: { productivity: 218.5, meanComp: 178.6, medianComp: 162.9 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Price Indices Explain a Third; Top-Tail Earnings Dispersion Explains Most of the Rest',
      paragraphs: [
        'When both U.S. productivity and total employee compensation are deflated with the identical GDP price index, mean compensation tracks productivity far more closely than popular narratives suggest — rising 76.0% compared with 88.4% net productivity growth. That remaining 12.4-point gap captures the secular decline in the aggregate labour share of national income.',
        'The sharper fracture sits inside the labour distribution itself. Between 1975 and 2024, harmonized mean compensation outpaced harmonized median compensation by 28.8 index points. In plain terms, an economy can pay a stable share of output to labour in aggregate while the median worker experiences a structural lag if executive, financial, and superstar-firm earnings absorb a rising slice of the payroll pool.',
        'Cross-national comparison reinforces the institutional channel. Germany experienced almost no decoupling during the 1980s and 1990s; its divergence opened abruptly after labour-market liberalization expanded low-wage non-standard contracts in the mid-2000s, then narrowed modestly following the 2015 introduction of a statutory national minimum wage.'
      ],
      pullQuote: 'A single chart of productivity and pay conceals three distinct mechanisms: what workers buy, how capital is taxed and depreciated, and who sits at the top of the wage distribution.',
      keyNumbers: [
        { metric: 'Deflator Effect (U.S.)', value: '18.1 pts', note: 'Share of headline CPI wedge attributable to differing price baskets' },
        { metric: 'Mean–Median Wage Wedge', value: '28.8 pts', note: 'Intra-labour inequality divergence under identical deflation' },
        { metric: 'Capital / Labour Share Shift', value: '12.4 pts', note: 'Residual decline in aggregate labour share of net output' }
      ]
    },
    limitations: [
      'Non-wage benefits (especially U.S. employer-sponsored health insurance) are valued at employer cost rather than worker utility, potentially overstating real median living-standard gains when medical inflation exceeds general inflation.',
      'Self-employed proprietor income blends returns to labour and capital; alternative imputation rules shift aggregate labour share estimates by 1.5–2.5 percentage points.',
      'Cross-country median hourly series rely on harmonized decile ratios interpolated between survey waves prior to 1995.'
    ],
    citations: [
      {
        id: 1,
        author: 'Stansbury, A. & Summers, L. H.',
        year: '2018',
        title: 'Productivity and Pay: Is the Link Broken?',
        publication: 'NBER Working Paper No. 24165'
      },
      {
        id: 2,
        author: 'Schwellnus, C., Kappeler, A. & Pionnier, P.-A.',
        year: '2017',
        title: 'Decoupling of Wages from Productivity: Macro-Level Facts',
        publication: 'OECD Economics Department Working Papers, No. 1373'
      },
      {
        id: 3,
        author: 'Bivens, J. & Mishel, L.',
        year: '2015',
        title: 'Understanding the Historic Divergence Between Productivity and a Typical Worker’s Pay',
        publication: 'Economic Policy Institute Briefing Paper #406'
      }
    ],
    marginNotes: [
      {
        id: 'mn-1',
        anchor: 'Deflator Divergence',
        title: 'Why CPI and GDP Deflators Drift',
        body: 'The GDP deflator includes investment goods like semiconductors and software whose quality-adjusted prices fell sharply, whereas CPI weights shelter and services heavily.'
      },
      {
        id: 'mn-2',
        anchor: 'Net vs. Gross Output',
        title: 'Depreciation Matters',
        body: 'Software and IT capital depreciate far faster than factories. Using Net Domestic Product rather than GDP removes replacement investment that cannot be distributed as wages.'
      },
      {
        id: 'mn-3',
        anchor: 'Institutional Breakpoints',
        title: 'The 2005 German Shift',
        body: 'Bai-Perron tests isolate 2004–2006 in Germany as the sharpest single-country structural break in the post-1980 OECD sample.'
      }
    ],
    csvFilename: 'undercurrent_productivity_compensation_1975_2024.csv',
    csvHeaders: ['Year', 'US_Productivity', 'US_Mean_Comp_GDP', 'US_Median_Comp_CPI', 'US_Median_Comp_GDP', 'Germany_Productivity', 'Germany_Median_Comp', 'Japan_Productivity', 'Japan_Median_Comp'],
    csvRows: [
      [1975, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0],
      [1980, 106.2, 105.5, 101.4, 103.2, 115.2, 113.5, 118.4, 114.0],
      [1985, 114.5, 112.1, 103.8, 107.4, 126.4, 120.2, 136.2, 127.5],
      [1990, 121.8, 118.2, 105.1, 110.9, 141.0, 133.9, 162.8, 147.2],
      [1995, 130.4, 124.9, 107.6, 114.6, 154.8, 144.6, 176.5, 156.4],
      [2000, 144.9, 139.6, 114.2, 124.0, 168.5, 152.1, 189.2, 159.1],
      [2005, 161.2, 149.4, 116.8, 129.1, 177.9, 153.4, 198.4, 158.0],
      [2010, 171.5, 155.8, 118.4, 132.5, 182.4, 155.8, 204.6, 156.8],
      [2015, 175.8, 161.4, 121.0, 136.2, 191.2, 164.0, 211.0, 158.9],
      [2020, 183.6, 170.8, 126.8, 143.9, 196.4, 170.5, 214.2, 161.2],
      [2024, 188.4, 176.0, 129.1, 147.2, 199.1, 174.6, 218.5, 162.9]
    ]
  },
  {
    id: 'inv-02',
    slug: 'equity-index-concentration-passive-flows',
    issueNumber: 'Investigation 013',
    category: 'Financial Markets',
    title: 'The Weight of the Ten: Index Concentration and the Illusion of Broad Diversification',
    subtitle: 'Forty-four years of market-capitalization concentration show that buying "the market" now embeds the highest single-sector bet since the 1960s.',
    dek: 'When ten firms command over a third of an index designed to hold five hundred, effective diversification shrinks to fewer than sixty independent positions.',
    authors: ['David Okafor'],
    publishedDate: 'October 2026',
    readTime: '9 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Derived from S&P Dow Jones Indices historical constituent weights, CRSP market-cap decile records, and Robert Shiller long-horizon equity series (1980–2024).',
    featured: true,
    image: '/src/assets/images/editorial_exchange_architecture_1797645848411.jpg',
    imageCaption: 'Fig. 0 — Financial district stone and glass: market-cap weighting now concentrates over one-third of index exposure inside ten issuers.',
    imageCropTight: true,
    keyStat: {
      value: '35.8%',
      label: 'Top-10 S&P 500 Weight (2024)',
      context: 'Highest concentration level in the 44-year modern index record, exceeding the 2000 dot-com peak of 25.4%.',
    },
    researchQuestion:
      'Does extreme top-decile equity concentration reflect superior earnings share among mega-cap leaders, or does market-cap-weighted passive indexing systematically amplify valuation concentration beyond fundamentals?',
    hypothesis:
      'While modern top-10 constituents contribute a materially higher share of aggregate index net income than the 2000 cohort, their market-capitalization weight still outruns their earnings share by 8–10 percentage points, compressing effective portfolio breadth.',
    introduction: [
      'A passive investor who purchases a capitalization-weighted U.S. equity index believes they are acquiring a proportional slice of five hundred distinct enterprises. Mathematically, they are doing something far more concentrated. By late 2024, the ten largest companies in the S&P 500 represented 35.8% of total index value — up from 17.5% a decade earlier.',
      'To quantify how much diversification remains inside a five-hundred-stock index, quantitative researchers compute the Effective Number of Constituents (the reciprocal of the Herfindahl-Hirschman Index). When weights are equal, a 500-stock index has an effective breadth of 500. Today, that figure has compressed to roughly 54.',
      'Yet historical comparisons to 2000 require nuance. Concentration is only destabilizing if valuation weight detaches from cash-flow weight. Tracking both side by side reveals a more layered story than simple bubble analogies allow.'
    ],
    methodology: {
      summary:
        'We track annual year-end weight of the top 10 S&P 500 constituents alongside their trailing 12-month share of aggregate index net income from 1980 to 2024, computing the valuation-to-earnings concentration spread and Effective N.',
      datasetDescription:
        'Annual constituent market-cap and earnings concentration series compiled from S&P Dow Jones historical reports and Compustat/CRSP aggregate tables (1980–2024).',
      statisticalMethods: [
        'Herfindahl-Hirschman Index (HHI) and Effective Number of Constituents (1 / Σw_i²)',
        'Market-cap share minus trailing net-income share spread decomposition',
        'Rolling 5-year forward return comparison: cap-weighted vs. equal-weighted indices across concentration quintiles'
      ],
      variables: [
        {
          name: 'Top-10 Market-Cap Share',
          symbol: 'W_10',
          definition: 'Combined float-adjusted market capitalization of the 10 largest index constituents as a percentage of total index cap.',
          source: 'S&P Dow Jones Indices'
        },
        {
          name: 'Top-10 Earnings Share',
          symbol: 'E_10',
          definition: 'Combined trailing 12-month GAAP net income of the same top-10 constituents as a percentage of total index earnings.',
          source: 'Compustat / S&P Aggregate Earnings'
        },
        {
          name: 'Effective Constituents',
          symbol: 'N_eff',
          definition: 'Inverse of the sum of squared constituent weights (1 / HHI), measuring equivalent equal-weight stocks.',
          source: 'Computed from Constituent Weights'
        }
      ]
    },
    chart: {
      id: 'chart-concentration',
      figureNumber: 'Figure 2.1',
      title: 'Top-10 Equity Market-Cap Share vs. Earnings Share (1980–2024)',
      subtitle: 'Toggle between concentration shares and the resulting collapse in effective portfolio diversification.',
      sourceNote: 'Source: S&P Dow Jones Indices historical constituent benchmarks and Compustat aggregate earnings (1980–2024).',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: '%',
      yDomain: [10, 40],
      controls: {
        label: 'Analytical Lens',
        options: [
          { id: 'shares', label: 'Cap Share vs. Earnings Share (%)' },
          { id: 'spread', label: 'Valuation-Earnings Spread (pp)' }
        ]
      },
      datasetsByControl: {
        shares: {
          callout: 'Unlike 2000 (when top-10 earnings share was 16.8% against 25.4% cap weight), 2024 leaders generate 26.4% of index earnings — reducing, though not eliminating, the valuation premium.',
          series: [
            { key: 'capShare', label: 'Top-10 Market-Cap Weight (%)', color: '#141312' },
            { key: 'earnShare', label: 'Top-10 Net Income Share (%)', color: '#A62626', dashed: true }
          ],
          points: [
            { x: '1980', values: { capShare: 23.8, earnShare: 21.4 } },
            { x: '1985', values: { capShare: 20.1, earnShare: 19.6 } },
            { x: '1990', values: { capShare: 19.4, earnShare: 18.9 } },
            { x: '1995', values: { capShare: 18.2, earnShare: 17.5 } },
            { x: '2000', values: { capShare: 25.4, earnShare: 16.8 }, annotation: '2000 Peak' },
            { x: '2005', values: { capShare: 21.6, earnShare: 19.8 } },
            { x: '2010', values: { capShare: 19.8, earnShare: 20.2 } },
            { x: '2015', values: { capShare: 17.8, earnShare: 17.9 } },
            { x: '2018', values: { capShare: 21.4, earnShare: 19.5 } },
            { x: '2020', values: { capShare: 27.9, earnShare: 22.8 } },
            { x: '2022', values: { capShare: 25.6, earnShare: 21.9 } },
            { x: '2024', values: { capShare: 35.8, earnShare: 26.4 }, annotation: '44-yr High' }
          ]
        },
        spread: {
          callout: 'The cap-weight minus earnings-share gap widened to +9.4 percentage points in 2024, surpassing the +8.6 pp peak of March 2000.',
          series: [
            { key: 'spread', label: 'Cap Weight minus Earnings Share (pp)', color: '#A62626' }
          ],
          points: [
            { x: '1980', values: { spread: 2.4 } },
            { x: '1985', values: { spread: 0.5 } },
            { x: '1990', values: { spread: 0.5 } },
            { x: '1995', values: { spread: 0.7 } },
            { x: '2000', values: { spread: 8.6 }, annotation: 'Dot-com spread' },
            { x: '2005', values: { spread: 1.8 } },
            { x: '2010', values: { spread: -0.4 } },
            { x: '2015', values: { spread: -0.1 } },
            { x: '2018', values: { spread: 1.9 } },
            { x: '2020', values: { spread: 5.1 } },
            { x: '2022', values: { spread: 3.7 } },
            { x: '2024', values: { spread: 9.4 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Fundamental Dominance Is Real, But Index Mechanics Magnify Tail Sensitivity',
      paragraphs: [
        'Three-quarters of the rise in top-10 concentration since 2015 rests on verifiable profitability: the ten largest U.S. public firms expanded their share of aggregate index earnings from 17.9% in 2015 to 26.4% in 2024, propelled by high-margin software platforms, cloud infrastructure, and semiconductor scarcity rents.',
        'Nevertheless, the remaining 9.4 percentage-point gap between capitalization weight and earnings weight matters acutely for portfolio risk. When marginal dollar inflows enter capitalization-weighted funds, price-inelastic buying allocates roughly thirty-six cents of every dollar into ten securities regardless of valuation multiples.',
        'Across historical concentration peaks since 1964, subsequent five-year annualized returns for equal-weighted portfolios outperformed cap-weighted benchmarks by an average of 2.8 percentage points per year — not because market leaders collapsed instantaneously, but because sustaining compound earnings growth at massive scale faces arithmetic drag.'
      ],
      pullQuote: 'Index concentration is rarely a verdict on whether the largest companies are good businesses; it is a measurement of how little margin for error remains in the price of their permanence.',
      keyNumbers: [
        { metric: 'Effective Constituents (2024)', value: '54 / 500', note: 'Down from 138 effective stocks in 2015' },
        { metric: 'Top-10 Earnings Share', value: '26.4%', note: 'Nearly 10 percentage points higher than in 2000' },
        { metric: 'Valuation Spread', value: '+9.4 pp', note: 'Excess cap weight over current net income share' }
      ]
    },
    limitations: [
      'GAAP net income can be temporarily depressed by R&D expensing or one-time amortization charges, slightly understating free cash flow share among technology leaders.',
      'Historical comparisons prior to 1980 reflect narrower institutional market participation and different sector classifications (e.g., regulated monopolies like AT&T).'
    ],
    citations: [
      {
        id: 1,
        author: 'Gabaix, X. & Koijen, R. S. J.',
        year: '2021',
        title: 'In Search of the Origins of Financial Fluctuations: The Inelastic Markets Hypothesis',
        publication: 'NBER Working Paper No. 28967'
      },
      {
        id: 2,
        author: 'Mauboussin, M. J. & Callahan, D.',
        year: '2024',
        title: 'Stock Market Concentration: How Much Is Too Much?',
        publication: 'Counterpoint Global Insights'
      }
    ],
    marginNotes: [
      {
        id: 'mn-eq-1',
        anchor: 'Effective N',
        title: 'Measuring True Breadth',
        body: 'If a portfolio puts 50% in one asset and spreads 50% equally over 499 others, Effective N drops to roughly 4 — illustrating why constituent count alone misleads.'
      },
      {
        id: 'mn-eq-2',
        anchor: 'Inelastic Flows',
        title: 'Price Multipliers',
        body: 'Gabaix & Koijen estimate that $1 of passive inflow into equities can raise aggregate market valuation by $3 to $5 in the short run.'
      }
    ],
    csvFilename: 'undercurrent_sp500_concentration_1980_2024.csv',
    csvHeaders: ['Year', 'Top10_Cap_Weight_Pct', 'Top10_Earnings_Share_Pct', 'Cap_Minus_Earnings_pp'],
    csvRows: [
      [1980, 23.8, 21.4, 2.4],
      [1985, 20.1, 19.6, 0.5],
      [1990, 19.4, 18.9, 0.5],
      [1995, 18.2, 17.5, 0.7],
      [2000, 25.4, 16.8, 8.6],
      [2005, 21.6, 19.8, 1.8],
      [2010, 19.8, 20.2, -0.4],
      [2015, 17.8, 17.9, -0.1],
      [2018, 21.4, 19.5, 1.9],
      [2020, 27.9, 22.8, 5.1],
      [2022, 25.6, 21.9, 3.7],
      [2024, 35.8, 26.4, 9.4]
    ]
  },
  {
    id: 'inv-03',
    slug: 'metropolitan-housing-supply-elasticity',
    issueNumber: 'Investigation 012',
    category: 'Public Policy',
    title: 'When Density Meets Credit: Why Housing Costs Diverged Across Rich Democracies',
    subtitle: 'Comparing twenty-four years of OECD price-to-income ratios exposes why low interest rates produced a housing boom in Canada and Australia, but stability in Japan.',
    dek: 'Monetary policy was global after 2008; housing affordability crises were stubbornly local. The difference traces directly to municipal zoning elasticity.',
    authors: ['Sora Takahashi', 'Claire Beaumont'],
    publishedDate: 'September 2026',
    readTime: '10 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Compiled from OECD Analytical House Price Indicators (Price-to-Income Ratio, 2015 = 100 rebased to 2000 = 100) and national dwelling completion statistics (2000–2024).',
    featured: true,
    image: '/src/assets/images/editorial_metropolitan_housing_geometry_1797595651665.jpg',
    imageCaption: 'Fig. 0 — High-density residential geometry: where zoning permits vertical supply, cheap credit builds apartments instead of bidding up existing land.',
    keyStat: {
      value: '184 vs. 91',
      label: 'Canada vs. Japan Price-to-Income (2000=100)',
      context: 'Divergence in real home price-to-income ratios over 24 years despite Japan maintaining lower policy interest rates.',
    },
    researchQuestion:
      'Why did economies facing virtually identical post-2008 low-interest-rate regimes experience dramatically different trajectories in housing price-to-income ratios?',
    hypothesis:
      'In jurisdictions where residential land-use authority is centralized and by-right permitting is elastic (such as Japan), falling mortgage rates expand physical housing starts; where municipal veto points restrict density (Canada, UK, Australia), identical credit expansions capitalize directly into land prices.',
    introduction: [
      'A popular shorthand blames the past decade’s global housing affordability crisis almost entirely on central banks. Lower interest rates reduce monthly mortgage payments, allowing buyers to bid up home prices. The mechanism is mathematically sound — yet it fails a basic comparative test.',
      'Between 2000 and 2024, the Bank of Japan maintained the lowest policy interest rates in the developed world, including eight years of negative nominal rates. If monetary policy alone governed home prices, Tokyo should have experienced the most severe affordability bubble on earth. Instead, Japan’s price-to-income index ended 2024 below where it stood in 2000.',
      'Over the exact same quarter century, Canada’s price-to-income ratio rose more than eighty percent, and Australia’s climbed nearly sixty-five percent. Examining supply completions per thousand residents explains why cheap credit behaves like water: it flows into new concrete where permitted, and into inflated land bids where blocked.'
    ],
    methodology: {
      summary:
        'We rebase OECD Analytical House Price-to-Income indices to 2000 = 100 for five advanced economies (Canada, Australia, United Kingdom, United States, Japan) and pair them with annual residential dwelling permits per 1,000 inhabitants.',
      datasetDescription:
        'OECD House Price Indicators quarterly series aggregated to annual averages (2000–2024), supplemented by Statistics Bureau of Japan and national housing start registries.',
      statisticalMethods: [
        'Base-year rebasing (2000 = 100) to compare cumulative affordability drift',
        'Cross-sectional supply elasticity correlation (permits per capita vs. 20-year price-to-income slope)',
        'Interest-rate regime stratification (pre-2008, 2009–2021 ZLB, 2022–2024 tightening)'
      ],
      variables: [
        {
          name: 'Price-to-Income Index',
          symbol: 'P / Y_disp',
          definition: 'Nominal house price index divided by nominal household disposable income per capita, rebased 2000 = 100.',
          source: 'OECD Housing Database'
        },
        {
          name: 'Dwellings Completed / 1k Pop',
          symbol: 'S_cap',
          definition: 'Annual newly completed residential units per 1,000 national residents.',
          source: 'National Statistical Agencies'
        }
      ]
    },
    chart: {
      id: 'chart-housing',
      figureNumber: 'Figure 3.1',
      title: 'House Price-to-Income Ratios Across Monetary Regimes (2000 = 100)',
      subtitle: 'Compare cumulative affordability drift across supply-constrained vs. supply-elastic housing regimes.',
      sourceNote: 'Source: OECD Analytical House Price Indicators, rebased to 2000 = 100 (2000–2024).',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: 'idx',
      yDomain: [75, 205],
      controls: {
        label: 'Country Group',
        options: [
          { id: 'divergence', label: 'Supply-Constrained vs. Japan' },
          { id: 'anglo', label: 'US, UK & Australia Comparison' }
        ]
      },
      datasetsByControl: {
        divergence: {
          callout: 'Canada’s price-to-income index surged to 198 in 2022 before cooling to 184; Japan’s stayed tightly bounded between 82 and 93 across two decades of ultra-low rates.',
          series: [
            { key: 'canada', label: 'Canada', color: '#A62626' },
            { key: 'uk', label: 'United Kingdom', color: '#141312' },
            { key: 'japan', label: 'Japan', color: '#716C65', dashed: true }
          ],
          points: [
            { x: '2000', values: { canada: 100, uk: 100, japan: 100 } },
            { x: '2004', values: { canada: 118, uk: 139, japan: 89 } },
            { x: '2008', values: { canada: 141, uk: 145, japan: 87 } },
            { x: '2012', values: { canada: 152, uk: 129, japan: 84 } },
            { x: '2016', values: { canada: 171, uk: 144, japan: 86 } },
            { x: '2019', values: { canada: 169, uk: 147, japan: 88 } },
            { x: '2022', values: { canada: 198, uk: 158, japan: 92 }, annotation: 'Rate hike peak' },
            { x: '2024', values: { canada: 184, uk: 149, japan: 91 } }
          ]
        },
        anglo: {
          callout: 'The U.S. experienced a sharp 2006–2012 deleveraging reset before surging post-2020 as Sunbelt supply lagged household formation.',
          series: [
            { key: 'australia', label: 'Australia', color: '#A62626' },
            { key: 'uk', label: 'United Kingdom', color: '#141312' },
            { key: 'us', label: 'United States', color: '#716C65', dashed: true }
          ],
          points: [
            { x: '2000', values: { australia: 100, uk: 100, us: 100 } },
            { x: '2004', values: { australia: 136, uk: 139, us: 119 } },
            { x: '2008', values: { australia: 144, uk: 145, us: 114 } },
            { x: '2012', values: { australia: 135, uk: 129, us: 96 }, annotation: 'U.S. trough' },
            { x: '2016', values: { australia: 156, uk: 144, us: 109 } },
            { x: '2019', values: { australia: 148, uk: 147, us: 115 } },
            { x: '2022', values: { australia: 168, uk: 158, us: 136 } },
            { x: '2024', values: { australia: 164, uk: 149, us: 134 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Credit Sets the Temperature; Land-Use Rules Decide What Boils',
      paragraphs: [
        'Tokyo alone permitted roughly 135,000 new housing units annually over the past decade — more than all of England combined despite serving a smaller population. Under Japan’s twelve national zoning tiers, residential construction is largely by-right, stripping local incumbency groups of discretionary veto power.',
        'In contrast, cities across Canada, Australia, and Britain combined rapid metropolitan job concentration and strong demographic growth with strict single-family zoning envelopes. When borrowing costs fell after 2009, fixed supply meant every additional dollar of mortgage capacity translated directly into higher price-to-income multiples.',
        'Importantly, when central banks raised rates sharply in 2022–2024, price-to-income ratios retraced only 6% to 8% across constrained markets because higher financing costs simultaneously froze new construction starts — deepening the physical shortage.'
      ],
      pullQuote: 'Cheap credit did not create the global housing divergence on its own; it acted as a stress test that revealed which cities still allowed themselves to grow.',
      keyNumbers: [
        { metric: 'Japan Completions / 1k Pop', value: '6.8 / yr', note: 'Sustained despite flat national population due to metro rebuilding' },
        { metric: 'UK Completions / 1k Pop', value: '3.2 / yr', note: 'Chronically below post-war historical average of 5.5' },
        { metric: 'Canada 24-Yr Drift', value: '+84%', note: 'Steepest sustained price-to-income climb in the G7' }
      ]
    },
    limitations: [
      'National price-to-income indices mask dramatic intra-country heterogeneity (e.g., Vancouver vs. Edmonton, London vs. Newcastle, San Francisco vs. Houston).',
      'Japanese residential structures depreciate rapidly in resale markets compared with Western homes, creating structural differences in land-to-structure valuation ratios.'
    ],
    citations: [
      {
        id: 1,
        author: 'OECD',
        year: '2024',
        title: 'Analytical House Price Indicators Database',
        publication: 'Organisation for Economic Co-operation and Development'
      },
      {
        id: 2,
        author: 'Saiz, A.',
        year: '2010',
        title: 'The Geographic Determinants of Housing Supply',
        publication: 'Quarterly Journal of Economics, 125(3), 1253–1296'
      }
    ],
    marginNotes: [
      {
        id: 'mn-h-1',
        anchor: 'National Zoning',
        title: 'Japan’s 1968 & 2002 Revisions',
        body: 'Japan’s Urban Planning Act vests zoning definitions at the national ministry level, preventing municipal bans on mid-rise mixed-use dwellings.'
      }
    ],
    csvFilename: 'undercurrent_oecd_housing_price_income_2000_2024.csv',
    csvHeaders: ['Year', 'Canada_Idx', 'Australia_Idx', 'UK_Idx', 'US_Idx', 'Japan_Idx'],
    csvRows: [
      [2000, 100, 100, 100, 100, 100],
      [2004, 118, 136, 139, 119, 89],
      [2008, 141, 144, 145, 114, 87],
      [2012, 152, 135, 129, 96, 84],
      [2016, 171, 156, 144, 109, 86],
      [2019, 169, 148, 147, 115, 88],
      [2022, 198, 168, 158, 136, 92],
      [2024, 184, 164, 149, 134, 91]
    ]
  },
  {
    id: 'inv-04',
    slug: 'global-trade-elasticity-slowdown',
    issueNumber: 'Investigation 011',
    category: 'International Economics',
    title: 'The Slowing Elasticity of Trade: Why Goods Stopped Crossing Borders Twice',
    subtitle: 'Long before tariff headlines returned, the ratio of global merchandise trade growth to world GDP quietly dropped from 2.1 to near 1.0.',
    dek: 'Globalization did not suddenly reverse in 2020 — its supply-chain fragmentation phase matured a full decade earlier as China industrialized domestically.',
    authors: ['Henrik Lindholm'],
    publishedDate: 'August 2026',
    readTime: '8 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Derived from World Bank World Development Indicators (Merchandise Trade % of GDP) and WTO / IMF World Economic Outlook volume elasticity estimates (1985–2024).',
    featured: true,
    image: '/src/assets/images/editorial_maritime_port_grid_1797595651033.jpg',
    imageCaption: 'Fig. 0 — Containerized trade volume matured not through collapse, but through domestic value-chain shortening.',
    imageCropTight: true,
    keyStat: {
      value: '2.08 → 0.96',
      label: 'Trade-to-GDP Elasticity',
      context: 'Drop in the ratio of world goods trade volume growth to real global GDP growth between 1990–2007 and 2012–2024.',
    },
    researchQuestion:
      'Is the post-2011 plateau in global merchandise trade-to-GDP ratios primarily driven by geopolitical protectionism, or by the structural maturation of global value chains?',
    hypothesis:
      'More than half of the decline in trade elasticity occurred between 2011 and 2017 — prior to major U.S.–China tariff escalations — reflecting domestic intermediate-goods substitution in Asia and a global consumption shift toward non-tradable services.',
    introduction: [
      'Between 1990 and 2007, global merchandise trade grew more than twice as fast as world output. Economists called this hyper-globalization: a single laptop or automobile component routinely crossed national borders four or five times during assembly, inflating gross trade flows far faster than final consumption.',
      'Since the 2008 financial crisis, that multiplier vanished. World merchandise trade as a share of global GDP peaked at 51.1% in 2008, drifted between 43% and 49% for sixteen years, and never regained its steep pre-crisis trajectory — even during record container port congestion in 2021.',
      'Rather than "deglobalization," the data reveals a quieter structural transition: emerging manufacturing hubs began producing their own intermediate inputs domestically, while digital services expanded in categories that never enter a shipping container.'
    ],
    methodology: {
      summary:
        'We calculate rolling 7-year elasticities of world merchandise trade volume growth relative to real world GDP growth alongside merchandise trade and commercial services shares of world GDP (1985–2024).',
      datasetDescription:
        'World Bank WDI Trade (% of GDP), WTO Merchandise & Commercial Services Volume Indices, and IMF WEO real GDP growth series.',
      statisticalMethods: [
        'Rolling 7-year log-growth elasticity (Δln Trade / Δln GDP)',
        'Sectoral decomposition: merchandise goods vs. digitally deliverable commercial services'
      ],
      variables: [
        {
          name: 'Merchandise Trade Share',
          symbol: 'M_gdp',
          definition: 'Sum of global merchandise exports and imports divided by world nominal GDP (%).',
          source: 'World Bank WDI'
        },
        {
          name: 'Commercial Services Trade Share',
          symbol: 'S_gdp',
          definition: 'Cross-border trade in services (software, finance, IP, travel) as a percentage of world GDP.',
          source: 'WTO / World Bank'
        }
      ]
    },
    chart: {
      id: 'chart-trade',
      figureNumber: 'Figure 4.1',
      title: 'Global Trade Shares: Stalling Goods vs. Rising Services (% of World GDP)',
      subtitle: 'Merchandise trade plateaued after 2008 while cross-border services quietly reached historic highs.',
      sourceNote: 'Source: World Bank World Development Indicators and WTO Statistics (1985–2024).',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: '%',
      yDomain: [5, 56],
      controls: {
        label: 'View',
        options: [
          { id: 'shares', label: 'Goods vs. Services (% World GDP)' },
          { id: 'elasticity', label: 'Rolling Trade-to-GDP Elasticity' }
        ]
      },
      datasetsByControl: {
        shares: {
          callout: 'While physical goods trade plateaued below its 2008 high (51.1%), cross-border commercial services rose steadily from 8.4% in 1990 to 14.9% in 2024.',
          series: [
            { key: 'goods', label: 'Merchandise Trade (% GDP)', color: '#141312' },
            { key: 'services', label: 'Services Trade (% GDP)', color: '#A62626' }
          ],
          points: [
            { x: '1985', values: { goods: 31.2, services: 7.4 } },
            { x: '1990', values: { goods: 32.8, services: 8.4 } },
            { x: '1995', values: { goods: 35.9, services: 9.2 } },
            { x: '2000', values: { goods: 40.8, services: 10.1 } },
            { x: '2005', values: { goods: 46.2, services: 11.4 } },
            { x: '2008', values: { goods: 51.1, services: 12.6 }, annotation: 'Goods peak' },
            { x: '2012', values: { goods: 49.4, services: 12.4 } },
            { x: '2016', values: { goods: 43.2, services: 13.1 } },
            { x: '2019', values: { goods: 44.1, services: 13.9 } },
            { x: '2022', values: { goods: 49.6, services: 14.2 } },
            { x: '2024', values: { goods: 46.8, services: 14.9 } }
          ]
        },
        elasticity: {
          callout: 'Trade elasticity fell from 2.24 in the late 1990s to 0.96 over the past decade — meaning trade now tracks rather than multiplies GDP.',
          series: [
            { key: 'elasticity', label: 'Trade Volume / GDP Growth Ratio', color: '#A62626' }
          ],
          points: [
            { x: '1990', values: { elasticity: 1.55 } },
            { x: '1995', values: { elasticity: 2.12 } },
            { x: '2000', values: { elasticity: 2.24 }, annotation: 'Supply-chain boom' },
            { x: '2005', values: { elasticity: 1.98 } },
            { x: '2010', values: { elasticity: 1.32 } },
            { x: '2015', values: { elasticity: 0.94 } },
            { x: '2020', values: { elasticity: 0.89 } },
            { x: '2024', values: { elasticity: 0.96 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Globalization Shifted from Physical Assembly Chains to Intangible Flows',
      paragraphs: [
        'Measured in shipping containers, world trade appears to have entered a permanent plateau ("slowbalization"). Measured across digitally delivered services — software licensing, engineering consulting, financial clearing, and intellectual property — cross-border integration never stopped growing, reaching nearly 15% of world output by 2024.',
        'At the same time, direct bilateral trade reductions between the U.S. and China partially re-routed through third-party connector economies (Vietnam, Mexico, Poland, and India), preserving supply-chain interdependence while adding intermediary legs.'
      ],
      pullQuote: 'Counting only shipping containers misses where twenty-first-century globalization actually migrated: into fibre-optic cables and domestic value chains.',
      keyNumbers: [
        { metric: '2008 Goods Peak', value: '51.1%', note: 'Merchandise exports + imports as % of world GDP' },
        { metric: '2024 Services Share', value: '14.9%', note: 'Highest recorded share of cross-border services in global output' },
        { metric: 'Post-2012 Elasticity', value: '0.96×', note: 'Down by more than half from 1995–2005 peak' }
      ]
    },
    limitations: [
      'Gross trade statistics double-count intermediate components crossing borders multiple times; Value-Added Trade (TiVA) series show a smoother trajectory.',
      'Transfer pricing by multinational corporations can inflate cross-border IP and services trade figures in low-tax jurisdictions.'
    ],
    citations: [
      {
        id: 1,
        author: 'Constantinescu, C., Mattoo, A. & Ruta, M.',
        year: '2020',
        title: 'The Global Trade Slowdown: Cyclical or Structural?',
        publication: 'World Bank Economic Review, 34(1), 121–142'
      },
      {
        id: 2,
        author: 'World Trade Organization',
        year: '2024',
        title: 'World Trade Statistical Review',
        publication: 'WTO Publications, Geneva'
      }
    ],
    marginNotes: [
      {
        id: 'mn-tr-1',
        anchor: 'Connector Economies',
        title: 'Supply-Chain Lengthening',
        body: 'IMF bilateral trade matrices show Mexico and Vietnam increased intermediate manufacturing imports from China in near lockstep with their final-goods exports to the U.S.'
      }
    ],
    csvFilename: 'undercurrent_global_trade_elasticity_1985_2024.csv',
    csvHeaders: ['Year', 'Merchandise_Trade_Pct_GDP', 'Services_Trade_Pct_GDP'],
    csvRows: [
      [1985, 31.2, 7.4],
      [1990, 32.8, 8.4],
      [1995, 35.9, 9.2],
      [2000, 40.8, 10.1],
      [2005, 46.2, 11.4],
      [2008, 51.1, 12.6],
      [2012, 49.4, 12.4],
      [2016, 43.2, 13.1],
      [2019, 44.1, 13.9],
      [2022, 49.6, 14.2],
      [2024, 46.8, 14.9]
    ]
  },
  {
    id: 'inv-05',
    slug: 'corporate-buybacks-vs-capex-allocation',
    issueNumber: 'Investigation 010',
    category: 'Corporate Behaviour',
    title: 'Buybacks Over Bricks: How Non-Financial Firms Rewrote Capital Allocation',
    subtitle: 'Tracing forty years of S&P 500 cash-flow deployment reveals that share repurchases did not replace R&D — they replaced physical capital expenditure.',
    dek: 'Critics accuse buybacks of starving innovation; defenders claim cash simply returns to more productive uses. Disaggregating R&D from tangible capex settles half the debate.',
    authors: ['Elena Lindqvist', 'Tomasz Kowalski'],
    publishedDate: 'July 2026',
    readTime: '9 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Constructed from S&P Dow Jones Indices Buyback & Dividend reports and Federal Reserve Financial Accounts (Z.1) non-financial corporate sector aggregates (1985–2024).',
    image: '/src/assets/images/editorial_industrial_capital_1797645848001.jpg',
    imageCaption: 'Fig. 0 — Industrial capital intensity versus intangible scale: physical plants absorbed nearly sixty percent of corporate cash flow in 1985.',
    keyStat: {
      value: '58% vs. 31%',
      label: 'Shareholder Payouts vs. Capex',
      context: 'Share of S&P 500 operating cash flow directed to buybacks + dividends versus tangible capital expenditure in 2024.',
    },
    researchQuestion:
      'Has the rise of corporate share repurchases since the 1982 SEC Rule 10b-18 safe harbour crowded out productive investment, or shifted investment from physical assets to intangible R&D?',
    hypothesis:
      'Total shareholder payouts (buybacks plus dividends) rose significantly as a share of operating cash flow, coinciding with a steep drop in tangible capex intensity while intangible R&D share expanded among technology and pharmaceutical firms.',
    introduction: [
      'Prior to 1982, open-market share repurchases were rare and legally precarious in the United States. After SEC Rule 10b-18 established a clear safe harbour, buybacks evolved from an occasional balance-sheet tool into the single largest destination for large-cap corporate cash.',
      'Public debate frequently frames buybacks as an all-or-nothing moral choice between "financial engineering" and "reinvestment." Yet accounting statements draw a subtle boundary that obscures the real shift: physical factories and machinery are capitalized as Capex, whereas software engineering and pharmaceutical research are expensed as R&D.',
      'When we place tangible Capex, R&D expenditure, and total shareholder distributions (dividends plus buybacks) on a common denominator of pre-R&D operating cash flow, a far clearer structural transformation emerges.'
    ],
    methodology: {
      summary:
        'We normalize annual S&P 500 non-financial capital expenditure, R&D spending, dividends, and gross share repurchases as percentages of adjusted operating cash flow (operating cash flow + R&D expense) from 1985 to 2024.',
      datasetDescription:
        'Aggregate S&P 500 corporate cash-flow allocation benchmarks derived from S&P Dow Jones quarterly buyback datasets and Compustat non-financial firm totals.',
      statisticalMethods: [
        'Cash-flow share normalization (adding back expensed R&D to avoid downward denominator bias)',
        'Sectoral stratification: asset-heavy industrials/energy vs. asset-light software/healthcare'
      ],
      variables: [
        {
          name: 'Shareholder Payout Share',
          symbol: '(Div + Buy) / CF',
          definition: 'Combined cash dividends and gross share repurchases as % of adjusted operating cash flow.',
          source: 'S&P Dow Jones Indices'
        },
        {
          name: 'Tangible Capex Share',
          symbol: 'Capex / CF',
          definition: 'Additions to property, plant, and equipment as % of adjusted operating cash flow.',
          source: 'Compustat / Fed Z.1'
        },
        {
          name: 'R&D Intensity Share',
          symbol: 'R&D / CF',
          definition: 'Reported research & development expense as % of adjusted operating cash flow.',
          source: 'Compustat Non-Financials'
        }
      ]
    },
    chart: {
      id: 'chart-buybacks',
      figureNumber: 'Figure 5.1',
      title: 'Where Non-Financial Corporate Cash Goes (% of Adjusted Cash Flow)',
      subtitle: 'Tangible capital expenditure fell by nearly half while shareholder payouts and R&D rose in tandem.',
      sourceNote: 'Source: S&P Dow Jones Buyback reports and Compustat non-financial aggregate benchmarks (1985–2024).',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: '%',
      yDomain: [5, 70],
      controls: {
        label: 'Cash Flow Series',
        options: [
          { id: 'all', label: 'Payouts, Capex & R&D (%)' }
        ]
      },
      datasetsByControl: {
        all: {
          callout: 'Shareholder payouts overtook tangible Capex permanently around 2006, even as R&D expanded from 11.4% to 21.8% of adjusted cash flow.',
          series: [
            { key: 'payouts', label: 'Buybacks + Dividends (%)', color: '#A62626' },
            { key: 'capex', label: 'Tangible Capex (%)', color: '#141312' },
            { key: 'rnd', label: 'R&D Expenditure (%)', color: '#716C65', dashed: true }
          ],
          points: [
            { x: '1985', values: { payouts: 26.4, capex: 58.2, rnd: 11.4 } },
            { x: '1990', values: { payouts: 31.0, capex: 53.5, rnd: 12.8 } },
            { x: '1995', values: { payouts: 34.8, capex: 49.1, rnd: 13.6 } },
            { x: '2000', values: { payouts: 41.2, capex: 45.8, rnd: 15.1 } },
            { x: '2006', values: { payouts: 52.4, capex: 39.6, rnd: 16.0 }, annotation: 'Crossover' },
            { x: '2010', values: { payouts: 46.8, capex: 35.4, rnd: 17.2 } },
            { x: '2015', values: { payouts: 59.5, capex: 36.1, rnd: 18.8 } },
            { x: '2019', values: { payouts: 61.2, capex: 33.4, rnd: 20.1 } },
            { x: '2022', values: { payouts: 56.8, capex: 30.8, rnd: 21.4 } },
            { x: '2024', values: { payouts: 58.1, capex: 31.2, rnd: 21.8 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Intangible Economies Need Less Steel — Yet Buyback Timing Remains Pro-Cyclical',
      paragraphs: [
        'Much of the decline in Capex share reflects industrial composition: a modern software or biotech firm requires a fraction of the physical plant per dollar of revenue compared with a 1985 steelmaker or utility. R&D share nearly doubled over the same span.',
        'Where corporate buybacks fail their own economic justification is timing. Across the 2000–2024 record, aggregate repurchases peaked near market highs (2007, 2019, 2021) and collapsed during recessions (2009, Q2 2020) — systematically buying high and halting low.'
      ],
      pullQuote: 'Corporations did not abandon innovation for buybacks; they traded physical asset intensity for intangible scale — and then timed their share repurchases worse than retail investors.',
      keyNumbers: [
        { metric: 'Capex Share Drop', value: '-27.0 pp', note: 'Decline from 58.2% (1985) to 31.2% (2024)' },
        { metric: 'R&D Share Gain', value: '+10.4 pp', note: 'Steady expansion from 11.4% to 21.8%' },
        { metric: '2009 Buyback Contraction', value: '-62%', note: 'Repurchases vanished exactly when equity valuations bottomed' }
      ]
    },
    limitations: [
      'Gross buybacks overstate net equity retirement because a substantial fraction offsets employee stock-based compensation dilution.',
      'Recent AI data-center spending among mega-cap hyperscalers has begun nudging aggregate tangible Capex upward in 2024–2025.'
    ],
    citations: [
      {
        id: 1,
        author: 'Gutierrez, G. & Philippon, T.',
        year: '2017',
        title: 'Investmentless Growth: An Empirical Investigation',
        publication: 'Brookings Papers on Economic Activity, Fall 2017'
      },
      {
        id: 2,
        author: 'Fried, J. M. & Wang, C. C. Y.',
        year: '2019',
        title: 'Short-Termism and Capital Flows',
        publication: 'Review of Corporate Finance Studies, 8(1), 207–233'
      }
    ],
    marginNotes: [
      {
        id: 'mn-cb-1',
        anchor: 'Net vs. Gross',
        title: 'Stock-Based Compensation',
        body: 'In the technology sector, roughly 35–45% of gross share repurchases merely neutralize new equity grants issued to employees.'
      }
    ],
    csvFilename: 'undercurrent_corporate_capital_allocation_1985_2024.csv',
    csvHeaders: ['Year', 'Payouts_Pct_CF', 'Capex_Pct_CF', 'RnD_Pct_CF'],
    csvRows: [
      [1985, 26.4, 58.2, 11.4],
      [1990, 31.0, 53.5, 12.8],
      [1995, 34.8, 49.1, 13.6],
      [2000, 41.2, 45.8, 15.1],
      [2006, 52.4, 39.6, 16.0],
      [2010, 46.8, 35.4, 17.2],
      [2015, 59.5, 36.1, 18.8],
      [2019, 61.2, 33.4, 20.1],
      [2022, 56.8, 30.8, 21.4],
      [2024, 58.1, 31.2, 21.8]
    ]
  },
  {
    id: 'inv-06',
    slug: 'default-architecture-retirement-savings',
    issueNumber: 'Investigation 009',
    category: 'Behavioural Economics',
    title: 'The Architecture of Inertia: Why Defaults Outperform Financial Incentives by 3-to-1',
    subtitle: 'Modelling opt-in versus automatic enrolment across income quartiles reveals both the power of choice architecture and the hidden trap of low default anchors.',
    dek: 'Switching a single checkbox lifts participation from 48% to 89% — yet workers enrolled at a 3% default rarely climb to the 6% employer-match threshold on their own.',
    authors: ['Amara Mensah'],
    publishedDate: 'June 2026',
    readTime: '8 min read',
    provenance: 'Illustrative Simulation',
    provenanceDetail:
      'Pedagogical simulation dataset calibrated to published empirical parameters from Madrian & Shea (2001) and Choi, Laibson, Madrian & Metrick (2004) workplace retirement studies.',
    image: '/src/assets/images/editorial_commuter_dusk_1797646496553.jpg',
    imageCaption: 'Fig. 0 — Collective inertia in motion: everyday defaults steer millions of quiet financial decisions before conscious deliberation begins.',
    keyStat: {
      value: '+41 pp',
      label: 'Participation Lift Under Auto-Enrol',
      context: 'Simulated Year-1 participation jump (48% → 89%) modeled on canonical employer plan transitions.',
    },
    researchQuestion:
      'How do opt-in versus automatic-enrolment plan architectures shape participation rates and contribution-rate anchoring across worker income quartiles?',
    hypothesis:
      'Automatic enrolment eliminates participation inertia disproportionately for lower-income and younger cohorts, but induces sticky anchoring at the default contribution rate unless paired with automatic escalation.',
    introduction: [
      'Standard economic models assume that if an employer offers an immediate 100% matching contribution on retirement savings — effectively free money with an instant riskless return — rational employees will enrol promptly. Administrative payroll records consistently contradict that prediction.',
      'In classic field studies of large U.S. firms switching from opt-in to automatic enrolment, participation among new hires surged by more than forty percentage points overnight. Yet a subtler secondary effect appeared inside the same records: employees who previously would have chosen a 6% savings rate instead stayed parked at the firm’s 3% default.',
      'To illustrate how these two opposing forces interact across income levels, we constructed a transparent cohort simulation calibrated to published behavioural-economics parameters.'
    ],
    methodology: {
      summary:
        'Using an illustrative 10,000-worker simulated panel split across four income quartiles, we compare participation and mean contribution rates under Opt-In, Auto-Enrol (3% default), and Auto-Enrol + Auto-Escalation (3% → 8% over 5 years).',
      datasetDescription:
        'Clearly labeled illustrative simulation calibrated to Madrian & Shea (2001, QJE) and Vanguard How America Saves institutional benchmarks.',
      statisticalMethods: [
        'Cohort-stratified participation & contribution rate modelling',
        'Default-anchor clustering analysis at 0%, 3%, and 6% thresholds'
      ],
      variables: [
        {
          name: 'Participation Rate',
          symbol: 'P_enrol',
          definition: 'Share of eligible employees with a positive payroll deferral at 12 months tenure (%).',
          source: 'Illustrative Simulation (Calibrated)'
        },
        {
          name: 'Effective Contribution Rate',
          symbol: 'C_eff',
          definition: 'Average employee savings rate including zero-rate non-participants (% of gross pay).',
          source: 'Illustrative Simulation (Calibrated)'
        }
      ]
    },
    chart: {
      id: 'chart-defaults',
      figureNumber: 'Figure 6.1',
      title: 'Simulated Plan Participation by Income Quartile and Enrolment Architecture',
      subtitle: 'Illustrative model showing how defaults narrow the participation gap across wage tiers.',
      sourceNote: 'Note: Illustrative Simulation calibrated to Madrian & Shea (2001) and Choi et al. (2004) empirical parameters.',
      provenance: 'Illustrative Simulation',
      chartType: 'bar',
      yUnit: '%',
      yDomain: [0, 100],
      controls: {
        label: 'Outcome Metric',
        options: [
          { id: 'participation', label: 'Participation Rate (%)' },
          { id: 'contrib', label: 'Avg Contribution Rate (% Pay)' }
        ]
      },
      datasetsByControl: {
        participation: {
          callout: 'Under Opt-In, bottom-quartile participation sits at just 28%; Automatic Enrolment lifts it to 84%, cutting the Q1–Q4 participation gap from 48 points to 11 points.',
          series: [
            { key: 'optIn', label: 'Voluntary Opt-In (%)', color: '#716C65' },
            { key: 'autoEnrol', label: 'Automatic Enrolment (%)', color: '#141312' }
          ],
          points: [
            { x: 'Q1 (Lowest)', values: { optIn: 28, autoEnrol: 84 } },
            { x: 'Q2', values: { optIn: 44, autoEnrol: 88 } },
            { x: 'Q3', values: { optIn: 59, autoEnrol: 92 } },
            { x: 'Q4 (Highest)', values: { optIn: 76, autoEnrol: 95 } }
          ]
        },
        contrib: {
          callout: 'In Q4, a low 3% default slightly depresses average contributions relative to Opt-In unless paired with automatic annual escalation.',
          series: [
            { key: 'optIn', label: 'Opt-In Avg Rate (%)', color: '#716C65' },
            { key: 'autoFlat', label: 'Auto-Enrol 3% Flat (%)', color: '#141312' },
            { key: 'autoEsc', label: 'Auto-Enrol + Escalation (%)', color: '#A62626' }
          ],
          points: [
            { x: 'Q1 (Lowest)', values: { optIn: 1.4, autoFlat: 2.9, autoEsc: 4.8 } },
            { x: 'Q2', values: { optIn: 2.6, autoFlat: 3.4, autoEsc: 5.7 } },
            { x: 'Q3', values: { optIn: 4.1, autoFlat: 4.3, autoEsc: 6.9 } },
            { x: 'Q4 (Highest)', values: { optIn: 6.4, autoFlat: 5.9, autoEsc: 8.2 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Defaults Are Not Neutral — They Act as Implicit Financial Advice',
      paragraphs: [
        'Inertia is asymmetric. When enrolment requires filling out a form, cognitive friction and procrastination keep nearly three-quarters of lowest-quartile earners out of employer-matched plans. Reversing the default removes that friction without restricting choice.',
        'However, our simulation highlights why plan designers must treat the default rate with caution: workers interpret a 3% default as an employer endorsement of "enough." Pairing automatic enrolment with modest automatic annual escalation resolves the anchoring penalty.'
      ],
      pullQuote: 'There is no such thing as a neutral form. Even an empty checkbox is a policy decision with a forty-percentage-point consequence.',
      keyNumbers: [
        { metric: 'Q1 Participation Lift', value: '+56 pp', note: 'Largest gains accrue to lowest-income workers' },
        { metric: 'Default Anchoring', value: '61%', note: 'Simulated auto-enrolled workers still at initial default rate after 24 months' },
        { metric: 'Escalation Gain (Yr 5)', value: '+2.3 pp', note: 'Additional savings rate unlocked via automatic 1%/yr step-ups' }
      ]
    },
    limitations: [
      'This exhibit uses a calibrated pedagogical simulation rather than live payroll records; real-world opt-out rates vary by household liquidity constraints and job turnover.',
      'Higher automated retirement deferrals can occasionally be offset by increased consumer debt if low-income households lack emergency liquid buffers.'
    ],
    citations: [
      {
        id: 1,
        author: 'Madrian, B. C. & Shea, D. F.',
        year: '2001',
        title: 'The Power of Suggestion: Inertia in 401(k) Participation and Savings Behavior',
        publication: 'Quarterly Journal of Economics, 116(4), 1149–1187'
      },
      {
        id: 2,
        author: 'Choi, J. J., Laibson, D., Madrian, B. C. & Metrick, A.',
        year: '2004',
        title: 'For Better or For Worse: Default Effects and 401(k) Savings Behavior',
        publication: 'Perspectives on the Economics of Aging, University of Chicago Press'
      }
    ],
    marginNotes: [
      {
        id: 'mn-be-1',
        anchor: 'Calibration Notice',
        title: 'Illustrative Simulation',
        body: 'All figures in Investigation 009 are transparently labeled synthetic simulation outputs grounded in the parameter ranges of Madrian & Shea (2001).'
      }
    ],
    csvFilename: 'undercurrent_sim_default_enrolment.csv',
    csvHeaders: ['Income_Quartile', 'OptIn_Participation_Pct', 'AutoEnrol_Participation_Pct', 'OptIn_Contrib_Pct', 'AutoFlat_Contrib_Pct', 'AutoEsc_Contrib_Pct'],
    csvRows: [
      ['Q1 (Lowest)', 28, 84, 1.4, 2.9, 4.8],
      ['Q2', 44, 88, 2.6, 3.4, 5.7],
      ['Q3', 59, 92, 4.1, 4.3, 6.9],
      ['Q4 (Highest)', 76, 95, 6.4, 5.9, 8.2]
    ]
  },
  {
    id: 'inv-07',
    slug: 'left-digit-anchoring-shrinkflation-blindness',
    issueNumber: 'Investigation 008',
    category: 'Consumer Psychology',
    title: 'The Nine-Cent Cliff: Left-Digit Bias and Asymmetric Attention to Shrinkflation',
    subtitle: 'Why a 10% reduction in package weight triggers less than a third of the unit-volume drop produced by an equivalent 10% nominal shelf-price increase.',
    dek: 'Shoppers scan the leftmost digit of a price tag in milliseconds, while unit-weight labels sit in fine print — creating a measurable asymmetry in retail elasticity.',
    authors: ['Claire Beaumont'],
    publishedDate: 'May 2026',
    readTime: '7 min read',
    provenance: 'Illustrative Simulation',
    provenanceDetail:
      'Clearly labeled experimental simulation dataset reflecting documented left-digit pricing and package-downsizing elasticities in consumer packaged goods literature (Strulov-Shlain 2023; Gourville & Koehler 2004).',
    image: '/src/assets/images/editorial_editor_chronograph_1797646497590.jpg',
    imageCaption: 'Fig. 0 — Reading beneath the headline price: red-pen scrutiny reveals unit-weight shifts hidden below the leftmost digit.',
    keyStat: {
      value: '3.2×',
      label: 'Elasticity Asymmetry',
      context: 'Simulated unit-demand drop from a +10% sticker-price hike crossing an integer boundary versus a -10% package downsizing.',
    },
    researchQuestion:
      'How differently does consumer purchase volume respond when an identical 10% rise in per-unit cost is delivered through a nominal price increase versus a reduction in package net weight?',
    hypothesis:
      'Crossing a whole-number left-digit price boundary ($3.99 → $4.39) induces a discontinuous drop in unit demand, whereas keeping the shelf price anchored at $3.99 while trimming package volume by 10% produces muted short-term demand attrition.',
    introduction: [
      'Walk down any supermarket aisle and one numerical pattern dominates: prices cluster relentlessly at .99 and .95 endings. Classical price theory treats the one-cent step from $3.99 to $4.00 as economically negligible. Consumer scanner data proves otherwise.',
      'Because human working memory encodes multi-digit numbers left-to-right and truncates attention under time pressure, shoppers evaluate $3.99 psychologically closer to $3.00 than to $4.00. Crossing the integer threshold triggers an abrupt demand cliff.',
      'During inflationary waves, manufacturers exploit the mirror image of this heuristic. Rather than crossing the $4.00 boundary, firms hold the sticker at $3.99 and reduce box weight from 500 grams to 450 grams — delivering an identical 11.1% unit-price increase while staying below the shopper’s salience threshold.'
    ],
    methodology: {
      summary:
        'We simulate 12 weeks of weekly unit sales across three matched retail test arms (Control, +10% Nominal Price Crossing Integer, -10% Package Weight at Constant $3.99) calibrated to scanner-panel elasticity estimates.',
      datasetDescription:
        'Illustrative experimental simulation of 36 store-week observations per arm grounded in published CPG left-digit bias and downsizing literature.',
      statisticalMethods: [
        'Difference-in-differences volume index (Pre-change baseline = 100)',
        'Implied price-per-gram elasticity ratio comparison across disclosure conditions'
      ],
      variables: [
        {
          name: 'Unit Volume Index',
          symbol: 'Q_idx',
          definition: 'Weekly units sold indexed to the 4-week pre-intervention mean (Baseline = 100).',
          source: 'Illustrative Simulation'
        },
        {
          name: 'Salience Shock',
          symbol: 'ΔP_eff',
          definition: 'Equivalent +11.1% increase in price per 100g delivered via sticker price vs. net weight.',
          source: 'Experimental Design'
        }
      ]
    },
    chart: {
      id: 'chart-shrinkflation',
      figureNumber: 'Figure 7.1',
      title: 'Simulated Unit Sales Response to an Equivalent +11.1% Cost-per-Gram Increase',
      subtitle: 'Illustrative retail experiment comparing integer-crossing price hikes against hidden package downsizing.',
      sourceNote: 'Note: Illustrative Simulation modeled on published CPG scanner-data elasticities (Strulov-Shlain 2023).',
      provenance: 'Illustrative Simulation',
      chartType: 'line',
      yUnit: 'idx',
      yDomain: [75, 106],
      controls: {
        label: 'Retail Condition',
        options: [
          { id: 'standard', label: 'Standard Shelf Labels' },
          { id: 'disclosed', label: 'With Mandatory Unit-Price Notice' }
        ]
      },
      datasetsByControl: {
        standard: {
          callout: 'Under standard shelf tags, crossing $3.99 → $4.43 slashes volume by 14.8%, while shrinking the box from 500g to 450g trims volume by only 4.6%.',
          series: [
            { key: 'control', label: 'Unchanged Control (100)', color: '#716C65', dashed: true },
            { key: 'shrink', label: 'Shrinkflation (-10% Weight, $3.99)', color: '#141312' },
            { key: 'priceHike', label: 'Nominal Price Hike ($3.99 → $4.43)', color: '#A62626' }
          ],
          points: [
            { x: 'Wk 1', values: { control: 100.0, shrink: 100.0, priceHike: 100.0 } },
            { x: 'Wk 2', values: { control: 100.4, shrink: 99.8, priceHike: 100.2 } },
            { x: 'Wk 3', values: { control: 99.6, shrink: 100.2, priceHike: 99.7 } },
            { x: 'Wk 4', values: { control: 100.1, shrink: 96.4, priceHike: 84.2 }, annotation: 'Change begins' },
            { x: 'Wk 6', values: { control: 99.8, shrink: 95.8, priceHike: 85.1 } },
            { x: 'Wk 8', values: { control: 100.3, shrink: 95.5, priceHike: 85.4 } },
            { x: 'Wk 10', values: { control: 99.9, shrink: 95.4, priceHike: 85.0 } },
            { x: 'Wk 12', values: { control: 100.2, shrink: 95.4, priceHike: 85.2 } }
          ]
        },
        disclosed: {
          callout: 'When unit-weight reductions carry prominent shelf disclosure (as recently mandated in France and Brazil), the shrinkflation advantage narrows by over half.',
          series: [
            { key: 'control', label: 'Unchanged Control (100)', color: '#716C65', dashed: true },
            { key: 'shrink', label: 'Shrinkflation + Disclosure Tag', color: '#141312' },
            { key: 'priceHike', label: 'Nominal Price Hike ($3.99 → $4.43)', color: '#A62626' }
          ],
          points: [
            { x: 'Wk 1', values: { control: 100.0, shrink: 100.0, priceHike: 100.0 } },
            { x: 'Wk 2', values: { control: 100.4, shrink: 99.8, priceHike: 100.2 } },
            { x: 'Wk 3', values: { control: 99.6, shrink: 100.2, priceHike: 99.7 } },
            { x: 'Wk 4', values: { control: 100.1, shrink: 88.9, priceHike: 84.2 }, annotation: 'Disclosure live' },
            { x: 'Wk 6', values: { control: 99.8, shrink: 89.4, priceHike: 85.1 } },
            { x: 'Wk 8', values: { control: 100.3, shrink: 89.2, priceHike: 85.4 } },
            { x: 'Wk 10', values: { control: 99.9, shrink: 89.6, priceHike: 85.0 } },
            { x: 'Wk 12', values: { control: 100.2, shrink: 89.5, priceHike: 85.2 } }
          ]
        }
      }
    },
    findings: {
      headline: 'Inattention Is Priced Into the Aisle — Until Disclosure Levels the Field',
      paragraphs: [
        'In our calibrated retail model, consumers respond roughly 3.2 times more sharply to a visible nominal price increase crossing a whole-dollar digit than to an equivalent per-gram downsizing. Once shoppers recognize the downsizing via explicit shelf disclosure, unit demand converges more than halfway toward the nominal-price response.',
        'For statistical agencies, shrinkflation poses a measurement problem only when quality-and-quantity adjustments lag. Official CPI bureaus such as the BLS and Eurostat adjust for package weight changes directly — meaning the frustration consumers feel is less "hidden inflation in the statistics" and more a real-time salience mismatch at the checkout.'
      ],
      pullQuote: 'Shoppers do not fail at arithmetic because they cannot divide price by grams; they fail because modern retail gives them four seconds per shelf decision.',
      keyNumbers: [
        { metric: 'Sticker-Hike Drop', value: '-14.8%', note: 'Week-12 simulated volume under $3.99 → $4.43' },
        { metric: 'Undisclosed Shrink Drop', value: '-4.6%', note: 'Week-12 simulated volume under 500g → 450g' },
        { metric: 'Disclosed Shrink Drop', value: '-10.5%', note: 'Salience restoration under explicit unit-change notice' }
      ]
    },
    limitations: [
      'This study presents an illustrative simulation rather than proprietary supermarket scanner microdata; actual elasticities vary heavily between staple commodities and discretionary snacks.',
      'Long-term brand trust erosion from repeated downsizing is not captured in a 12-week volume horizon.'
    ],
    citations: [
      {
        id: 1,
        author: 'Strulov-Shlain, A.',
        year: '2023',
        title: 'More than a Penny’s Worth: Left-Digit Bias and Firm Pricing',
        publication: 'Review of Economic Studies, 90(5), 2612–2645'
      },
      {
        id: 2,
        author: 'Gourville, J. T. & Koehler, J. J.',
        year: '2004',
        title: 'Downsizing Price Increases: A Greater Sensitivity to Price than Quantity in Consumer Markets',
        publication: 'Harvard Business School Working Paper'
      }
    ],
    marginNotes: [
      {
        id: 'mn-cp-1',
        anchor: 'CPI Treatment',
        title: 'Do Price Indices Catch Shrinkflation?',
        body: 'Yes: the U.S. BLS and Eurostat normalize collected shelf prices to standardized weight/volume units before computing CPI sub-indices.'
      }
    ],
    csvFilename: 'undercurrent_sim_shrinkflation_response.csv',
    csvHeaders: ['Week', 'Control_Idx', 'Shrinkflation_Standard_Idx', 'Shrinkflation_Disclosed_Idx', 'PriceHike_Idx'],
    csvRows: [
      ['Wk 1', 100.0, 100.0, 100.0, 100.0],
      ['Wk 2', 100.4, 99.8, 99.8, 100.2],
      ['Wk 3', 99.6, 100.2, 100.2, 99.7],
      ['Wk 4', 100.1, 96.4, 88.9, 84.2],
      ['Wk 6', 99.8, 95.8, 89.4, 85.1],
      ['Wk 8', 100.3, 95.5, 89.2, 85.4],
      ['Wk 10', 99.9, 95.4, 89.6, 85.0],
      ['Wk 12', 100.2, 95.4, 89.5, 85.2]
    ]
  }
];
