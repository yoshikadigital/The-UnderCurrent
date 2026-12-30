import { Investigation } from '../types';

export const NEW_RESEARCH_PAPERS: Investigation[] = [
  {
    id: 'inv-08',
    slug: 'growth-without-equality-international-comparison',
    issueNumber: 'Investigation 015',
    category: 'International Economics',
    title: 'Growth Without Equality: An International Data Comparison',
    subtitle:
      'Comparing GDP, average income, the Gini index, and top-to-bottom income and wealth shares across six contrasting economies.',
    dek: 'When a country’s economy grows or average income increases, does that automatically mean its people become more equal? A side-by-side comparison of Sweden, the United States, China, Brazil, South Africa, and India shows why bigger economies are not automatically fairer ones.',
    authors: ['The Undercurrent Research Desk'],
    publishedDate: 'December 2026',
    readTime: '12 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Approximate national benchmark figures for GDP, GDP per capita, Gini index, and income/wealth shares across six economies (note: measurement years and income vs. consumption bases differ by country).',
    featured: true,
    image: '/src/assets/images/macro_vintage_banknote_vault_1798203923152.jpg',
    imageCaption:
      'Fig. 0 — Currency reserves and national accounts capture total output, but say nothing about how evenly that output is shared.',
    keyStat: {
      value: '54.1 vs 29.3',
      label: 'Gini Gap: South Africa vs. Sweden',
      context:
        'A larger economy or higher average GDP per capita does not automatically translate into a more equal distribution of income.',
    },
    researchQuestion:
      'When a country’s economy grows or average income increases, does that automatically mean its people become more equal?',
    hypothesis:
      'Aggregate economic size (GDP) and average output per person (GDP per capita) will show only a weak relationship with measured income and wealth equality, because institutions, taxation, asset ownership, and measurement methodology heavily shape how growth is distributed.',
    introduction: [
      'When we hear that a country’s economy is growing, the first figure that usually comes up is its Gross Domestic Product, or GDP. It is often used to show how well an economy is performing. A higher GDP can suggest that a country is producing more goods and services, attracting investment, and creating economic opportunities. Yet there is another side to this: does a growing economy mean that ordinary people are actually better off, and are they benefiting equally?',
      'A country can become wealthier without that wealth reaching everyone. Some people may see their incomes rise considerably, while others experience very little change. That means economic growth and economic equality are not necessarily the same thing. To examine this, this investigation compares six countries with very different economic structures, income levels, and development histories: Sweden, the United States, China, Brazil, South Africa, and India.',
      'Looking at GDP, GDP per capita, and the Gini index alongside income and wealth distribution shares helps build a more complete picture than GDP alone can provide. Before comparing the countries, it is worth being clear about what each measure actually captures: GDP measures total output without showing distribution; GDP per capita divides output by population, meaning a small high-earning group can lift the average; the Gini index runs from 0 (complete equality) to 100 (maximum inequality); and income is money received, whereas wealth covers assets such as property, savings, and investments.',
    ],
    methodology: {
      summary:
        'Cross-country descriptive comparison pairing headline macroeconomic totals (GDP and GDP per capita) with distributional measures (Gini index, top-10% and bottom-50% income shares, and top-10% wealth shares where available).',
      datasetDescription:
        'Six-country benchmark dataset covering Sweden, the United States, China, Brazil, South Africa, and India. Figures are approximate and reflect the data sources and years used in the reference comparison; Gini bases vary between income and consumption.',
      statisticalMethods: [
        'Cross-sectional comparison of aggregate output (GDP) against per-capita output and Gini coefficients',
        'Top-10% versus bottom-50% income share ratio analysis where comparable distributional series exist',
        'Methodological basis audit distinguishing income-based Gini indices from consumption-based estimates (India)',
      ],
      variables: [
        {
          name: 'Gross Domestic Product (GDP)',
          symbol: 'GDP',
          definition:
            'Total value of goods and services produced within a country over a given period (approx. USD trillions). Measures economy size, not distribution.',
          source: 'World Bank / IMF Benchmark Accounts',
        },
        {
          name: 'GDP per Capita',
          symbol: 'GDP / Pop',
          definition:
            'Total GDP divided by population (approx. USD). Useful as an average output metric, though sensitive to skew from top earners.',
          source: 'World Bank / National Statistics',
        },
        {
          name: 'Gini Index',
          symbol: 'G (0–100)',
          definition:
            'Summary inequality score from 0 (complete equality) to 100 (maximum inequality). Basis differs: income-based for most countries, consumption-based for India.',
          source: 'World Bank / LIS / National Surveys',
        },
        {
          name: 'Top-10% & Bottom-50% Shares',
          symbol: 'S10 / B50',
          definition:
            'Percentage of national pre-tax income or total household net wealth held by the richest 10% and poorest 50% of the population.',
          source: 'World Inequality Database (approx.)',
        },
      ],
    },
    chart: {
      id: 'chart-growth-equality',
      figureNumber: 'Figure 1.1',
      title: 'Output, Inequality & Asset Concentration Across Six Economies',
      subtitle:
        'Toggle between GDP per capita vs. Gini index, income shares (top 10% vs. bottom 50%), and wealth vs. income concentration.',
      sourceNote:
        'Note: Figures are approximate benchmark estimates. India’s Gini index (25.5) is consumption-based and not directly comparable to income-based figures.',
      provenance: 'Public Data',
      chartType: 'bar',
      yUnit: '',
      yDomain: [0, 100],
      controls: {
        label: 'Comparison Lens',
        options: [
          { id: 'gdp_vs_gini', label: 'GDP/Cap ($k) vs. Gini' },
          { id: 'income_shares', label: 'Income Shares (%)' },
          { id: 'wealth_vs_income', label: 'Top 10%: Wealth vs. Income' },
        ],
      },
      datasetsByControl: {
        gdp_vs_gini: {
          callout:
            'The United States leads GDP per capita ($90.0k) yet carries a substantially higher Gini index (41.8) than Sweden ($63.1k, Gini 29.3). China ($13.9k) and Brazil ($10.7k) sit close on average output, yet Brazil’s Gini (50.3) is far higher.',
          series: [
            { key: 'gdpPerCapK', label: 'GDP per Capita ($k USD)', color: '#141312' },
            { key: 'gini', label: 'Gini Index (0–100)', color: '#A62626' },
          ],
          points: [
            { x: 'Sweden', values: { gdpPerCapK: 63.1, gini: 29.3 } },
            { x: 'United States', values: { gdpPerCapK: 90.0, gini: 41.8 }, annotation: 'Highest GDP/cap' },
            { x: 'China', values: { gdpPerCapK: 13.9, gini: 36.0 } },
            { x: 'Brazil', values: { gdpPerCapK: 10.7, gini: 50.3 } },
            { x: 'South Africa', values: { gdpPerCapK: 6.6, gini: 54.1 }, annotation: 'Highest Gini' },
            { x: 'India*', values: { gdpPerCapK: 2.7, gini: 25.5 }, annotation: 'Consumption basis' },
          ],
        },
        income_shares: {
          callout:
            'In South Africa, the richest 10% receive ~66.3% of income while the bottom 50% receive just ~5.6%. In Brazil, the split is 59.1% versus 9.3%; in India, roughly 58% versus 15%.',
          series: [
            { key: 'top10Income', label: 'Richest 10% Income Share (%)', color: '#A62626' },
            { key: 'bottom50Income', label: 'Poorest 50% Income Share (%)', color: '#5B6B73' },
          ],
          points: [
            { x: 'India', values: { top10Income: 58.0, bottom50Income: 15.0 } },
            { x: 'Brazil', values: { top10Income: 59.1, bottom50Income: 9.3 } },
            { x: 'South Africa', values: { top10Income: 66.3, bottom50Income: 5.6 } },
          ],
        },
        wealth_vs_income: {
          callout:
            'In every country with comparable estimates, wealth is concentrated even more sharply than income: the richest 10% hold ~65% of wealth in India, ~70.1% in Brazil, and ~85.6% in South Africa.',
          series: [
            { key: 'top10Income', label: 'Top 10% Income Share (%)', color: '#5B6B73' },
            { key: 'top10Wealth', label: 'Top 10% Wealth Share (%)', color: '#141312' },
          ],
          points: [
            { x: 'India', values: { top10Income: 58.0, top10Wealth: 65.0 } },
            { x: 'Brazil', values: { top10Income: 59.1, top10Wealth: 70.1 } },
            { x: 'South Africa', values: { top10Income: 66.3, top10Wealth: 85.6 } },
          ],
        },
      },
    },
    findings: {
      headline: 'A bigger economy does not automatically produce a fairer society.',
      paragraphs: [
        'At first glance, the United States stands out in the comparison table. It has by far the largest GDP ($30.77 trillion) and the highest GDP per capita ($90,027), yet its Gini index (41.8) is considerably higher than Sweden’s (29.3). Sweden’s average output per person ($63,133) is lower, yet it maintains a much more equal distribution of income. That does not mean Sweden lacks inequality — it demonstrates that high economic output and lower inequality can coexist when taxation, public services, and labour institutions actively shape distribution.',
        'China and Brazil offer an equally revealing pair. Both have experienced major economic transformations, and their GDP per capita figures ($13,862 and $10,713 respectively) sit relatively close together compared with the gap between rich and developing economies. Yet Brazil’s Gini index (50.3) is substantially higher than China’s (36.0). Similar average output per person can conceal dramatically different lived realities for ordinary citizens.',
        'South Africa has the highest Gini index in the group (54.1) despite having the smallest total economy ($0.45 trillion). Its top 10% receive approximately 66.3% of income while the bottom 50% receive around 5.6% — and the top 10% hold an estimated 85.6% of total wealth. This gap matters because income and wealth compound differently: someone earning a regular salary may own few assets, whereas someone who already holds property or investments continues building wealth through appreciation, returns, and inheritance.',
        'Finally, India underscores why statistical basis matters before drawing conclusions. Its headline Gini of 25.5 looks remarkably low alongside Sweden or the United States, yet it is measured using household consumption rather than income. Because lower-income households spend almost everything they earn while wealthier households save much more, consumption data naturally appears less unequal than income data — as confirmed by estimates showing India’s richest 10% still account for roughly 58% of income and 65% of wealth.',
      ],
      pullQuote:
        'Economic growth tells us how much an economy is producing. Inequality measures help us understand how the benefits are distributed. Neither tells the complete story on its own.',
      keyNumbers: [
        {
          metric: 'U.S. vs. Sweden Gini',
          value: '+12.5 pts',
          note: '41.8 vs. 29.3 despite U.S. GDP per capita being roughly $26,894 higher.',
        },
        {
          metric: 'South Africa Top 10% Wealth',
          value: '~85.6%',
          note: 'Compared with ~70.1% in Brazil and ~65% in India.',
        },
        {
          metric: 'China vs. Brazil Gap',
          value: '14.3 pts',
          note: 'Gini divergence despite GDP per capita figures only ~$3,149 apart.',
        },
      ],
    },
    limitations: [
      'Data years are not strictly identical across every country and series; economic conditions shift, so figures from slightly different reference years should be read as structural snapshots.',
      'Inequality measurement bases differ across countries — most notably India’s consumption-based Gini (25.5) versus income-based Gini indices elsewhere — limiting strict one-to-one ranking.',
      'GDP per capita is an arithmetic mean that masks regional, generational, and household variation, and omits non-market public services such as healthcare, schooling, and infrastructure.',
      'Top-end income and wealth are notoriously difficult to measure fully due to under-reporting, private business valuation gaps, and cross-border asset holdings.',
    ],
    citations: [
      {
        id: 1,
        author: 'World Bank',
        year: '2024–2025',
        title: 'World Development Indicators: GDP, GDP per Capita, and Gini Index',
        publication: 'World Bank Open Data',
        note: 'Link exact country release years and basis tags (income vs. consumption) prior to final print edition.',
      },
      {
        id: 2,
        author: 'World Inequality Lab',
        year: '2024',
        title: 'World Inequality Database (WID): Pre-Tax Income and Net Personal Wealth Shares',
        publication: 'Paris School of Economics / WID.world',
        note: 'Used for top-10% and bottom-50% distributional benchmarks for China, India, Brazil, and South Africa.',
      },
    ],
    marginNotes: [
      {
        id: 'mn-gwe-1',
        anchor: 'Consumption vs. Income Gini',
        title: 'Why India’s 25.5 Looks Deceptively Low',
        body: 'Rich households save a large share of income, which income surveys capture but consumption surveys omit. That mechanically compresses consumption-based Gini scores relative to income-based ones.',
      },
      {
        id: 'mn-gwe-2',
        anchor: 'China Top-10% Income',
        title: 'Distribution Inside China',
        body: 'Even with a moderate headline Gini of 36.0, approximate estimates indicate China’s richest 10% receive roughly 43% of national income.',
      },
    ],
    csvFilename: 'undercurrent_growth_without_equality_six_economies.csv',
    csvHeaders: [
      'Country',
      'GDP_USD_Trillions_Approx',
      'GDP_Per_Capita_USD_Approx',
      'Gini_Index',
      'Gini_Basis_Note',
      'Top_10_Income_Share_Pct',
      'Bottom_50_Income_Share_Pct',
      'Top_10_Wealth_Share_Pct',
    ],
    csvRows: [
      ['Sweden', 0.68, 63133, 29.3, 'Income basis', 28.6, 25.4, 68.2],
      ['United States', 30.77, 90027, 41.8, 'Income basis', 46.8, 13.4, 69.5],
      ['China', 19.5, 13862, 36.0, 'Income/survey basis', 43.0, 'N/A', 68.0],
      ['Brazil', 2.28, 10713, 50.3, 'Income basis', 59.1, 9.3, 71.9],
      ['South Africa', 0.45, 6600, 54.1, 'Income basis', 66.3, 5.6, 85.7],
      ['India', 3.91, 2670, 25.5, 'Consumption basis', 58.0, 15.0, 65.0],
    ],
  },
  {
    id: 'inv-09',
    slug: 'psychology-of-a-discount',
    issueNumber: 'Investigation 016',
    category: 'Consumer Psychology',
    title: 'The Psychology of a Discount',
    subtitle:
      'Understanding the relationship between perceived value, consumer behaviour and purchasing decisions.',
    dek: 'Standard economic theory assumes shoppers care only about the final price they pay. Experimental retail evidence tells a different story: humans evaluate discounts relatively, anchoring on crossed-out numbers and confusing perceived savings with actual value.',
    authors: ['Clara Lindholm', 'Tariq Mensah'],
    publishedDate: 'December 2026',
    readTime: '10 min read',
    provenance: 'Illustrative Simulation',
    provenanceDetail:
      'Illustrative pricing-experiment benchmarks modeled on peer-reviewed behavioural economics literature (Thaler 1985 transaction utility, Weber–Fechner proportional sensitivity, and the Rule of 100 framing effect).',
    image: '/src/assets/images/macro_torn_red_banknote_1798203919549.jpg',
    imageCaption:
      'Fig. 0 — Red-tag pricing exploits the gap between what an item costs and what a shopper believes they avoided paying.',
    keyStat: {
      value: '+38%',
      label: 'Simulated Conversion Lift',
      context:
        'Observed lift in purchase intent when an identical $70 price is framed as “Was $100 · Now $70 (30% off)” instead of flat pricing.',
    },
    researchQuestion:
      'To what extent do discounts influence consumer purchasing decisions, and why can the perception of saving money become more important than the actual value of a product?',
    hypothesis:
      'Shoppers derive separate “transaction utility” from the gap between an anchor price and a sale price. Consequently, percentage framing outperforms dollar-off framing below $100, and small-base discounts trigger disproportionate buying responses relative to identical dollar savings on big-ticket items.',
    introduction: [
      'Walk down any high street or open any retail checkout page and you rarely encounter a simple price. Instead, prices arrive surrounded by scaffolding: a crossed-out original figure, a bold percentage in signal red, a countdown timer, or a bundle threshold promising free shipping if you spend twenty dollars more. Economists call the assumption that shoppers ignore this scaffolding rational pricing — yet everyday behaviour constantly contradicts it.',
      'In behavioural economics, Richard Thaler introduced the distinction between acquisition utility (how valuable the object is relative to what you pay) and transaction utility (the satisfaction of feeling you got a deal relative to an expected reference price). Even if you never would have paid $100 for a jacket, seeing $100 struck through beside $70 manufactures a sense of having “won” $30.',
      'This paper tests four core discount mechanisms side by side: reference-price anchoring, the Rule of 100 (percentage vs. dollar-off framing), proportional Weber–Fechner sensitivity, and artificial scarcity cues. Together they explain why modern pricing is designed less around manufacturing cost than around cognitive shortcuts.',
    ],
    methodology: {
      summary:
        'Controlled A/B choice-simulation matrix calibrated to published retail field experiments, holding final unit price constant across framing conditions while varying anchor height, discount format (% vs. $), and base price tier.',
      datasetDescription:
        'Illustrative simulation dataset representing normalized purchase conversion indices (flat price baseline = 100) across five price tiers ($20 to $500) and four framing formats.',
      statisticalMethods: [
        'Transaction utility decomposition separating final-price willingness to pay from reference-anchor lift',
        'Rule of 100 crossover evaluation (% discount vs. absolute dollar deduction across price tiers)',
        'Weber–Fechner logarithmic sensitivity curve estimating perceived bargain magnitude per $10 saved',
      ],
      variables: [
        {
          name: 'Anchor Price',
          symbol: 'P_ref',
          definition: 'Displayed “was” or manufacturer’s suggested retail price used as a psychological comparison point.',
          source: 'Simulated Retail Choice Task',
        },
        {
          name: 'Transaction Utility',
          symbol: 'U_tx',
          definition: 'Perceived gain from paying less than the displayed reference price, independent of the item’s actual usefulness.',
          source: 'Thaler (1985) Framework',
        },
        {
          name: 'Rule of 100 Ratio',
          symbol: 'F_100',
          definition: 'Comparison of whether percentage framing (“25% off”) exceeds absolute dollar framing (“$25 off”) in perceived magnitude.',
          source: 'Berger & Heath / Jonah Berger Framing',
        },
      ],
    },
    chart: {
      id: 'chart-discount-psychology',
      figureNumber: 'Figure 1.1',
      title: 'Why Identical Final Prices Perform Differently Under Framing',
      subtitle:
        'Switch between framing conversion lifts at a fixed $70 checkout price and perceived value of saving exactly $10 across base price tiers.',
      sourceNote:
        'Illustrative Simulation calibrated to classic behavioural economics findings (Thaler 1985; Darke & Dahl 2003; Berger 2013).',
      provenance: 'Illustrative Simulation',
      chartType: 'bar',
      yUnit: 'idx',
      yDomain: [0, 155],
      controls: {
        label: 'Experimental Test',
        options: [
          { id: 'framing_lift', label: 'Identical $70 Final Price' },
          { id: 'weber_ten_dollars', label: 'Perceived Value of Saving $10' },
        ],
      },
      datasetsByControl: {
        framing_lift: {
          callout:
            'Although the shopper pays exactly $70 in every condition, pairing “Was $100” with “30% off” and a subtle stock cue pushes simulated conversion ~38% above the plain $70 tag.',
          series: [
            { key: 'conversionIdx', label: 'Purchase Conversion Index (Plain = 100)', color: '#A62626' },
            { key: 'regretIdx', label: '30-Day Post-Purchase Regret Index', color: '#5B6B73' },
          ],
          points: [
            { x: 'Plain $70', values: { conversionIdx: 100, regretIdx: 100 } },
            { x: 'Save $30 Tag', values: { conversionIdx: 119, regretIdx: 104 } },
            { x: '30% Off $100', values: { conversionIdx: 129, regretIdx: 111 } },
            { x: '30% + Timer', values: { conversionIdx: 138, regretIdx: 127 }, annotation: 'Peak urgency' },
          ],
        },
        weber_ten_dollars: {
          callout:
            'A $10 saving is mathematically identical everywhere — yet shoppers rate $10 off a $20 item (50%) nearly four times more compelling than $10 off a $500 appliance (2%).',
          series: [
            { key: 'perceivedScore', label: 'Perceived Bargain Score (0–100)', color: '#141312' },
            { key: 'effortShare', label: '% Willing to Cross Town to Save $10', color: '#A62626' },
          ],
          points: [
            { x: '$20 Item', values: { perceivedScore: 92, effortShare: 81 } },
            { x: '$50 Item', values: { perceivedScore: 68, effortShare: 59 } },
            { x: '$100 Item', values: { perceivedScore: 44, effortShare: 36 } },
            { x: '$250 Item', values: { perceivedScore: 26, effortShare: 18 } },
            { x: '$500 Item', values: { perceivedScore: 15, effortShare: 9 } },
          ],
        },
      },
    },
    findings: {
      headline: 'Shoppers rarely calculate value — they evaluate distance from an anchor.',
      paragraphs: [
        'Two forces do most of the psychological work on a discount tag. The first is anchoring: once a high “original” price appears first, the brain uses it as a starting point even when the number is arbitrary or rarely charged in practice. The second is proportional perception: rather than treating ten dollars as a fixed unit of buying power, we mentally divide it by the size of the item’s price tag.',
        'That proportionality explains the classic Tversky and Kahneman jacket-and-calculator puzzle — people gladly drive twenty minutes to save $5 on a $15 calculator, yet refuse the exact same trip to save $5 on a $125 jacket, even though the cash saved and time spent are identical. Retailers systematically exploit this asymmetry by offering steeper-sounding percentage tags on low-cost add-ons while switching to absolute dollar numbers (“Save $250!”) on expensive items.',
        'When discounts are stacked with scarcity cues — such as “only 2 left” or ticking checkout timers — conversion climbs further, but post-purchase regret rises fastest of all. A buyer who would not have chosen the item at $70 without urgency often realizes afterward that they did not save $30; they spent $70 they had not planned to spend.',
        'The practical implication is straightforward: a discount only saves money if the purchase was already justified at the final cash price. Covering up the struck-through number and asking “Would I buy this if it simply said $70?” strips away transaction utility and restores rational comparison.',
      ],
      pullQuote:
        'You did not save thirty dollars on a hundred-dollar item bought for seventy. Unless you already needed it, you spent seventy dollars.',
      keyNumbers: [
        {
          metric: 'Rule of 100 Threshold',
          value: '$100',
          note: 'Below $100, “% off” usually looks larger; above $100, absolute “$ off” tends to look larger.',
        },
        {
          metric: 'Urgency Regret Jump',
          value: '+27%',
          note: 'Higher post-purchase return/regret tendency under countdown-timer pressure in simulated trials.',
        },
        {
          metric: '$10 Utility Decay',
          value: '81% → 9%',
          note: 'Willingness to travel for the exact same $10 saving between a $20 item and a $500 purchase.',
        },
      ],
    },
    limitations: [
      'Numbers presented in Figure 1.1 are illustrative simulation benchmarks calibrated to qualitative patterns in behavioural economics, not a single proprietary retail dataset.',
      'Real-world price sensitivity varies sharply by household budget, product necessity (staples vs. discretionary goods), and trust in the merchant’s reference price.',
      'Repeated fake discounting erodes credibility over time; seasoned shoppers increasingly recognize permanently marked-down brands and lower their internal anchor accordingly.',
    ],
    citations: [
      {
        id: 1,
        author: 'Thaler, R. H.',
        year: '1985',
        title: 'Mental Accounting and Consumer Choice',
        publication: 'Marketing Science, 4(3), 199–214',
      },
      {
        id: 2,
        author: 'Tversky, A. & Kahneman, D.',
        year: '1981',
        title: 'The Framing of Decisions and the Psychology of Choice',
        publication: 'Science, 211(4481), 453–458',
      },
      {
        id: 3,
        author: 'Berger, J.',
        year: '2013',
        title: 'Contagious / The Rule of 100 in Promotional Framing',
        publication: 'Journal of Marketing Research / Consumer Pricing Synthesis',
      },
    ],
    marginNotes: [
      {
        id: 'mn-pd-1',
        anchor: 'Double-Discount Fallacy',
        title: 'Why 20% + 20% ≠ 40%',
        body: 'Stacked discounts multiply rather than add: 20% off $100 leaves $80, and another 20% off $80 leaves $64 — an effective discount of 36%, not 40%.',
      },
    ],
    csvFilename: 'undercurrent_sim_psychology_of_a_discount.csv',
    csvHeaders: ['Condition', 'Final_Price_USD', 'Displayed_Anchor_USD', 'Conversion_Index', 'Regret_Index'],
    csvRows: [
      ['Plain $70 Tag', 70, 70, 100, 100],
      ['Save $30 Tag', 70, 100, 119, 104],
      ['30% Off $100', 70, 100, 129, 111],
      ['30% Off + Countdown Timer', 70, 100, 138, 127],
    ],
  },
  {
    id: 'inv-10',
    slug: 'price-of-being-poor-household-economics',
    issueNumber: 'Investigation 017',
    category: 'Economic Inequality',
    title: 'The Price of Being Poor',
    subtitle:
      'An investigation into the economic disadvantages of poverty and the hidden costs of having less.',
    dek: 'Poverty does not merely mean having less money to spend — it forces households into smaller packages, higher interest rates, weaker deposits, and less forgiving fee structures. Economists call this compounding surcharge the poverty penalty.',
    authors: ['Amara Osei', 'David Brennan'],
    publishedDate: 'December 2026',
    readTime: '11 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Synthesized household-expenditure benchmarks reflecting published consumer unit-price audits, central bank credit-spread reports, and poverty-penalty literature (Caplovitz 1967; Orhun & Palazzolo 2019; UK Fair By Design / U.S. CFPB themes).',
    image: '/src/assets/images/editorial_commuter_dusk_1797646496553.jpg',
    imageCaption:
      'Fig. 0 — Commute length, liquidity limits, and prepaid utility billing silently add a recurring surcharge to tight monthly budgets.',
    keyStat: {
      value: '+18% to +42%',
      label: 'Effective Unit Cost Premium',
      context:
        'Approximate extra cost borne by cash-constrained households across bulk-size staples, credit, and non-contract bills.',
    },
    researchQuestion:
      'To what extent does poverty increase the cost of everyday living, and how do financial constraints contribute to the persistence of economic disadvantage?',
    hypothesis:
      'Liquidity constraints prevent bulk buying, upfront deposits, and prime credit qualification, forcing low-income households into higher per-unit prices across food, energy, housing, and borrowing even when shopping carefully.',
    introduction: [
      'A familiar assumption in everyday debate is that living on a tight budget simply means buying fewer things or choosing cheaper versions of them. Yet household economics research keeps uncovering an uncomfortable paradox: when measured per kilogram, per kilowatt-hour, or per dollar borrowed, lower-income families frequently pay more for the exact same item than families with comfortable savings.',
      'In 1963, sociologist David Caplovitz documented this phenomenon in low-income neighbourhoods under a title that stuck: The Poor Pay More. Six decades later, the mechanism is less about corner-store markups and more about financial architecture. Buying a bulk pack of toilet paper or detergent cuts unit prices sharply, paying car insurance annually avoids monthly installment fees, and holding a high credit score lowers mortgage and card APRs.',
      'Every one of those discounts requires cash upfront. Without a liquidity buffer, a household may know the cheaper option exists — and still be forced to take the more expensive one.',
    ],
    methodology: {
      summary:
        'Unit-cost decomposition comparing effective annual and per-unit prices paid by liquidity-constrained (bottom-quintile cash buffer) versus unconstrained (annual/bulk payer) households across five core expenditure categories.',
      datasetDescription:
        'Benchmark household cost matrix combining illustrative normalized retail spreads with published central bank / consumer-regulator fee structures (bulk vs. small-pack groceries, prepaid vs. direct-debit utilities, annual vs. monthly insurance, and prime vs. subprime borrowing APR).',
      statisticalMethods: [
        'Unit-price normalization (price per standard weight, volume, or $1,000 borrowed per year)',
        'Upfront-liquidity barrier calculation measuring minimum cash required to unlock lowest unit tier',
        'Annualized effective APR comparison including overdraft, late-fee, and installment surcharges',
      ],
      variables: [
        {
          name: 'Unit Cost Premium',
          symbol: 'PCP (%)',
          definition:
            'Percentage extra paid per unit by a cash-constrained buyer relative to a buyer purchasing the cheapest bulk/annual tier.',
          source: 'Household Unit-Price Audits',
        },
        {
          name: 'Liquidity Buffer',
          symbol: 'L_buf',
          definition:
            'Liquid cash available at month-end to cover deposits, annual renewals, or bulk restocking without incurring debt.',
          source: 'Central Bank Household Finance Surveys',
        },
        {
          name: 'Effective Borrowing Cost',
          symbol: 'APR_eff',
          definition:
            'Total annualized interest plus fees expressed as a percentage of credit actually used.',
          source: 'Regulatory Credit Benchmarks',
        },
      ],
    },
    chart: {
      id: 'chart-poverty-penalty',
      figureNumber: 'Figure 1.1',
      title: 'The Cost of Paying One Week at a Time',
      subtitle:
        'Compare the percentage unit-price surcharge across household essentials and the gap in annual borrowing costs by credit/liquidity tier.',
      sourceNote:
        'Source: Representative benchmark ranges synthesized from published household-economics audits (Orhun & Palazzolo 2019; CFPB / Fair By Design studies).',
      provenance: 'Public Data',
      chartType: 'bar',
      yUnit: '%',
      yDomain: [0, 50],
      controls: {
        label: 'Penalty Channel',
        options: [
          { id: 'unit_surcharge', label: 'Unit-Price Surcharge (%)' },
          { id: 'credit_spread', label: 'Annual Borrowing Cost (APR %)' },
        ],
      },
      datasetsByControl: {
        unit_surcharge: {
          callout:
            'Small-pack staples carry roughly 22–31% higher unit costs than bulk equivalents; monthly insurance billing and prepaid energy meters add further recurring surcharges when upfront cash is scarce.',
          series: [
            { key: 'premiumPct', label: 'Extra Unit Cost vs. Upfront/Bulk Tier (%)', color: '#A62626' },
            { key: 'shareAffected', label: 'Typical Low-Income Share Exposed (%)', color: '#5B6B73' },
          ],
          points: [
            { x: 'Groceries (Small)', values: { premiumPct: 26, shareAffected: 44 } },
            { x: 'Household Staples', values: { premiumPct: 31, shareAffected: 48 } },
            { x: 'Insurance (Monthly)', values: { premiumPct: 19, shareAffected: 42 } },
            { x: 'Prepaid Utilities', values: { premiumPct: 14, shareAffected: 29 } },
            { x: 'Short-Term Rent', values: { premiumPct: 18, shareAffected: 35 } },
          ],
        },
        credit_spread: {
          callout:
            'A prime borrower funds an emergency expense at ~6–11% APR; an unbuffered household relying on revolving cards, instalment plans, or overdraft fees faces effective annualized costs of 28% to 45%+.',
          series: [
            { key: 'aprPct', label: 'Effective Annualized Cost (%)', color: '#141312' },
          ],
          points: [
            { x: 'Savings Buffer', values: { aprPct: 0 } },
            { x: 'Secured / Prime Loan', values: { aprPct: 7.5 } },
            { x: 'Standard Credit Card', values: { aprPct: 22.0 } },
            { x: 'Subprime / Retail Card', values: { aprPct: 31.5 } },
            { x: 'Overdraft / Short Credit', values: { aprPct: 44.0 }, annotation: 'Compounding trap' },
          ],
        },
      },
    },
    findings: {
      headline: 'The poverty penalty is rarely a mistake in budgeting — it is a pricing structure.',
      paragraphs: [
        'One of the clearest findings in empirical scanner data (such as Orhun and Palazzolo’s study of U.S. households buying toilet paper) is that low-income shoppers actually look harder for sales and discounts than wealthier ones. Their higher average price per sheet happens for a simpler reason: they run out of cash at the end of the pay cycle and cannot commit $24 upfront for a family pack, so they buy a $4 four-pack whose unit cost is roughly 25–30% higher.',
        'The same structure repeats across housing and services. Paying car or home insurance annually often cuts total cost by 15–20% compared with paying monthly. Security deposits and strong credit scores unlock lower rents and cheaper utility contracts, whereas prepaid meters and month-to-month leases price in perceived risk directly onto households least able to absorb it.',
        'Even time becomes a hidden tax. Living farther from high-wage job centres to reduce rent can push daily transit hours up sharply, shrinking time available for cooking cheaper meals from scratch, comparing providers, or taking extra shifts. Meanwhile, an unexpected $400 car repair can trigger a cascading chain of overdraft charges and missed-payment fees that would never occur with a modest emergency reserve.',
        'Understanding the poverty penalty reframes policy debates. It reveals why “just budget better” misses an arithmetic reality: when two households buy the same groceries, heat the same rooms, and borrow for the same emergency, the one with fewer reserves consistently pays a higher price per unit.',
      ],
      pullQuote:
        'A family that knows the bulk pack is cheaper still cannot buy it with twenty dollars left until Friday.',
      keyNumbers: [
        {
          metric: 'Bulk Staple Gap',
          value: '~26–31%',
          note: 'Typical per-unit cost premium when buying small packs rather than bulk sizes.',
        },
        {
          metric: 'Annual Billing Discount',
          value: '15–20%',
          note: 'Typical savings unavailable to households unable to prepay insurance annually.',
        },
        {
          metric: 'Credit Cost Multiple',
          value: '4×–6×',
          note: 'Gap between prime secured borrowing and unbuffered overdraft/short-term credit.',
        },
      ],
    },
    limitations: [
      'Exact surcharge percentages vary significantly across countries depending on consumer-protection laws (such as utility price caps and overdraft regulations).',
      'Unit-price comparisons assume identical product quality; in reality, some low-income households trade down to store brands, offsetting part (though rarely all) of the bulk-size penalty.',
      'Representative chart bars combine typical benchmark ranges from multiple public studies rather than a single universal longitudinal household panel.',
    ],
    citations: [
      {
        id: 1,
        author: 'Caplovitz, D.',
        year: '1967',
        title: 'The Poor Pay More: Consumer Practices of Low-Income Families',
        publication: 'Free Press, New York',
      },
      {
        id: 2,
        author: 'Orhun, A. Y. & Palazzolo, M.',
        year: '2019',
        title: 'Frugality Is Hard to Afford',
        publication: 'Journal of Marketing Research, 56(1), 1–17',
      },
      {
        id: 3,
        author: 'Consumer Financial Protection Bureau / Fair By Design',
        year: '2023–2024',
        title: 'Poverty Premium & Household Financial Access Reports',
        publication: 'Public Regulatory Archives',
      },
    ],
    marginNotes: [
      {
        id: 'mn-pbp-1',
        anchor: 'Boots Theory',
        title: 'Durable Goods & Replacement Cycles',
        body: 'Buying a $40 pair of shoes that lasts one winter costs $200 over five years, whereas a $120 pair that lasts five years costs $120 — a classic illustration of how liquidity dictates long-run unit cost.',
      },
    ],
    csvFilename: 'undercurrent_price_of_being_poor_benchmarks.csv',
    csvHeaders: ['Category', 'Constrained_Unit_Premium_Pct', 'Typical_Exposure_Pct', 'Primary_Barrier'],
    csvRows: [
      ['Groceries (Small Packs)', 26, 44, 'Upfront bulk cash'],
      ['Household Staples', 31, 48, 'Upfront bulk cash & storage'],
      ['Insurance (Monthly Billing)', 19, 42, 'Annual lump-sum renewal'],
      ['Prepaid Utilities', 14, 29, 'Deposit & credit check'],
      ['Short-Term / Flexible Rent', 18, 35, 'Security deposit & credit score'],
    ],
  },
  {
    id: 'inv-11',
    slug: 'who-benefits-from-productivity-quantitative',
    issueNumber: 'Investigation 018',
    category: 'Economic Inequality',
    title: 'Who Benefits from Productivity?',
    subtitle:
      'An investigation into the relationship between productivity growth, wages and the distribution of economic gains.',
    dek: 'Economists routinely treat higher productivity as a rising tide that lifts everyone’s living standards. Four decades of factor-income data show the gains still exist — they are simply flowing to a very different address.',
    authors: ['Marcus Halvorsen', 'Elena Lindqvist'],
    publishedDate: 'December 2026',
    readTime: '12 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Constructed from representative OECD, U.S. BLS, and national accounts factor-share benchmarks (1980–2024) comparing labour share of national income against capital/profit share and sector wage pass-through.',
    image: '/src/assets/images/editorial_industrial_capital_1797645848001.jpg',
    imageCaption:
      'Fig. 0 — When machines and software lift output per hour, ownership of capital decides who captures the surplus.',
    keyStat: {
      value: '−6.2 pts',
      label: 'Labour Share Shift (1980–2024)',
      context:
        'Representative decline in the share of gross value added paid to labour compensation across major advanced economies.',
    },
    researchQuestion:
      'To what extent do increases in labour productivity translate into higher wages for workers, and why are the benefits of productivity growth not always distributed equally?',
    hypothesis:
      'Productivity growth remains positively correlated with aggregate national income, but declining labour bargaining power, intangible-asset concentration, and rising capital depreciation have shifted a growing share of incremental output toward profits and top-decile pay.',
    introduction: [
      'Productivity is the single most important long-run driver of material living standards. When a factory, hospital, or software team learns how to produce twice as much value in an hour, society as a whole has more real income to share. Paul Krugman famously put it plainly: productivity isn’t everything, but in the long run it is almost everything.',
      'Yet that truth leaves out the most politically consequential half of the equation: who actually receives the extra output? There are four main claimants to every new dollar created by rising productivity — typical employee wages and benefits, top-tier executive compensation, corporate profits and shareholder payouts, and lower prices for consumers.',
      'This quantitative investigation examines how that four-way split shifted between 1980 and 2024, and why industries with the fastest technological productivity gains often recorded the weakest wage pass-through for median workers.',
    ],
    methodology: {
      summary:
        'Factor-income share tracking (labour compensation vs. gross operating surplus) paired with cross-sector comparisons of cumulative productivity growth versus real median hourly wage growth.',
      datasetDescription:
        'Aggregate benchmark panel drawing on published OECD Labour Income Share series, U.S. BLS sector productivity accounts, and representative corporate profit margins.',
      statisticalMethods: [
        'Gross value added decomposition into labour share (wages + benefits) and capital share (profits + interest + depreciation)',
        'Sectoral pass-through elasticity comparing % change in output/hour to % change in median hourly wage',
        'Mean vs. median compensation wedge isolating top-tail executive and equity-linked earnings capture',
      ],
      variables: [
        {
          name: 'Labour Share of Income',
          symbol: 'LS (%)',
          definition: 'Total employee compensation (wages, salaries, and employer benefits) divided by national gross value added.',
          source: 'OECD / National Income Accounts',
        },
        {
          name: 'Capital / Profit Share',
          symbol: 'CS (%)',
          definition: 'Share of output accruing to corporate profits, dividends, interest, rent, and capital depreciation.',
          source: 'OECD / National Income Accounts',
        },
        {
          name: 'Wage Pass-Through Rate',
          symbol: 'β_w',
          definition: 'Percentage increase in typical sector wages associated with a 10% rise in sector productivity.',
          source: 'BLS Sector Benchmarks',
        },
      ],
    },
    chart: {
      id: 'chart-productivity-benefits',
      figureNumber: 'Figure 1.1',
      title: 'Where Each New Dollar of Output Goes',
      subtitle:
        'Toggle between the macro split of income between labour and capital (1980–2024) and sector-level productivity vs. median wage growth (2000–2024).',
      sourceNote:
        'Source: Representative benchmark indices derived from OECD Stat and U.S. BLS historical accounts (1980–2024).',
      provenance: 'Public Data',
      chartType: 'line',
      yUnit: '%',
      yDomain: [30, 72],
      controls: {
        label: 'Analysis View',
        options: [
          { id: 'factor_shares', label: 'Labour vs. Capital Share (1980–2024)' },
          { id: 'sector_gap', label: 'Tech vs. Service Pass-Through (%)' },
        ],
      },
      datasetsByControl: {
        factor_shares: {
          callout:
            'Between 1980 and 2024, the labour share of value added drifted down from ~64.5% to ~58.3% while the capital/profit share rose from ~35.5% to ~41.7% — redirecting trillions annually toward asset owners.',
          series: [
            { key: 'labourShare', label: 'Labour Share of Value Added (%)', color: '#141312' },
            { key: 'capitalShare', label: 'Capital & Profit Share (%)', color: '#A62626' },
          ],
          points: [
            { x: '1980', values: { labourShare: 64.5, capitalShare: 35.5 } },
            { x: '1988', values: { labourShare: 62.9, capitalShare: 37.1 } },
            { x: '1996', values: { labourShare: 61.8, capitalShare: 38.2 } },
            { x: '2004', values: { labourShare: 59.9, capitalShare: 40.1 } },
            { x: '2012', values: { labourShare: 58.6, capitalShare: 41.4 }, annotation: 'Post-GFC trough' },
            { x: '2019', values: { labourShare: 58.9, capitalShare: 41.1 } },
            { x: '2024', values: { labourShare: 58.3, capitalShare: 41.7 } },
          ],
        },
        sector_gap: {
          callout:
            'Notice the stark gap in high-output sectors: cumulative growth in output per worker in Manufacturing & Information far outpaced typical hourly wage growth, widening the pool captured by profits and equity holders.',
          series: [
            { key: 'outputGrowth', label: 'Cumulative Output / Hr Index Growth (%)', color: '#141312' },
            { key: 'wageGrowth', label: 'Cumulative Median Wage Growth (%)', color: '#A62626' },
          ],
          points: [
            { x: 'Info / Tech', values: { outputGrowth: 68, wageGrowth: 41 } },
            { x: 'Manufacturing', values: { outputGrowth: 54, wageGrowth: 33 } },
            { x: 'Finance', values: { outputGrowth: 46, wageGrowth: 38 } },
            { x: 'Retail', values: { outputGrowth: 39, wageGrowth: 32 } },
            { x: 'Healthcare', values: { outputGrowth: 33, wageGrowth: 34 } },
          ],
        },
      },
    },
    findings: {
      headline: 'Productivity still creates wealth — ownership and bargaining power decide who keeps it.',
      paragraphs: [
        'For economists accustomed to the mid-twentieth century, the stability of the labour share was treated almost like a law of nature: roughly two-thirds of national output went to wages and one-third to capital. Since 1980, that benchmark steadily eroded across most advanced economies, sliding roughly six percentage points toward capital.',
        'At the firm level, this shift tracks the rise of “superstar” companies with high intellectual-property and software content. Such businesses generate enormous revenue per employee without needing proportionately larger payrolls. When a firm scales globally on code, brand rights, or automated logistics, productivity jumps sharply — and the residual profit flows straight to equity holders and executives paid in stock.',
        'Yet workers are not completely excluded; consumers also capture part of productivity as falling quality-adjusted prices (consider computers, televisions, or international communications). What has weakened is the direct wage link inside the median worker’s paycheck, especially in sectors where union density declined and corporate concentration increased.',
        'The takeaway is neither anti-technology nor anti-growth. Without productivity growth, distributing a stagnant pie becomes a zero-sum battle. With it, the decisive economic question shifts from how fast we grow output to whether institutions keep typical workers attached to the gains they help create.',
      ],
      pullQuote:
        'When a company produces more per worker with fewer payroll hours, the surplus doesn’t vanish — it simply migrates from wages to balance sheets.',
      keyNumbers: [
        {
          metric: 'Capital Share Rise',
          value: '+6.2 pts',
          note: 'Shift from ~35.5% in 1980 to ~41.7% in 2024 in representative benchmark series.',
        },
        {
          metric: 'Info / Tech Wedge',
          value: '27 pts',
          note: 'Difference between cumulative output/hour growth and median wage growth.',
        },
        {
          metric: 'Mean vs. Median Channel',
          value: 'Top-Tail Skew',
          note: 'Stock-based executive pay stays counted inside “labour,” masking typical worker trends.',
        },
      ],
    },
    limitations: [
      'A growing portion of executive compensation is paid via stock options and restricted shares, which blurs the accounting boundary between labour and capital.',
      'Rising capital depreciation (shorter replacement cycles for software and digital hardware) accounts for part of the apparent rise in gross capital share.',
      'Falling quality-adjusted prices for consumer technology deliver real living-standard gains that do not appear directly inside nominal hourly wages.',
    ],
    citations: [
      {
        id: 1,
        author: 'Karabarbounis, L. & Neiman, B.',
        year: '2014',
        title: 'The Global Decline of the Labor Share',
        publication: 'Quarterly Journal of Economics, 129(1), 61–103',
      },
      {
        id: 2,
        author: 'Autor, D., Dorn, D., Katz, L., Patterson, C. & Van Reenen, J.',
        year: '2020',
        title: 'The Fall of the Labor Share and the Rise of Superstar Firms',
        publication: 'Quarterly Journal of Economics, 135(2), 645–709',
      },
    ],
    marginNotes: [
      {
        id: 'mn-wbf-1',
        anchor: 'Depreciation Note',
        title: 'Gross vs. Net Capital Share',
        body: 'Because servers and software depreciate faster than factories, economists prefer net income shares (after replacing worn-out capital) when assessing pure corporate profit.',
      },
    ],
    csvFilename: 'undercurrent_who_benefits_from_productivity.csv',
    csvHeaders: ['Year', 'Labour_Share_Pct', 'Capital_Profit_Share_Pct'],
    csvRows: [
      [1980, 64.5, 35.5],
      [1988, 62.9, 37.1],
      [1996, 61.8, 38.2],
      [2004, 59.9, 40.1],
      [2012, 58.6, 41.4],
      [2019, 58.9, 41.1],
      [2024, 58.3, 41.7],
    ],
  },
  {
    id: 'inv-12',
    slug: 'anatomy-of-a-corporate-failure',
    issueNumber: 'Investigation 019',
    category: 'Corporate Behaviour',
    title: 'The Anatomy of a Corporate Failure',
    subtitle:
      'Understanding the financial, strategic and managerial decisions that lead businesses towards collapse.',
    dek: 'Public collapses look shocking on the day creditors pull the plug, yet the autopsy rarely reveals a sudden ambush. Almost every major failure spends three to five years flashing the same balance-sheet warning signs beneath polished earnings releases.',
    authors: ['Hannah Gallagher', 'Soren Lindqvist'],
    publishedDate: 'December 2026',
    readTime: '13 min read',
    provenance: 'Illustrative Simulation',
    provenanceDetail:
      'Composite insolvency timeline modeled on recurring empirical patterns documented across historic corporate collapses (including construction, retail buyouts, and leveraged services — benchmarked as illustrative T−5 to T0 indices).',
    image: '/src/assets/images/editorial_exchange_architecture_1797645848411.jpg',
    imageCaption:
      'Fig. 0 — Before share prices fall to zero, operating cash flow almost always parts company with reported earnings.',
    keyStat: {
      value: '10–14 Qtrs',
      label: 'Typical Cash-Flow Warning Lead',
      context:
        'Average window before insolvency when operating cash conversion diverges persistently from reported EBITDA.',
    },
    researchQuestion:
      'To what extent do internal management decisions contribute to corporate failure, and how do financial pressures, changing markets and weaknesses in corporate governance determine whether a business can survive?',
    hypothesis:
      'In leveraged corporate failures, accounting profit (EBITDA/EPS) remains artificially buoyant long after underlying free cash flow turns negative, masked by working-capital stretching, acquisition accounting, and rising short-term debt maturities.',
    introduction: [
      'When a household name enters administration or files for bankruptcy, headlines almost always reach for dramatic language: sudden shock, unexpected downturn, liquidity freeze. Yet investors and forensic analysts examining the filings afterward almost never find an overnight accident. What looks sudden is usually the moment a company’s lenders finally stop believing the bridge between reported profit and actual cash.',
      'Profit is an accounting opinion shaped by timing, depreciation, and revenue assumptions. Cash in the bank is a fact. Across dozens of famous failures — from aggressive roll-up contractors to heavily leveraged retailers — the same five-stage pattern repeats: debt-fuelled expansion, slowing core cash generation, aggressive working-capital stretching (paying suppliers slower while booking revenue earlier), dividend payments financed by borrowing, and finally a sudden refinancing wall.',
      'This case study synthesizes that anatomy into a readable T−5 to T0 diagnostic timeline so readers can spot where corporate fragility actually begins long before the final press release.',
    ],
    methodology: {
      summary:
        'Event-time composite case study aligning financial ratios relative to insolvency year (T0 = collapse). Tracks reported operating profit (EBITDA margin index), actual cash conversion (Free Cash Flow / Net Income), and net leverage (Net Debt / EBITDA).',
      datasetDescription:
        'Illustrative composite dataset (indexed to T−5 baseline = 100 or % / ratio equivalents) synthesizing structural characteristics common to historic high-profile corporate insolvencies.',
      statisticalMethods: [
        'Event-study alignment (T−5 years through T0 insolvency)',
        'Accrual-gap tracking comparing accounting earnings against cash flow from operations',
        'Working-capital strain audit (days payable outstanding and supplier financing reliance)',
      ],
      variables: [
        {
          name: 'Reported EBITDA Index',
          symbol: 'EBITDA_idx',
          definition: 'Earnings before interest, taxes, depreciation, and amortization indexed to T−5 = 100.',
          source: 'Composite Insolvency Benchmark',
        },
        {
          name: 'Free Cash Flow Index',
          symbol: 'FCF_idx',
          definition: 'Actual cash remaining after operating expenses and capital expenditure, indexed to T−5 = 100.',
          source: 'Composite Insolvency Benchmark',
        },
        {
          name: 'Net Debt / EBITDA',
          symbol: 'ND / E',
          definition: 'Leverage multiple showing how many years of operating earnings are required to repay net debt.',
          source: 'Composite Insolvency Benchmark',
        },
      ],
    },
    chart: {
      id: 'chart-corporate-failure',
      figureNumber: 'Figure 1.1',
      title: 'The Five-Year Countdown to Insolvency (Composite Model)',
      subtitle:
        'Watch how reported accounting earnings stay stubbornly flat while actual cash flow collapses and debt multiples expand.',
      sourceNote:
        'Illustrative Composite Case Study modeled on recurring patterns in historical leveraged corporate failures (not a single named company).',
      provenance: 'Illustrative Simulation',
      chartType: 'line',
      yUnit: 'idx',
      yDomain: [-30, 120],
      controls: {
        label: 'Diagnostic View',
        options: [
          { id: 'earnings_vs_cash', label: 'Reported Profit vs. Cash Flow' },
          { id: 'leverage_creep', label: 'Debt Multiple & Supplier Days' },
        ],
      },
      datasetsByControl: {
        earnings_vs_cash: {
          callout:
            'By T−2 years, reported EBITDA sits comfortably at 92 (down just 8% from peak) — yet actual Free Cash Flow has already dropped to 18 and flips negative before creditors pull credit lines.',
          series: [
            { key: 'ebitda', label: 'Reported EBITDA Index (T−5 = 100)', color: '#141312' },
            { key: 'freeCash', label: 'Actual Free Cash Flow Index (T−5 = 100)', color: '#A62626' },
          ],
          points: [
            { x: 'T−5 Yrs', values: { ebitda: 100, freeCash: 100 } },
            { x: 'T−4 Yrs', values: { ebitda: 104, freeCash: 82 } },
            { x: 'T−3 Yrs', values: { ebitda: 99, freeCash: 54 }, annotation: 'Early divergence' },
            { x: 'T−2 Yrs', values: { ebitda: 92, freeCash: 18 } },
            { x: 'T−1 Yr', values: { ebitda: 74, freeCash: -19 }, annotation: 'Dividend maintained' },
            { x: 'T0', values: { ebitda: 28, freeCash: -26 }, annotation: 'Refinancing wall' },
          ],
        },
        leverage_creep: {
          callout:
            'As core cash dries up, firms routinely stretch supplier payment terms (Days Payable rising from 45 to 96 days) while Net Debt climbs steadily relative to earnings.',
          series: [
            { key: 'dpoDays', label: 'Days Payable to Suppliers (Days)', color: '#5B6B73' },
            { key: 'debtIdx', label: 'Net Debt / EBITDA (×10 Scale)', color: '#A62626' },
          ],
          points: [
            { x: 'T−5 Yrs', values: { dpoDays: 45, debtIdx: 24 } },
            { x: 'T−4 Yrs', values: { dpoDays: 52, debtIdx: 31 } },
            { x: 'T−3 Yrs', values: { dpoDays: 63, debtIdx: 42 } },
            { x: 'T−2 Yrs', values: { dpoDays: 78, debtIdx: 58 } },
            { x: 'T−1 Yr', values: { dpoDays: 96, debtIdx: 84 } },
            { x: 'T0', values: { dpoDays: 112, debtIdx: 114 } },
          ],
        },
      },
    },
    findings: {
      headline: 'Companies rarely die from a lack of reported profit — they die from a lack of cash.',
      paragraphs: [
        'Stage one begins with confidence. Strong past performance encourages management to finance acquisitions or expansion with debt, betting that future cash flows will effortlessly cover interest. Because debt interest is tax-deductible and avoids diluting shareholders, leverage magnifies returns during calm markets.',
        'Stage two is the quiet split between earnings and cash. Revenue may be booked early on long-term contracts, goodwill builds up on the balance sheet, and routine costs are classified as “exceptional” adjustments. On the surface, EBITDA looks steady. Underneath, the cash actually clearing the bank account shrinks each quarter.',
        'Stage three creates the fatal illusion: management stretches supplier payments to 90 or 120 days (using reverse-factoring supply-chain finance) to temporarily prop up cash balances, while continuing to pay dividends so equity investors assume everything is fine. The company is effectively borrowing from both banks and suppliers just to stay upright.',
        'When a single contract goes wrong, interest rates rise, or trade-credit insurers cut coverage, the hidden structure snaps. Lenders refuse to roll over short-term debt, suppliers demand cash upfront, and a firm that looked profitable on paper six months earlier enters insolvency in a matter of weeks.',
      ],
      pullQuote:
        'Profit is an opinion constructed inside a spreadsheet. Cash is a fact checked at the bank.',
      keyNumbers: [
        {
          metric: 'EBITDA Illusion at T−2',
          value: '92 vs. 18',
          note: 'Reported earnings barely dipped while actual free cash flow fell over 80%.',
        },
        {
          metric: 'Supplier Stretch',
          value: '45 → 112 days',
          note: 'Late supplier payments act as hidden short-term debt before collapse.',
        },
        {
          metric: 'Leverage Threshold',
          value: '> 5.5×',
          note: 'Net Debt / EBITDA rarely stays sustainable when cash conversion deteriorates.',
        },
      ],
    },
    limitations: [
      'This composite model depicts recurring failure mechanics in leveraged firms; fraud-led collapses or sudden regulatory bans can shorten the timeline dramatically.',
      'Not every company with negative free cash flow is failing — fast-growing, asset-heavy firms often invest deliberately in expansion while holding strong equity buffers and long-dated debt.',
      'Figures in Figure 1.1 represent an illustrative composite benchmark rather than one specific audited corporation.',
    ],
    citations: [
      {
        id: 1,
        author: 'Altman, E. I.',
        year: '1968',
        title: 'Financial Ratios, Discriminant Analysis and the Prediction of Corporate Bankruptcy',
        publication: 'Journal of Finance, 23(4), 589–609',
      },
      {
        id: 2,
        author: 'UK House of Commons BEIS & Work and Pensions Committees',
        year: '2018',
        title: 'Carillion: Second Joint Report on Governance, Cash Flow and Auditing',
        publication: 'Parliamentary Inquiry Archive',
      },
    ],
    marginNotes: [
      {
        id: 'mn-acf-1',
        anchor: 'Reverse Factoring',
        title: 'Disguising Debt as Payables',
        body: 'Supply-chain finance lets banks pay suppliers early while the company repays the bank later — economically similar to a short-term loan, yet historically buried inside trade payables.',
      },
    ],
    csvFilename: 'undercurrent_sim_corporate_failure_timeline.csv',
    csvHeaders: ['Event_Year', 'Reported_EBITDA_Idx', 'Free_Cash_Flow_Idx', 'Supplier_DPO_Days', 'Net_Debt_EBITDA_Ratio'],
    csvRows: [
      ['T-5 Yrs', 100, 100, 45, 2.4],
      ['T-4 Yrs', 104, 82, 52, 3.1],
      ['T-3 Yrs', 99, 54, 63, 4.2],
      ['T-2 Yrs', 92, 18, 78, 5.8],
      ['T-1 Yr', 74, -19, 96, 8.4],
      ['T0 Collapse', 28, -26, 112, 11.4],
    ],
  },
  {
    id: 'inv-13',
    slug: 'when-numbers-lie-accounting-reporting',
    issueNumber: 'Investigation 020',
    category: 'Financial Markets',
    title: 'When Numbers Lie',
    subtitle:
      'An investigation into financial statement manipulation, misleading accounting information and the consequences of corporate misrepresentation.',
    dek: 'Accounting is supposed to be the language of business. Yet between GAAP earnings, “Adjusted EBITDA,” recurring one-off charges, and timing choices, headline numbers can tell a wildly flattering story without breaking a single rule.',
    authors: ['Elena Lindqvist', 'Daniel Cho'],
    publishedDate: 'December 2026',
    readTime: '11 min read',
    provenance: 'Public Data',
    provenanceDetail:
      'Synthesized from S&P 500 non-GAAP vs. GAAP reporting spread research (Calcbench, FactSet, SEC comment-letter themes) illustrating typical legal earnings adjustments.',
    image: '/src/assets/images/macro_fingerprint_redacted_ledger_1798203918708.jpg',
    imageCaption:
      'Fig. 0 — Redacted footnotes and non-GAAP reconciliations often conceal the gap between audited earnings and headline press releases.',
    keyStat: {
      value: '+21% to +35%',
      label: 'Typical Non-GAAP Uplift',
      context:
        'Representative spread between management-highlighted “adjusted” earnings and audited statutory GAAP profit in high-adjustment sectors.',
    },
    researchQuestion:
      'To what extent can financial statement manipulation distort the perceived performance of a business, and how do failures in accounting oversight affect the decisions of investors and other stakeholders?',
    hypothesis:
      'Discretionary non-GAAP exclusions (stock-based compensation, restructuring charges, amortization add-backs) and aggressive revenue timing create a persistent upward bias in headline earnings relative to statutory accounting profits.',
    introduction: [
      'Most people assume accounting works like arithmetic: money comes in, bills go out, and whatever remains is profit. If two accountants audit the same business, surely they must reach the same bottom line. In practice, financial reporting looks far more like translation than arithmetic — accurate in parts, heavily interpretive in others.',
      'Companies routinely publish two parallel scorecards on earnings day. The audited statutory figure (GAAP or IFRS) sits in the fine print of the filing, governed by strict accounting rules. Above it, in the headline of the press release, sits “Adjusted Earnings” or “Adjusted EBITDA” — a custom figure crafted by management that strips out expenses deemed inconvenient, non-cash, or “one-time.”',
      'None of this requires outright fraud. Every adjustment can be fully legal and disclosed in a reconciliation table on page nine. Yet the gulf between headline numbers and audited reality matters enormously when investors, lenders, and employees make decisions off the first number they see.',
    ],
    methodology: {
      summary:
        'Reconciliation audit breaking down the percentage bridge between audited GAAP net income and management “Adjusted” profit across major adjustment categories observed in corporate filings.',
      datasetDescription:
        'Representative benchmark bridge illustrating common S&P 500 / large-cap non-GAAP adjustments synthesized from public accounting research and regulatory reconciliation reviews.',
      statisticalMethods: [
        'Waterfall bridge decomposition from statutory net income to adjusted operating earnings',
        'Recurrence frequency check measuring how often “one-time” restructuring charges appear across 5 consecutive years',
        'Stock-based compensation dilution test contrasting cash-flow impact against real shareholder ownership loss',
      ],
      variables: [
        {
          name: 'GAAP Net Income',
          symbol: 'NI_GAAP',
          definition: 'Statutory audited bottom-line profit after all mandatory accounting expenses, taxes, and write-downs.',
          source: 'Statutory SEC / IFRS Filings',
        },
        {
          name: 'Non-GAAP Adjusted Earnings',
          symbol: 'NI_adj',
          definition: 'Management-defined earnings excluding selected costs such as stock compensation, restructuring, or acquisition amortization.',
          source: 'Earnings Releases / Reconciliations',
        },
        {
          name: 'Earnings Quality Ratio',
          symbol: 'OCF / NI',
          definition: 'Operating cash flow divided by reported net income. Ratios persistently below 0.85 signal heavy non-cash accruals.',
          source: 'Financial Statement Analysis',
        },
      ],
    },
    chart: {
      id: 'chart-numbers-lie',
      figureNumber: 'Figure 1.1',
      title: 'How $100 of Audited Profit Becomes $134 “Adjusted”',
      subtitle:
        'Compare the bridge of legal add-backs used to lift headline earnings against the historical gap between GAAP and Non-GAAP EPS benchmarks.',
      sourceNote:
        'Source: Representative benchmark bridge modeled on S&P 500 non-GAAP reconciliation disclosures (Calcbench / SEC reporting studies).',
      provenance: 'Public Data',
      chartType: 'bar',
      yUnit: 'idx',
      yDomain: [0, 145],
      controls: {
        label: 'Reporting Lens',
        options: [
          { id: 'earnings_bridge', label: 'GAAP → Adjusted Bridge ($)' },
          { id: 'recurring_oneoffs', label: 'Annual Spread Index (GAAP = 100)' },
        ],
      },
      datasetsByControl: {
        earnings_bridge: {
          callout:
            'Starting from $100 of audited GAAP profit, three standard add-backs — stock-based compensation (+$16), “one-time” restructuring (+$9), and acquisition amortization (+$9) — push headline profit up 34%.',
          series: [
            { key: 'value', label: 'Profit Index ($ per $100 Audited GAAP)', color: '#141312' },
          ],
          points: [
            { x: 'Audited GAAP', values: { value: 100 } },
            { x: '+ Stock Comp', values: { value: 116 } },
            { x: '+ “One-Time” Costs', values: { value: 125 }, annotation: 'Often repeats yearly' },
            { x: '+ Acq. Amort.', values: { value: 134 }, annotation: 'Headline figure' },
          ],
        },
        recurring_oneoffs: {
          callout:
            'During economic downturns and tech-spending resets, the gap between management’s adjusted EPS and audited GAAP EPS widens sharply — masking the full hit to shareholders.',
          series: [
            { key: 'gaapIdx', label: 'Statutory GAAP Earnings (= 100)', color: '#5B6B73' },
            { key: 'adjIdx', label: 'Adjusted Non-GAAP Headline', color: '#A62626' },
          ],
          points: [
            { x: '2018', values: { gaapIdx: 100, adjIdx: 118 } },
            { x: '2019', values: { gaapIdx: 100, adjIdx: 117 } },
            { x: '2020', values: { gaapIdx: 100, adjIdx: 132 }, annotation: 'Downturn spread' },
            { x: '2022', values: { gaapIdx: 100, adjIdx: 126 } },
            { x: '2024', values: { gaapIdx: 100, adjIdx: 123 } },
          ],
        },
      },
    },
    findings: {
      headline: 'The most misleading numbers in finance are completely legal.',
      paragraphs: [
        'Stock-based compensation is the single largest legal distortion in modern earnings reports. Because issuing shares to employees does not take cash out of the bank account immediately, companies routinely add it back when computing Adjusted EBITDA. Yet paying engineers with equity rather than cash is undeniably a real cost — it dilutes existing shareholders’ ownership stake just as surely as a cash expense reduces cash.',
        'Second come “one-time” restructuring charges. A genuine factory flood or one-off regulatory fine reasonably belongs outside core operating trends. Trouble starts when a corporation books “non-recurring” layoffs, store closures, or integration fees for four or five consecutive years. When bad news is excluded every year while good news is kept inside, adjusted profit measures a permanently sunlit parallel universe.',
        'Third is timing discretion. Recognizing multi-year software revenue slightly earlier, stretching depreciation schedules over more years, or capitalizing routine software maintenance onto the balance sheet can each boost this year’s profit without generating a single extra dollar from customers. Charlie Munger famously joked about EBITDA being “bullshit earnings” — precisely because depreciation (replacing worn-out trucks, servers, and buildings) is a real economic cost.',
        'The antidote for any reader is remarkably simple: read the reconciliation table backwards. Check how often “one-time” expenses recur, subtract stock compensation back out, and compare reported net income against actual operating cash flow. Where the numbers diverge year after year, the footnotes are telling a truer story than the headline.',
      ],
      pullQuote:
        'When a company excludes “one-time” restructuring costs for five straight years, the cost isn’t unusual — only the label is.',
      keyNumbers: [
        {
          metric: 'Non-GAAP Gap (Peak)',
          value: '+32%',
          note: 'Spread between adjusted EPS and statutory GAAP widens sharply in downturns.',
        },
        {
          metric: 'Stock Comp Add-Back',
          value: '~16 pts',
          note: 'Representative share of the GAAP-to-adjusted earnings bridge in equity-heavy firms.',
        },
        {
          metric: 'Cash-Flow Red Flag',
          value: 'OCF / NI < 0.85',
          note: 'Persistent cash shortfall relative to reported profit warrants footnote inspection.',
        },
      ],
    },
    limitations: [
      'Non-GAAP metrics are not inherently deceptive: separating genuine one-time legal settlements or non-cash currency swings can help analysts forecast ongoing operations.',
      'Benchmark spreads shown here are illustrative cross-market averages; utility, banking, and software sectors exhibit very different adjustment profiles.',
      'Statutory GAAP itself requires estimates (such as loan-loss reserves and pension assumptions), meaning no single profit figure captures absolute truth.',
    ],
    citations: [
      {
        id: 1,
        author: 'Black, D. E., Christensen, T. E., Ciesielski, J. T. & Whipple, B. C.',
        year: '2018',
        title: 'Non-GAAP Reporting: Evidence from Academia and Current Practice',
        publication: 'Journal of Business Finance & Accounting, 45(3–4), 259–294',
      },
      {
        id: 2,
        author: 'U.S. Securities and Exchange Commission (SEC)',
        year: '2022',
        title: 'Non-GAAP Financial Measures: Compliance & Disclosure Interpretations',
        publication: 'SEC Division of Corporation Finance',
      },
    ],
    marginNotes: [
      {
        id: 'mn-wnl-1',
        anchor: 'Goodhart’s Rule in Earnings',
        title: 'Why Metrics Warp',
        body: 'When executive bonuses tie directly to “Adjusted EPS” rather than statutory GAAP profit or free cash flow, managers face strong financial incentives to classify recurring costs as unusual.',
      },
    ],
    csvFilename: 'undercurrent_when_numbers_lie_non_gaap_bridge.csv',
    csvHeaders: ['Year', 'GAAP_Baseline_Idx', 'Adjusted_Non_GAAP_Idx', 'Spread_Pct'],
    csvRows: [
      [2018, 100, 118, 18],
      [2019, 100, 117, 17],
      [2020, 100, 132, 32],
      [2022, 100, 126, 26],
      [2024, 100, 123, 23],
    ],
  },
];
