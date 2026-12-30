import collageEquality from '../assets/images/collage_equality_1798535651871.jpg';
import collageDiscount from '../assets/images/collage_discount_1798535654673.jpg';
import collagePoor from '../assets/images/collage_poor_1798535653204.jpg';
import collageProductivity from '../assets/images/collage_productivity_1798535654450.jpg';
import collageFailure from '../assets/images/collage_failure_1798535655894.jpg';
import collageNumbersLie from '../assets/images/collage_numbers_lie_1798535654639.jpg';
import collageDecoupling from '../assets/images/collage_decoupling_1798535716209.jpg';
import collageIndexConc from '../assets/images/collage_index_conc_1798535715767.jpg';
import collageHousing from '../assets/images/collage_housing_1798535717936.jpg';
import collageTrade from '../assets/images/collage_trade_1798535717309.jpg';
import collageBuybacks from '../assets/images/collage_buybacks_1798535717764.jpg';
import collageInertia from '../assets/images/collage_inertia_1798535717523.jpg';
import collageShrinkflation from '../assets/images/collage_shrinkflation_1798535720010.jpg';

export interface PaperCollageMeta {
  coverArt: string;
  secondaryArt: string;
  secondaryCaption: string;
  headlineTop: string;
  headlineBottom: string;
  crossedLabel: string;
  scribbleNote: string;
  bottomStamp: string;
  accentColor: '#D92D20' | '#1E5AA8' | '#D49A00';
}

export const USER_HALFTONE_PLATES = {
  surrealNewsprint: '/assets/aistudio/image_a5006833.png',
  crtStackEye: '/assets/aistudio/image_300d3a62.png',
  crtChronicle: '/assets/aistudio/image_80997e3d.png',
  stickerSheet: '/assets/aistudio/image_fa0d1b87.png',
};

export const PAPER_COLLAGES: Record<string, PaperCollageMeta> = {
  'growth-without-equality-international-comparison': {
    coverArt: collageEquality,
    secondaryArt: USER_HALFTONE_PLATES.crtChronicle,
    secondaryCaption: 'Plate II — Headlines vs. household balance sheets across six economies.',
    headlineTop: 'GROWTH WITHOUT',
    headlineBottom: 'EQUALITY',
    crossedLabel: 'AVERAGE',
    scribbleNote: '→ WHO KEEPS IT?',
    bottomStamp: 'DISTRIBUTION',
    accentColor: '#D92D20',
  },
  'psychology-of-a-discount': {
    coverArt: collageDiscount,
    secondaryArt: USER_HALFTONE_PLATES.surrealNewsprint,
    secondaryCaption: 'Plate II — Urgency signals, anchor prices, and manufactured scarcity.',
    headlineTop: 'PSYCHOLOGY OF',
    headlineBottom: 'A DISCOUNT',
    crossedLabel: 'BARGAIN',
    scribbleNote: '→ ANCHOR TRAP!',
    bottomStamp: 'ILLUSION',
    accentColor: '#D92D20',
  },
  'price-of-being-poor-household-economics': {
    coverArt: collagePoor,
    secondaryArt: USER_HALFTONE_PLATES.crtStackEye,
    secondaryCaption: 'Plate II — Small-unit markups and late-fee compounding in low-buffer budgets.',
    headlineTop: 'THE PRICE OF',
    headlineBottom: 'BEING POOR',
    crossedLabel: 'CHEAP',
    scribbleNote: '→ COSTS MORE!',
    bottomStamp: 'POVERTY TAX',
    accentColor: '#1E5AA8',
  },
  'who-benefits-from-productivity-quantitative': {
    coverArt: collageProductivity,
    secondaryArt: USER_HALFTONE_PLATES.surrealNewsprint,
    secondaryCaption: 'Plate II — Output climbs faster than the paycheck that built it.',
    headlineTop: 'WHO BENEFITS',
    headlineBottom: 'FROM OUTPUT?',
    crossedLabel: 'EVERYONE',
    scribbleNote: '→ CHECK CAPITAL!',
    bottomStamp: 'SURPLUS',
    accentColor: '#D92D20',
  },
  'anatomy-of-a-corporate-failure': {
    coverArt: collageFailure,
    secondaryArt: USER_HALFTONE_PLATES.crtStackEye,
    secondaryCaption: 'Plate II — Warning signs buried beneath press-release optimism.',
    headlineTop: 'ANATOMY OF A',
    headlineBottom: 'FAILURE',
    crossedLabel: 'SHOCK',
    scribbleNote: '→ SLOW COLLAPSE',
    bottomStamp: 'AUTOPSY',
    accentColor: '#D92D20',
  },
  'when-numbers-lie-accounting-reporting': {
    coverArt: collageNumbersLie,
    secondaryArt: USER_HALFTONE_PLATES.crtChronicle,
    secondaryCaption: 'Plate II — Adjusted metrics vs. audited cash flow reality.',
    headlineTop: 'WHEN NUMBERS',
    headlineBottom: 'LIE',
    crossedLabel: 'FACT',
    scribbleNote: '→ READ FOOTNOTE!',
    bottomStamp: 'UNAUDITED',
    accentColor: '#D49A00',
  },
  'productivity-compensation-decoupling': {
    coverArt: collageDecoupling,
    secondaryArt: USER_HALFTONE_PLATES.surrealNewsprint,
    secondaryCaption: 'Plate II — The 1979 hinge where pay and output split tracks.',
    headlineTop: 'THE GREAT',
    headlineBottom: 'DECOUPLING',
    crossedLabel: 'LINKED',
    scribbleNote: '→ CUT IN 1979',
    bottomStamp: 'THE GAP',
    accentColor: '#D92D20',
  },
  'equity-index-concentration-passive-flows': {
    coverArt: collageIndexConc,
    secondaryArt: USER_HALFTONE_PLATES.crtStackEye,
    secondaryCaption: 'Plate II — Five hundred tickers weighted around ten giants.',
    headlineTop: 'WEIGHT OF',
    headlineBottom: 'THE TEN',
    crossedLabel: 'BROAD',
    scribbleNote: '→ TOP HEAVY!',
    bottomStamp: 'CONCENTRATED',
    accentColor: '#1E5AA8',
  },
  'metropolitan-housing-supply-elasticity': {
    coverArt: collageHousing,
    secondaryArt: USER_HALFTONE_PLATES.crtChronicle,
    secondaryCaption: 'Plate II — Credit expansion colliding with frozen zoning maps.',
    headlineTop: 'DENSITY MEETS',
    headlineBottom: 'CREDIT',
    crossedLabel: 'SHORTAGE',
    scribbleNote: '→ LOCKED LAND!',
    bottomStamp: 'HOUSING',
    accentColor: '#D92D20',
  },
  'global-trade-elasticity-slowdown': {
    coverArt: collageTrade,
    secondaryArt: USER_HALFTONE_PLATES.surrealNewsprint,
    secondaryCaption: 'Plate II — After the hyper-globalization peak, supply chains shorten.',
    headlineTop: 'SLOWING TRADE',
    headlineBottom: 'ELASTICITY',
    crossedLabel: 'GLOBAL',
    scribbleNote: '→ FRACTURED!',
    bottomStamp: 'BORDERS',
    accentColor: '#1E5AA8',
  },
  'corporate-buybacks-vs-capex-allocation': {
    coverArt: collageBuybacks,
    secondaryArt: USER_HALFTONE_PLATES.crtStackEye,
    secondaryCaption: 'Plate II — Treasury cash circulating back to shares instead of plants.',
    headlineTop: 'BUYBACKS OVER',
    headlineBottom: 'BRICKS',
    crossedLabel: 'INVEST',
    scribbleNote: '→ REPURCHASED!',
    bottomStamp: 'ALLOCATION',
    accentColor: '#D92D20',
  },
  'default-architecture-retirement-savings': {
    coverArt: collageInertia,
    secondaryArt: USER_HALFTONE_PLATES.crtChronicle,
    secondaryCaption: 'Plate II — Quiet opt-out switches beating tax incentives 3-to-1.',
    headlineTop: 'ARCHITECTURE',
    headlineBottom: 'OF INERTIA',
    crossedLabel: 'CHOICE',
    scribbleNote: '→ DEFAULT WINS',
    bottomStamp: 'NUDGE',
    accentColor: '#1E5AA8',
  },
  'left-digit-anchoring-shrinkflation-blindness': {
    coverArt: collageShrinkflation,
    secondaryArt: USER_HALFTONE_PLATES.crtStackEye,
    secondaryCaption: 'Plate II — Same wrapper, fewer ounces, unchanged headline digit.',
    headlineTop: 'THE NINE-CENT',
    headlineBottom: 'CLIFF',
    crossedLabel: 'SAME',
    scribbleNote: '→ SMALLER BOX!',
    bottomStamp: 'SHRINKFLATION',
    accentColor: '#D92D20',
  },
};

export function getPaperCollage(slug: string): PaperCollageMeta {
  return (
    PAPER_COLLAGES[slug] ??
    PAPER_COLLAGES['growth-without-equality-international-comparison']
  );
}
