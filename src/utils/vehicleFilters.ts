import type { ListingType, VehicleFilters, VehicleSort } from '@/src/types/api';

const SORTS: VehicleSort[] = [
  'newest',
  'price_asc',
  'price_desc',
  'year_asc',
  'year_desc',
  'mileage_asc',
  'mileage_desc',
];

export type BrowseFilterState = {
  q: string;
  make_id: string;
  model_id: string;
  emirate: string;
  city: string;
  year_min: string;
  year_max: string;
  price_min: string;
  price_max: string;
  mileage_min: string;
  mileage_max: string;
  transmission: string;
  fuel_type: string;
  body_type: string;
  colour: string;
  listing_type: ListingType | 'all';
  sort: VehicleSort;
};

export const emptyBrowseFilters = (): BrowseFilterState => ({
  q: '',
  make_id: '',
  model_id: '',
  emirate: '',
  city: '',
  year_min: '',
  year_max: '',
  price_min: '',
  price_max: '',
  mileage_min: '',
  mileage_max: '',
  transmission: '',
  fuel_type: '',
  body_type: '',
  colour: '',
  listing_type: 'all',
  sort: 'newest',
});

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** Parse Expo Router search params into browse filter state. */
export function filtersFromParams(
  params: Record<string, string | string[] | undefined>,
): BrowseFilterState {
  const listing = firstParam(params.listing_type);
  const sortRaw = firstParam(params.sort) as VehicleSort;
  return {
    q: firstParam(params.q),
    make_id: firstParam(params.make_id),
    model_id: firstParam(params.model_id),
    emirate: firstParam(params.emirate),
    city: firstParam(params.city),
    year_min: firstParam(params.year_min),
    year_max: firstParam(params.year_max),
    price_min: firstParam(params.price_min),
    price_max: firstParam(params.price_max),
    mileage_min: firstParam(params.mileage_min),
    mileage_max: firstParam(params.mileage_max),
    transmission: firstParam(params.transmission),
    fuel_type: firstParam(params.fuel_type),
    body_type: firstParam(params.body_type),
    colour: firstParam(params.colour),
    listing_type:
      listing === 'private' || listing === 'dealer' ? listing : 'all',
    sort: SORTS.includes(sortRaw) ? sortRaw : 'newest',
  };
}

export function filtersToQueryRecord(
  state: BrowseFilterState,
): Record<string, string> {
  const out: Record<string, string> = {};
  const entries: [keyof BrowseFilterState, string][] = [
    ['q', state.q],
    ['make_id', state.make_id],
    ['model_id', state.model_id],
    ['emirate', state.emirate],
    ['city', state.city],
    ['year_min', state.year_min],
    ['year_max', state.year_max],
    ['price_min', state.price_min],
    ['price_max', state.price_max],
    ['mileage_min', state.mileage_min],
    ['mileage_max', state.mileage_max],
    ['transmission', state.transmission],
    ['fuel_type', state.fuel_type],
    ['body_type', state.body_type],
    ['colour', state.colour],
  ];
  for (const [key, value] of entries) {
    if (value) out[key] = value;
  }
  if (state.listing_type !== 'all') out.listing_type = state.listing_type;
  if (state.sort && state.sort !== 'newest') out.sort = state.sort;
  return out;
}

export function toVehicleFilters(
  state: BrowseFilterState,
  page?: number,
  limit = 12,
): VehicleFilters {
  const num = (v: string) => (v ? Number(v) : undefined);
  return {
    q: state.q || undefined,
    make_id: state.make_id || undefined,
    model_id: state.model_id || undefined,
    emirate: state.emirate || undefined,
    city: state.city || undefined,
    year_min: num(state.year_min),
    year_max: num(state.year_max),
    price_min: num(state.price_min),
    price_max: num(state.price_max),
    mileage_min: num(state.mileage_min),
    mileage_max: num(state.mileage_max),
    transmission: state.transmission || undefined,
    fuel_type: state.fuel_type || undefined,
    body_type: state.body_type || undefined,
    colour: state.colour || undefined,
    listing_type: state.listing_type === 'all' ? undefined : state.listing_type,
    sort: state.sort,
    page,
    limit,
  };
}

export function browseQueryString(state: BrowseFilterState): string {
  const params = new URLSearchParams(filtersToQueryRecord(state));
  const s = params.toString();
  return s ? `?${s}` : '';
}

export const TRANSMISSION_OPTIONS = [
  { value: 'automatic', labelKey: 'filters.automatic' },
  { value: 'manual', labelKey: 'filters.manual' },
  { value: 'cvt', labelKey: 'filters.cvt' },
  { value: 'other', labelKey: 'filters.other' },
] as const;

export const FUEL_OPTIONS = [
  { value: 'petrol', labelKey: 'filters.petrol' },
  { value: 'diesel', labelKey: 'filters.diesel' },
  { value: 'hybrid', labelKey: 'filters.hybrid' },
  { value: 'electric', labelKey: 'filters.electric' },
  { value: 'plugin_hybrid', labelKey: 'filters.pluginHybrid' },
  { value: 'other', labelKey: 'filters.other' },
] as const;

export const BODY_OPTIONS = [
  { value: 'sedan', labelKey: 'filters.sedan' },
  { value: 'suv', labelKey: 'filters.suv' },
  { value: 'coupe', labelKey: 'filters.coupe' },
  { value: 'hatchback', labelKey: 'filters.hatchback' },
  { value: 'pickup', labelKey: 'filters.pickup' },
  { value: 'van', labelKey: 'filters.van' },
  { value: 'other', labelKey: 'filters.other' },
] as const;

export const SORT_OPTIONS: { value: VehicleSort; labelKey: string }[] = [
  { value: 'newest', labelKey: 'browse.newest' },
  { value: 'price_asc', labelKey: 'browse.priceAsc' },
  { value: 'price_desc', labelKey: 'browse.priceDesc' },
  { value: 'year_desc', labelKey: 'browse.yearDesc' },
  { value: 'year_asc', labelKey: 'browse.yearAsc' },
  { value: 'mileage_asc', labelKey: 'browse.mileageAsc' },
  { value: 'mileage_desc', labelKey: 'browse.mileageDesc' },
];
