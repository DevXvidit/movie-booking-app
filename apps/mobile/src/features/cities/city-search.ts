import type { City, CustomerCity } from '@movie-booking/shared';

const oldNames: Record<string, string> = {
  ahmednagar: 'ahilyanagar',
  allahabad: 'prayagraj',
  aurangabad: 'chhatrapati-sambhajinagar',
  bangalore: 'bengaluru',
  baroda: 'vadodara',
  belgaum: 'belagavi',
  bombay: 'mumbai',
  calcutta: 'kolkata',
  calicut: 'kozhikode',
  cochin: 'kochi',
  gurgaon: 'gurugram',
  hubli: 'hubballi',
  madras: 'chennai',
  mangalore: 'mangaluru',
  mysore: 'mysuru',
  pondicherry: 'puducherry',
  trichy: 'tiruchirappalli',
  trivandrum: 'thiruvananthapuram',
  vizag: 'visakhapatnam',
};

const POPULAR_CITIES = 4;

export const popularCities = (cities: CustomerCity[]) =>
  cities
    .filter(({ hasCinemas }) => hasCinemas)
    .sort((a, b) => b.cinemaCount - a.cinemaCount)
    .slice(0, POPULAR_CITIES);

export const openCitiesFirst = (cities: CustomerCity[]) => [
  ...cities.filter(({ hasCinemas }) => hasCinemas),
  ...cities.filter(({ hasCinemas }) => !hasCinemas),
];

export function searchCities<T extends City>(cities: T[], text: string): T[] {
  const query = text.trim().toLowerCase();
  if (!query) return cities;
  const renamed = Object.entries(oldNames).flatMap(([oldName, slug]) => (oldName.startsWith(query) ? [slug] : []));
  const rank = ({ name, slug, state }: T) => {
    if (name.toLowerCase().startsWith(query) || renamed.includes(slug)) return 0;
    if (name.toLowerCase().includes(query)) return 1;
    return state.toLowerCase().startsWith(query) ? 2 : 3;
  };
  return cities.filter((city) => rank(city) < 3).sort((a, b) => rank(a) - rank(b));
}
