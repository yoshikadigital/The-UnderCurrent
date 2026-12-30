import { NEW_RESEARCH_PAPERS } from './newPapers';
import { Investigation } from '../types';

interface StudentPaperRewrite {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  researchQuestion: string;
  keyNumbers: { metric: string; value: string; note: string }[];
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    table?: {
      title: string;
      headers: string[];
      rows: (string | number)[][];
      note?: string;
    };
  }[];
  pullQuote: string;
  takeaways: string[];
}

const REWRITES: StudentPaperRewrite[] = [
  {
    slug: 'growth-without-equality-international-comparison',
    title: 'Growth Without Equality',
    shortTitle: 'Growth Without Equality',
    subtitle: 'When a country makes more money overall, does it actually feel fairer for regular people?',
    researchQuestion: 'If a country gets richer on paper, does everyone get a bigger slice of the pie?',
    keyNumbers: [
      {
        metric: 'US vs Sweden gap',
        value: '41.8 vs 29.3',
        note: 'The US earns way more per person, but income is spread much more unevenly than in Sweden.',
      },
      {
        metric: 'South Africa top 10%',
        value: '85.6%',
        note: 'The richest 10% own most of the total wealth, while the bottom half earns only about 5.6% of income.',
      },
      {
        metric: 'China vs Brazil gap',
        value: '36.0 vs 50.3',
        note: 'Both earn roughly similar money per person, yet Brazil has a much bigger rich-poor gap.',
      },
    ],
    sections: [
      {
        id: 'big-question',
        heading: 'The big question',
        paragraphs: [
          'On the news, you hear about GDP all the time. GDP is basically the total price tag of everything a country makes and sells in a year. When GDP goes up, people usually say the economy is doing great.',
          'Here is the catch: a bigger pie does not tell you how the slices are cut. Imagine a class of 30 students where one person suddenly gets a million dollars. The class average shoots up to over $33,000 per student—even though 29 kids still have $0.',
          'To test whether rich countries are actually fairer, I compared six very different countries: Sweden, the United States, China, Brazil, South Africa, and India.',
        ],
      },
      {
        id: 'how-we-measure',
        heading: 'Three ways to score a country',
        paragraphs: [
          'Looking at just one number can trick you. So I paired three simple measurements side by side.',
        ],
        bullets: [
          'GDP per person takes the whole country’s output and divides it evenly by everyone living there. It shows the average, not what a typical family takes home.',
          'The Gini index is a fairness score from 0 to 100. Zero means everyone earns the exact same amount. 100 means one person gets everything.',
          'Top 10% vs bottom 50% shows how much money goes to the richest tenth compared to the poorer half of the population.',
        ],
        table: {
          title: 'Six countries side by side',
          headers: ['Country', 'GDP per person', 'Gini score', 'Top 10% income', 'Bottom 50% income'],
          rows: [
            ['Sweden', '$63,133', '29.3', '28.6%', '25.4%'],
            ['United States', '$90,027', '41.8', '46.8%', '13.4%'],
            ['China', '$13,862', '36.0', '43.0%', 'Not listed'],
            ['Brazil', '$10,713', '50.3', '59.1%', '9.3%'],
            ['South Africa', '$6,600', '54.1', '66.3%', '5.6%'],
            ['India*', '$2,670', '25.5*', '58.0%', '15.0%'],
          ],
          note: '*India measures spending instead of income, which makes the Gini score look smaller than it really is.',
        },
      },
      {
        id: 'what-stands-out',
        heading: 'What surprised me most',
        paragraphs: [
          'First, compare the United States and Sweden. The US makes nearly $27,000 more per person, yet Sweden’s income is much more evenly shared. Taxes, free public services, and stronger worker protections change how the money lands.',
          'Second, compare China and Brazil. Their average earnings are only about $3,100 apart, yet Brazil’s inequality score is over 14 points worse. Two countries can look similar on an average chart and still feel completely different to live in.',
          'Third, look closely at India. Its score of 25.5 sounds even fairer than Sweden—until you check the fine print. India tracked what people spend instead of what they earn. Lower-income families spend almost every dollar they make, while rich families save the extra money. Counting only spending hides a lot of the gap.',
        ],
      },
      {
        id: 'watch-outs',
        heading: 'Things to keep in mind',
        paragraphs: [
          'No country report is perfect. Different countries collect surveys in slightly different years, and very rich people do not always report every asset they own.',
          'Also, money is not the whole story—things like clean water, safe streets, schools, and health care make a huge difference in real life even when they do not show up as cash in your bank account.',
        ],
      },
    ],
    pullQuote: 'Growth tells me how much a country makes. Fairness tells me who actually gets to keep it.',
    takeaways: [
      'Always check the average alongside the gap—one big number can hide a huge split.',
      'Income (what you earn) and wealth (what you own, like houses or stocks) grow at totally different speeds.',
      'Read the footnote before comparing two scores, especially if they measure different things.',
    ],
  },
  {
    slug: 'psychology-of-a-discount',
    title: 'The Psychology of a Discount',
    shortTitle: 'The Psychology of a Discount',
    subtitle: 'Why “30% off $100” feels like a huge win while a plain “$70” sticker barely gets a second look.',
    researchQuestion: 'Why does my brain love fake deals more than just getting a fair everyday price?',
    keyNumbers: [
      {
        metric: 'Sale sticker boost',
        value: '+38%',
        note: 'Crossing out a higher original price often pushes far more shoppers to click buy.',
      },
      {
        metric: 'The $100 rule',
        value: '% vs $',
        note: 'Under $100, percent-off sounds bigger. Over $100, dollar-off sounds bigger.',
      },
      {
        metric: 'Plain tag regret',
        value: 'Low',
        note: 'When stores switched to simple “always low” prices, many shoppers felt bored and bought less.',
      },
    ],
    sections: [
      {
        id: 'price-trick',
        heading: 'The hoodie experiment',
        paragraphs: [
          'Picture walking past two stores selling the exact same hoodie. Store A hangs a plain tag that says $70. Store B writes $100, crosses it out in red marker, and slaps “30% OFF — $70!” right next to it.',
          'Logically, both hoodies cost the exact same amount of money. Yet way more people walk out of Store B feeling like they just beat the system.',
          'That feeling has a real name: anchoring. The first number your eyes see ($100) becomes the anchor in your brain. So $70 stops feeling like losing seventy bucks—it starts feeling like winning thirty.',
        ],
      },
      {
        id: 'how-stores-do-it',
        heading: 'Four tricks stores use every day',
        paragraphs: [
          'Once you notice price anchors, you start seeing them everywhere—on sneaker apps, food delivery menus, and big weekend sales.',
        ],
        bullets: [
          'Strikethrough prices show a big “was” price right above the real price, even if almost nobody ever paid the high number.',
          'Countdown timers rush your brain so you stop asking, “Do I actually need this?” and start worrying, “What if I miss out?”',
          'Percentage vs dollar framing uses whichever number looks larger: “25% off a $40 shirt” sounds bigger than “$10 off,” while “$200 off a $1,000 laptop” beats “20% off.”',
          'Bundle deals make you add extra snacks or accessories just to unlock “free” shipping.',
        ],
      },
      {
        id: 'smart-move',
        heading: 'How to beat the sale tag',
        paragraphs: [
          'The easiest habit is to cover the old crossed-out price with your thumb and ask one question: would I still buy this if it had never been on sale?',
          'If the answer is no, you are not saving $30. You are just spending $70 you were planning to keep.',
        ],
      },
    ],
    pullQuote: 'A discount only saves you money if you were already going to buy the item at full price.',
    takeaways: [
      'Your brain judges prices by comparing them to the first number it sees.',
      'A countdown clock is designed to turn off careful thinking.',
      'Cover the “was” price—only the final price actually leaves your wallet.',
    ],
  },
  {
    slug: 'price-of-being-poor-household-economics',
    title: 'The Price of Being Poor',
    shortTitle: 'The Price of Being Poor',
    subtitle: 'Why running low on cash actually makes everyday life cost more per unit, per month, and per mistake.',
    researchQuestion: 'How can the exact same things end up costing more money when you have less of it?',
    keyNumbers: [
      {
        metric: 'Bulk vs small pack',
        value: '+35%',
        note: 'Buying single rolls or tiny boxes costs much more per ounce than buying giant bulk packs.',
      },
      {
        metric: 'Overdraft fee sting',
        value: '$35',
        note: 'One $4 coffee mistake when your balance is $1 can trigger a huge penalty fee.',
      },
      {
        metric: 'Cash buffer gap',
        value: '0 days',
        note: 'Without savings, one flat tire or sick day turns into high-interest debt fast.',
      },
    ],
    sections: [
      {
        id: 'the-boot-story',
        heading: 'The shoe problem',
        paragraphs: [
          'Imagine you need work shoes. A tough pair that lasts three years costs $120. A cheap pair that falls apart in six months costs $35. If you only have $40 in your pocket today, you have to buy the $35 pair.',
          'Over three years, the person with $120 up front spends $120 once. The person with less cash buys six cheap pairs and pays $210—almost double—just for not having enough money on day one.',
          'People call this the “poverty tax.” Nobody writes it on a receipt as a tax, yet it shows up everywhere from groceries to banking.',
        ],
      },
      {
        id: 'where-extra-costs-hide',
        heading: 'Where the extra cost shows up',
        paragraphs: [
          'Buying in bulk is a huge money saver—if you have a car, storage space, and $60 to spend at once. If you walk home with one paycheck at a time, you end up paying way more per ounce.',
        ],
        bullets: [
          'Small packs at corner stores charge more per ounce than warehouse clubs.',
          'Late fees and overdraft fees punish low balances while accounts with extra cash get free perks.',
          'Older cars and cheap appliances break more often and cost more in repairs and electricity.',
          'High-interest short-term loans fill the gap when a family misses even one paycheck.',
        ],
      },
      {
        id: 'why-it-matters',
        heading: 'Why budgeting alone cannot fix it',
        paragraphs: [
          'People sometimes say, “Just stop buying snacks and save up.” Saving helps a lot when you already have breathing room. When rent, bus fare, and groceries take every single dollar, small extra fees snowball faster than anyone can clip coupons.',
        ],
      },
    ],
    pullQuote: 'Being broke is expensive because you keep paying extra for not having a safety cushion.',
    takeaways: [
      'Lower upfront prices often cost more over time when things wear out fast.',
      'Fees hit hardest when your bank account is already close to zero.',
      'Having even a small emergency fund stops tiny surprises from turning into giant bills.',
    ],
  },
  {
    slug: 'who-benefits-from-productivity-quantitative',
    title: 'Who Benefits from Productivity?',
    shortTitle: 'Who Benefits from Productivity?',
    subtitle: 'When workers make way more stuff per hour than before, where does all the extra money go?',
    researchQuestion: 'If people get twice as fast at their jobs using better tools, do their paychecks double too?',
    keyNumbers: [
      {
        metric: 'More output',
        value: 'Up fast',
        note: 'Computers, software, and smarter workflows let each worker produce way more per hour.',
      },
      {
        metric: 'Typical pay',
        value: 'Slower',
        note: 'Hourly wages grew much more slowly than total company output over recent decades.',
      },
      {
        metric: 'Big winner',
        value: 'Owners',
        note: 'A bigger share of profits flowed to company owners and shareholders instead of paychecks.',
      },
    ],
    sections: [
      {
        id: 'lemonade-example',
        heading: 'The lemonade stand test',
        paragraphs: [
          'Suppose you run a lemonade stand and make 10 cups an hour by squeezing lemons by hand. Then someone gives you an electric juicer, and suddenly you make 40 cups an hour—four times as much!',
          'That jump is called productivity: getting more done in the same amount of time. For a long time, people assumed that if workers helped a company make twice as much, workers would naturally earn twice as much too.',
          'When economists looked at real data over the past few decades, they noticed something weird. Output kept climbing steadily upward, while regular worker pay mostly crawled sideways.',
        ],
      },
      {
        id: 'where-money-went',
        heading: 'Where did the extra cash go?',
        paragraphs: [
          'Money does not just vanish into thin air. When a company earns more from every hour of work, the extra money gets split between a few main places.',
        ],
        bullets: [
          'Shareholders and owners take home higher profits and rising stock prices.',
          'Top executives often receive bonuses tied directly to company stock performance.',
          'Health insurance and other non-cash benefits eat up a bigger chunk of worker costs.',
          'Machines and software licenses cost money to buy and upgrade.',
        ],
      },
      {
        id: 'big-picture',
        heading: 'What this means for future jobs',
        paragraphs: [
          'Learning to use new tools matters, especially as AI and automation make workers even faster. Still, who gets paid the extra money depends just as much on who owns the tools and how much bargaining power workers have.',
        ],
      },
    ],
    pullQuote: 'Working smarter makes a bigger pie—it does not automatically decide who takes it home.',
    takeaways: [
      'Productivity means making more output per hour, not just working longer hours.',
      'Over recent decades, company output rose much faster than typical worker pay.',
      'Bargaining power and ownership decide how extra profits get split up.',
    ],
  },
  {
    slug: 'anatomy-of-a-corporate-failure',
    title: 'The Anatomy of a Corporate Failure',
    shortTitle: 'The Anatomy of a Corporate Failure',
    subtitle: 'Giant companies rarely blow up overnight—almost every collapse leaves loud clues months ahead.',
    researchQuestion: 'Why do huge, famous businesses suddenly crash when everything looked fine on the outside?',
    keyNumbers: [
      {
        metric: 'Early warning',
        value: 'Cash flow',
        note: 'Companies can report fake-looking profits while quietly running out of real cash.',
      },
      {
        metric: 'Debt squeeze',
        value: 'High risk',
        note: 'Borrowing tons of money works great during booms, then crushes firms when sales dip.',
      },
      {
        metric: 'Common trap',
        value: 'Groupthink',
        note: 'Leaders often silence bad news until the problem is too big to fix.',
      },
    ],
    sections: [
      {
        id: 'slow-leak',
        heading: 'A slow leak, not a lightning bolt',
        paragraphs: [
          'When a famous store closes or a billion-dollar startup collapses, headlines act like nobody saw it coming. Usually, the real crash started years earlier with a string of small shortcuts.',
          'Think of it like ignoring a dripping faucet in a wall. On day one, the paint looks totally dry. Six months later, the ceiling falls down all at once. People only notice the day it falls.',
        ],
      },
      {
        id: 'five-red-flags',
        heading: 'Five warning signs before a crash',
        paragraphs: [
          'Almost every famous corporate failure follows the same handful of red flags.',
        ],
        bullets: [
          'Borrowing too much money to grow fast before proving customers actually stick around.',
          'Bragging about “adjusted” profits while real cash in the bank keeps shrinking.',
          'Refusing to change when competitors offer something faster, cheaper, or simpler.',
          'Punishing employees who speak up about bugs, safety issues, or shrinking sales.',
          'Switching bosses or auditors right before major financial reports are due.',
        ],
      },
      {
        id: 'lesson',
        heading: 'The everyday takeaway',
        paragraphs: [
          'Big shiny ads and confident speeches are cheap. Real health shows up in boring places: steady customers, manageable debt, real cash coming in, and leaders who admit mistakes early instead of hiding them.',
        ],
      },
    ],
    pullQuote: 'Most companies do not crash because of one disaster—they crash because nobody fixed the small leaks.',
    takeaways: [
      'A company can look rich on social media while quietly running out of cash.',
      'Debt magnifies both good times and bad times.',
      'Bad news gets more expensive the longer leaders try to hide it.',
    ],
  },
  {
    slug: 'when-numbers-lie-accounting-reporting',
    title: 'When Numbers Lie',
    shortTitle: 'When Numbers Lie',
    subtitle: 'How two people can look at the exact same data and tell completely opposite stories without breaking a rule.',
    researchQuestion: 'How do charts, percentages, and “adjusted” numbers bend the truth?',
    keyNumbers: [
      {
        metric: 'Zoomed Y-axis',
        value: 'Fake cliff',
        note: 'Starting a bar chart at 90 instead of 0 makes a tiny 2% bump look like a giant rocket.',
      },
      {
        metric: 'Cherry-picked date',
        value: 'Spin',
        note: 'Choosing just the right start month can make a losing trend look like a win.',
      },
      {
        metric: 'Adjusted stats',
        value: 'Filtered',
        note: 'Removing “one-time” losses makes results look smoother than what really happened.',
      },
    ],
    sections: [
      {
        id: 'same-facts',
        heading: 'Truth without the full truth',
        paragraphs: [
          'You do not have to invent fake numbers to mislead someone. Often, all it takes is cropping a graph, picking a clever starting date, or leaving out an annoying expense.',
          'Imagine your grades go from 88% to 90%. If you plot a graph starting at 0%, it looks like a tiny, steady step up. If you start the graph at 87%, the line looks like you just became a genius overnight. Both graphs use real facts—one just exaggerates the story.',
        ],
      },
      {
        id: 'common-tricks',
        heading: 'Four tricks to spot instantly',
        paragraphs: [
          'Once you learn to spot sneaky framing, you will never look at a headline chart the same way again.',
        ],
        bullets: [
          'Cut-off vertical axes shrink or stretch differences depending on how dramatic the maker wants it to look.',
          'Percent vs raw count swaps big percentages on tiny groups (“sales doubled!” when they went from 1 hoodie to 2).',
          'Missing context quotes a scary number without comparing it to the size of the population or past years.',
          '“One-time” exclusions conveniently ignore bad quarters while always keeping good luck in the headline.',
        ],
      },
      {
        id: 'quick-check',
        heading: 'Your 10-second BS detector',
        paragraphs: [
          'Whenever someone shows you an unbelievable chart, ask three quick questions: Where does the bottom of the graph start? What timeframe did they pick? And what got left out of the calculation?',
        ],
      },
    ],
    pullQuote: 'Numbers do not lie by themselves—people lie by choosing which frame to put around them.',
    takeaways: [
      'Always check if a bar chart starts at zero.',
      'Doubling from 1 to 2 is still a 100% jump—check the actual starting number.',
      'Ask what was left out before trusting any “adjusted” headline metric.',
    ],
  },
];

export const STUDENT_PAPERS: Investigation[] = REWRITES.map((rw) => {
  const base = NEW_RESEARCH_PAPERS.find((p) => p.slug === rw.slug)!;
  return {
    ...base,
    title: rw.title,
    subtitle: rw.subtitle,
    dek: rw.subtitle,
    researchQuestion: rw.researchQuestion,
    keyStat: {
      value: rw.keyNumbers[0].value,
      label: rw.keyNumbers[0].metric,
      context: rw.keyNumbers[0].note,
    },
    introduction: rw.sections[0].paragraphs,
    findings: {
      headline: rw.pullQuote,
      paragraphs: rw.sections.slice(1).flatMap((s) => s.paragraphs),
      pullQuote: rw.pullQuote,
      keyNumbers: rw.keyNumbers,
    },
    limitations: rw.takeaways,
    marginNotes: [],
    image: undefined,
    imageCaption: undefined,
  };
});

export interface StudentSectionBlock {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    title: string;
    headers: string[];
    rows: (string | number)[][];
    note?: string;
  };
}

export const STUDENT_SECTIONS_BY_SLUG: Record<string, StudentSectionBlock[]> = Object.fromEntries(
  REWRITES.map((rw) => [rw.slug, rw.sections])
);
