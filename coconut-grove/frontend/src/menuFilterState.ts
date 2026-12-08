export const diets = ['vegetarian', 'vegan', 'halal', 'gluten_free', 'dairy_free'] as const;
export const allergenNames = ['milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 'wheat', 'soy', 'sesame'] as const;
export interface MenuFilters {
  dietary: string[];
  exclude_allergens: string[];
  include_unknown_allergens: boolean;
  available_only: boolean;
  bestseller_only: boolean;
  price_min?: number;
  price_max?: number;
  spice_max?: number;
  prep_max?: number;
}
export function boundedNumber(value: string | null, maximum: number): number | undefined {
  if (!value || !/^\d+$/.test(value)) return undefined;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= maximum ? number : undefined;
}
export function rupeesToMinor(value: string): number | undefined {
  if (!/^\d{1,8}(\.\d{0,2})?$/.test(value)) return undefined;
  const [whole, fraction = ''] = value.split('.');
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return amount <= 1000000000 ? amount : undefined;
}
export function readMenuFilters(params: URLSearchParams): MenuFilters {
  return {
    dietary: [...new Set(params.getAll('dietary').filter(value => diets.some(diet => diet === value)))],
    exclude_allergens: [...new Set(params.getAll('exclude_allergens').filter(value => allergenNames.some(name => name === value)))],
    include_unknown_allergens: params.get('include_unknown_allergens') === 'true',
    available_only: params.get('available_only') === 'true',
    bestseller_only: params.get('bestseller_only') === 'true',
    price_min: boundedNumber(params.get('price_min'), 1000000000),
    price_max: boundedNumber(params.get('price_max'), 1000000000),
    spice_max: boundedNumber(params.get('spice_max'), 5),
    prep_max: boundedNumber(params.get('prep_max'), 1440),
  };
}
