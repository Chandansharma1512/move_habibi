import type { ListingType, Vehicle, VehicleFilters, VehicleSort } from '@/src/types/api';

const SORTS: VehicleSort[] = [
  'newest',
  'price_asc',
  'price_desc',
  'year_asc',
  'year_desc',
  'mileage_asc',
  'mileage_desc',
];

export type VehicleTypeFilter = 'cars' | 'motorbikes' | 'boats' | 'commercial' | '';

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
  regional_specs: string;
  steering: string;
  vehicle_type: VehicleTypeFilter;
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
  regional_specs: '',
  steering: '',
  vehicle_type: '',
  listing_type: 'all',
  sort: 'newest',
});

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

const VEHICLE_TYPES: VehicleTypeFilter[] = ['cars', 'motorbikes', 'boats', 'commercial'];

/** Parse Expo Router search params into browse filter state. */
export function filtersFromParams(
  params: Record<string, string | string[] | undefined>,
): BrowseFilterState {
  const listing = firstParam(params.listing_type);
  const sortRaw = firstParam(params.sort) as VehicleSort;
  const typeRaw = firstParam(params.vehicle_type) as VehicleTypeFilter;
  return {
    q: firstParam(params.q),
    make_id: firstParam(params.make_id),
    model_id: firstParam(params.model_id),
    emirate: firstParam(params.emirate),
    city: '',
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
    regional_specs: firstParam(params.regional_specs),
    steering: firstParam(params.steering),
    vehicle_type: VEHICLE_TYPES.includes(typeRaw) ? typeRaw : '',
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
    ['regional_specs', state.regional_specs],
    ['steering', state.steering],
    ['vehicle_type', state.vehicle_type],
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
    regional_specs: state.regional_specs || undefined,
    steering: state.steering || undefined,
    vehicle_type: state.vehicle_type || undefined,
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

function normalizeToken(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

function vehicleTypeOf(vehicle: Vehicle): string {
  const raw = normalizeToken(vehicle.vehicle_type);
  if (raw.includes('motor')) return 'motorbikes';
  if (raw.includes('boat')) return 'boats';
  if (raw.includes('commercial')) return 'commercial';
  if (raw.includes('car') || raw.includes('suv')) return 'cars';
  return 'cars';
}

/** Client-side match for filters the listing API does not currently apply. */
export function matchesLocalFilters(vehicle: Vehicle, state: BrowseFilterState): boolean {
  if (state.vehicle_type && vehicleTypeOf(vehicle) !== state.vehicle_type) return false;
  if (state.regional_specs) {
    const specs = normalizeToken(vehicle.regional_specs);
    if (specs && specs !== normalizeToken(state.regional_specs)) return false;
    if (!specs) return false;
  }
  if (state.steering) {
    const steering = normalizeToken(vehicle.steering);
    if (!steering) return false;
    if (!steering.includes(normalizeToken(state.steering).slice(0, 3))) return false;
  }
  return true;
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

export const COLOUR_OPTIONS = [
  'Black',
  'White',
  'Silver',
  'Grey',
  'Blue',
  'Red',
  'Green',
  'Brown',
  'Beige',
  'Gold',
  'Orange',
  'Yellow',
  'Purple',
  'Burgundy',
  'Other',
] as const;

export const SPECS_OPTIONS = [
  { value: 'GCC', labelKey: 'filters.specsGcc' },
  { value: 'American', labelKey: 'filters.specsAmerican' },
  { value: 'Korean', labelKey: 'filters.specsKorean' },
  { value: 'Japanese', labelKey: 'filters.specsJapanese' },
  { value: 'Chinese', labelKey: 'filters.specsChinese' },
  { value: 'Others', labelKey: 'filters.other' },
] as const;

export const STEERING_OPTIONS = [
  { value: 'LHD', labelKey: 'filters.steeringLhd' },
  { value: 'RHD', labelKey: 'filters.steeringRhd' },
] as const;

export const VEHICLE_TYPE_OPTIONS = [
  { value: 'cars', labelKey: 'filters.typeCars' },
  { value: 'motorbikes', labelKey: 'filters.typeMotorbikes' },
  { value: 'boats', labelKey: 'filters.typeBoats' },
  { value: 'commercial', labelKey: 'filters.typeCommercial' },
] as const;

const CURRENT_YEAR = new Date().getFullYear();

export const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR + 1 - 1989 }, (_, i) => {
  const y = String(CURRENT_YEAR + 1 - i);
  return { value: y, label: y };
});

export const SORT_OPTIONS: { value: VehicleSort; labelKey: string }[] = [
  { value: 'newest', labelKey: 'browse.newest' },
  { value: 'price_asc', labelKey: 'browse.priceAsc' },
  { value: 'price_desc', labelKey: 'browse.priceDesc' },
  { value: 'year_desc', labelKey: 'browse.yearDesc' },
  { value: 'year_asc', labelKey: 'browse.yearAsc' },
  { value: 'mileage_asc', labelKey: 'browse.mileageAsc' },
  { value: 'mileage_desc', labelKey: 'browse.mileageDesc' },
];
