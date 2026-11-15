export interface FestiveHoliday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  region: 'INDIA' | 'USA' | 'CANADA' | 'UK' | 'GLOBAL' | 'CUSTOM';
  enabled: boolean;
  promptHint?: string;
}

export const REGIONAL_FESTIVE_CATALOG: Record<string, FestiveHoliday[]> = {
  INDIA: [
    {
      id: 'diwali',
      name: 'Happy Diwali',
      date: '2026-11-08',
      region: 'INDIA',
      enabled: true,
      promptHint: 'Festival of lights: eliminating code bloat and dark technical debt, bringing clarity, celebrating new beginnings with our team and customers.',
    },
    {
      id: 'holi',
      name: 'Happy Holi',
      date: '2026-03-04',
      region: 'INDIA',
      enabled: true,
      promptHint: 'Festival of colors: refreshing our tech stack, injecting vibrancy into product iterations, celebrating team camaraderie.',
    },
    {
      id: 'independence_day_in',
      name: 'Independence Day (India)',
      date: '2026-08-15',
      region: 'INDIA',
      enabled: true,
      promptHint: 'Sovereign engineering, building high-conviction SaaS from India for the world, bootstrapping grit.',
    },
    {
      id: 'republic_day_in',
      name: 'Republic Day (India)',
      date: '2026-01-26',
      region: 'INDIA',
      enabled: true,
      promptHint: 'System architecture discipline, foundational principles over short-term hacks.',
    },
    {
      id: 'new_year_in',
      name: 'New Year',
      date: '2026-01-01',
      region: 'INDIA',
      enabled: true,
      promptHint: 'Year-end review, shipping retrospective, doubling down on Q1 velocity.',
    },
  ],
  USA: [
    {
      id: 'christmas_us',
      name: 'Merry Christmas',
      date: '2026-12-25',
      region: 'USA',
      enabled: true,
      promptHint: 'Holiday warmth and year-end gratitude to our early customers and the team that built our engine.',
    },
    {
      id: 'thanksgiving_us',
      name: 'Happy Thanksgiving',
      date: '2026-11-26',
      region: 'USA',
      enabled: true,
      promptHint: 'Radical gratitude: reflecting on our first 10 paying customers, late-night debugging, and supportive families.',
    },
    {
      id: 'fourth_of_july',
      name: '4th of July (Independence Day)',
      date: '2026-07-04',
      region: 'USA',
      enabled: true,
      promptHint: 'Founder freedom, building independent software products that stand on their own unit economics.',
    },
    {
      id: 'labor_day_us',
      name: 'Labor Day',
      date: '2026-09-07',
      region: 'USA',
      enabled: true,
      promptHint: 'Celebrating craftsmanship, engineering labor, and the builders who solve hard technical problems.',
    },
    {
      id: 'new_year_us',
      name: 'New Year',
      date: '2026-01-01',
      region: 'USA',
      enabled: true,
      promptHint: 'A clean slate: deprecating legacy complexity, executing on core roadmap priorities.',
    },
  ],
  CANADA: [
    {
      id: 'christmas_ca',
      name: 'Merry Christmas',
      date: '2026-12-25',
      region: 'CANADA',
      enabled: true,
      promptHint: 'Holiday season warmth, celebrating customer partnerships, and team achievements.',
    },
    {
      id: 'thanksgiving_ca',
      name: 'Thanksgiving (Canada)',
      date: '2026-10-12',
      region: 'CANADA',
      enabled: true,
      promptHint: 'Customer gratitude and operational resilience before winter sprints.',
    },
    {
      id: 'canada_day',
      name: 'Canada Day',
      date: '2026-07-01',
      region: 'CANADA',
      enabled: true,
      promptHint: 'Canadian tech ecosystem resilience and world-class product standards.',
    },
    {
      id: 'new_year_ca',
      name: 'New Year',
      date: '2026-01-01',
      region: 'CANADA',
      enabled: true,
      promptHint: 'Annual retrospective, strategic alignment, and velocity targets.',
    },
  ],
  UK: [
    {
      id: 'christmas_uk',
      name: 'Merry Christmas',
      date: '2026-12-25',
      region: 'UK',
      enabled: true,
      promptHint: 'Holiday reflections, celebrating client relationships and engineering dedication.',
    },
    {
      id: 'boxing_day',
      name: 'Boxing Day',
      date: '2026-12-26',
      region: 'UK',
      enabled: true,
      promptHint: 'Taking time to rest, recharge, and prepare for high-leverage annual launches.',
    },
    {
      id: 'new_year_uk',
      name: 'New Year',
      date: '2026-01-01',
      region: 'UK',
      enabled: true,
      promptHint: 'Setting crisp operational goals and pruning roadmap friction.',
    },
  ],
  GLOBAL: [
    {
      id: 'new_year_global',
      name: 'New Year',
      date: '2026-01-01',
      region: 'GLOBAL',
      enabled: true,
      promptHint: 'Year-end gratitude and global founder reflections on execution and craft.',
    },
  ],
};

export function getHolidaysForRegion(region: string): FestiveHoliday[] {
  const norm = (region || 'GLOBAL').toUpperCase();
  return REGIONAL_FESTIVE_CATALOG[norm] || REGIONAL_FESTIVE_CATALOG.GLOBAL;
}

export function buildFestivePrompt(holidayName: string, promptHint?: string): string {
  return `Special Occasion: ${holidayName}.
${promptHint || 'A thoughtful message celebrating this festive milestone.'}
Connect this festive celebration to founder authenticity, team gratitude, and customer relationships.
Do NOT write robotic marketing fluff. Speak like an executive founder sharing genuine warmth and operational gratitude.`;
}
