export type ReviewPillar =
  | 'All'
  | 'Energy & War'
  | 'Trade'
  | 'AI & Tech'
  | 'Rates & Prices'
  | 'Politics & Markets';

export interface MonthlyEdition {
  number: string;
  month: string;
  shortMonth: string;
  title: string;
  body: string;
  whyItMattered: string;
  pillar: Exclude<ReviewPillar, 'All'>;
  statTag?: string;
}

export const ECONOMIC_REVIEW_2026 = {
  eyebrow: 'THE ECONOMIC REVIEW | 2026',
  deck: 'THE YEAR IN TWELVE CHAPTERS · AN ANNUAL ECONOMIC MAGAZINE',
  headline: '2026: A Year That Shook the Global Economy',
  leadParagraphs: [
    'From geopolitical conflict and oil-price shocks to artificial intelligence, trade tensions and changing interest rates, 2026 was a year in which the global economy faced a series of extraordinary tests.',
    'The biggest economic story of 2026 was the growing connection between geopolitics and everyday economics. Wars affected energy prices, trade disputes reshaped business decisions, and central banks struggled to balance inflation against economic growth.',
  ],
  chaptersHeading: 'Twelve Turning Points That Moved the World',
  chaptersSubheading: 'Monthly Dispatches · January through December 2026',
  colophon: 'THE ECONOMIC REVIEW · ANNUAL EDITION · 31 DECEMBER 2026',
  months: [
    {
      number: '01',
      month: 'January',
      shortMonth: 'JAN',
      title: 'The World Economy Holds Its Breath',
      body: 'The year began with cautious optimism. Global markets weighed inflation, interest-rate expectations and geopolitical uncertainty. The IMF projected global growth of 3.3% for 2026, supported partly by technology investment.',
      whyItMattered:
        'Investors entered the year hopeful, but the global economy remained vulnerable to political and financial shocks.',
      pillar: 'Rates & Prices',
      statTag: '3.3% IMF',
    },
    {
      number: '02',
      month: 'February',
      shortMonth: 'FEB',
      title: 'Trade Deals and Rising Tensions',
      body: "February brought major developments in international trade. India and the European Union concluded negotiations on a landmark free trade agreement, while India and the United States announced a trade framework. Meanwhile, Australia's central bank raised interest rates as inflation pressures persisted.",
      whyItMattered:
        'Trade agreements offered new opportunities, but changing tariffs and diverging interest-rate policies created uncertainty for international businesses.',
      pillar: 'Trade',
      statTag: 'India–EU FTA',
    },
    {
      number: '03',
      month: 'March',
      shortMonth: 'MAR',
      title: 'The Oil Shock That Changed Everything',
      body: 'The conflict involving the United States, Israel and Iran transformed the economic outlook. Disruptions around the Strait of Hormuz threatened a critical route for global oil and gas supplies. Brent crude crossed $100 a barrel, while the International Energy Agency coordinated a major emergency oil-reserve release.',
      whyItMattered:
        'Higher energy costs threatened transport, manufacturing, electricity and household budgets across the world. Oil-importing economies such as India faced particular pressure.',
      pillar: 'Energy & War',
      statTag: '$100+ Brent',
    },
    {
      number: '04',
      month: 'April',
      shortMonth: 'APR',
      title: 'Inflation Returns to the Headlines',
      body: 'Energy disruptions began feeding into wider production and transportation costs. Businesses faced more expensive inputs, while governments confronted the challenge of protecting consumers without worsening public finances. India also concluded its financial-year Budget Session and signed a free trade agreement with New Zealand.',
      whyItMattered:
        'The oil shock was no longer simply an energy-market problem. It was becoming a broader cost-of-living and business-confidence problem.',
      pillar: 'Rates & Prices',
      statTag: 'India–NZ FTA',
    },
    {
      number: '05',
      month: 'May',
      shortMonth: 'MAY',
      title: 'The AI Investment Race Meets Economic Reality',
      body: 'Artificial intelligence continued to attract enormous investment in computing infrastructure, semiconductors and data centres. At the same time, the energy crisis kept inflation risks alive. India also faced pressure to manage gold imports and foreign-exchange outflows.',
      whyItMattered:
        'AI offered the promise of higher productivity and new industries, but investors increasingly had to consider the cost of building and powering this technology.',
      pillar: 'AI & Tech',
      statTag: 'Capex Boom',
    },
    {
      number: '06',
      month: 'June',
      shortMonth: 'JUN',
      title: 'Central Banks Face a Difficult Choice',
      body: 'The energy crisis complicated the fight against inflation. Central banks had to consider whether higher prices were temporary or likely to become persistent. Meanwhile, the global trade system showed resilience, with merchandise trade volumes recording strong first-quarter growth.',
      whyItMattered:
        'Policymakers faced a difficult balancing act: raising interest rates could control inflation but also slow investment, borrowing and economic growth.',
      pillar: 'Rates & Prices',
      statTag: 'Q1 Trade Up',
    },
    {
      number: '07',
      month: 'July',
      shortMonth: 'JUL',
      title: 'A New Chapter for Global Trade',
      body: "India's trade relationship with the United Kingdom entered a new phase as the bilateral trade agreement took effect. Businesses looked towards new export opportunities, even as geopolitical uncertainty continued to disrupt energy markets and international supply chains.",
      whyItMattered:
        'Trade diversification became increasingly important for countries seeking to reduce dependence on individual markets.',
      pillar: 'Trade',
      statTag: 'India–UK Live',
    },
    {
      number: '08',
      month: 'August',
      shortMonth: 'AUG',
      title: 'The Technology Economy Gets Bigger',
      body: 'AI infrastructure remained a major driver of investment. Semiconductor manufacturers, cloud providers and data-centre businesses attracted attention from investors. However, the cost of infrastructure and questions about future profitability became increasingly important.',
      whyItMattered:
        'The global economy was becoming more dependent on technology investment, but the long-term returns still needed to justify the enormous spending.',
      pillar: 'AI & Tech',
      statTag: 'AI Infra',
    },
    {
      number: '09',
      month: 'September',
      shortMonth: 'SEP',
      title: 'The Return of Higher Interest Rates',
      body: 'Inflation and energy-market pressures pushed major central banks towards tighter monetary policy. The US Federal Reserve raised its benchmark rate, while the Bank of Japan also increased rates. Investors began reassessing the cost of borrowing and the value of financial assets.',
      whyItMattered:
        'Higher interest rates meant more expensive loans, greater pressure on indebted businesses and changing investment flows across international markets.',
      pillar: 'Rates & Prices',
      statTag: 'Fed & BoJ Hike',
    },
    {
      number: '10',
      month: 'October',
      shortMonth: 'OCT',
      title: 'Oil Prices and the Cost-of-Living Crisis',
      body: 'Renewed energy-price pressures intensified inflation concerns. In India, Brent crude averaged around $124 per barrel, while wholesale and consumer inflation climbed. The RBI responded by raising its policy rate.',
      whyItMattered:
        'Expensive oil affected everything from transport and food distribution to industrial production. For households, the pressure was felt through everyday expenses.',
      pillar: 'Energy & War',
      statTag: '$124 Brent',
    },
    {
      number: '11',
      month: 'November',
      shortMonth: 'NOV',
      title: 'Politics, Trade and Investor Confidence',
      body: 'The US midterm elections brought political uncertainty back into the economic conversation. Trade negotiations remained important for India, while inflation, borrowing costs and government debt continued to influence financial markets.',
      whyItMattered:
        'Political decisions can influence tariffs, taxation, government spending and business confidence. Markets were increasingly sensitive to policy uncertainty.',
      pillar: 'Politics & Markets',
      statTag: 'US Midterms',
    },
    {
      number: '12',
      month: 'December',
      shortMonth: 'DEC',
      title: 'An Uneasy Finish to the Year',
      body: 'The year ended with investors looking beyond immediate market movements towards the risks of 2027. Oil remained elevated, the US dollar strengthened and technology investors questioned whether AI spending would deliver sustainable profits. Bitcoin also suffered a significant annual decline.',
      whyItMattered:
        '2026 demonstrated that technological growth alone could not shield markets from geopolitical shocks, inflation or expensive borrowing.',
      pillar: 'Politics & Markets',
      statTag: 'USD Strong',
    },
  ] as MonthlyEdition[],
  perspective: {
    heading: 'The Year in Perspective',
    intro: 'Three forces defined the economic story of 2026:',
    forces: [
      {
        numeral: 'I',
        title: 'Geopolitics and energy',
        text: "The Iran conflict and disruption to oil and gas supplies created one of the year's biggest economic shocks.",
      },
      {
        numeral: 'II',
        title: 'Technology and AI',
        text: 'Artificial intelligence attracted enormous investment, transforming expectations about productivity, employment and corporate profits.',
      },
      {
        numeral: 'III',
        title: 'Inflation and interest rates',
        text: 'Rising energy costs forced central banks to reconsider monetary policy, affecting businesses, consumers and investors.',
      },
    ],
  },
  indiaFocus: {
    kicker: 'Special Focus',
    heading: "India's Economic Story",
    intro:
      'India experienced a year of contradictions. Despite international uncertainty, economic growth remained resilient.',
    stats: [
      { label: 'June Quarter GDP', value: '7.8%' },
      { label: 'September Quarter GDP', value: '7.9%' },
      { label: 'New Trade Pacts', value: '03' },
    ],
    points: [
      'GDP growth reached 7.8% in the June quarter and 7.9% in the September quarter.',
      'India expanded its international trade relationships through agreements with the EU, UK and New Zealand.',
      'Higher oil prices created pressure on imports and inflation.',
      'The RBI shifted towards higher interest rates as inflation returned.',
    ],
  },
  editorial: {
    kicker: 'The Final Editorial',
    heading: '2026: Growth in the Shadow of Uncertainty',
    byline: 'The Economic Review — December Editorial',
    paragraphs: [
      'If 2026 taught the world anything, it was that economic prosperity cannot exist independently of political stability.',
      'A conflict thousands of kilometres away could change fuel prices at home. A decision by a central bank could influence millions of businesses. A technological breakthrough could create billions in investment while simultaneously raising questions about jobs and inequality.',
      'The year was not simply about markets rising or falling. It was about how interconnected the modern economy has become.',
      'As the world enters 2027, one question remains: can innovation and economic growth overcome the uncertainty created by geopolitics, inflation and financial instability?',
    ],
  },
};

export const REVIEW_PILLARS: ReviewPillar[] = [
  'All',
  'Energy & War',
  'Trade',
  'AI & Tech',
  'Rates & Prices',
  'Politics & Markets',
];

export const SUGGESTED_RESEARCH_QUESTIONS = [
  'How did the March oil shock ripple into September rate hikes?',
  "Compare India's 2026 trade pacts with its oil-import pressure.",
  'Why did investors question AI infrastructure returns by December?',
  'Connect 2026 inflation dynamics to the "When Numbers Lie" dossier.',
];
