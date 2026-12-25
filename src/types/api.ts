export type Locale = 'en' | 'ar';
export type UserRole = 'buyer' | 'seller' | 'dealer' | 'admin';
export type ListingType = 'private' | 'dealer';
export type VehicleSort =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'year_asc'
  | 'year_desc'
  | 'mileage_asc'
  | 'mileage_desc';

export type Transmission = 'automatic' | 'manual' | 'cvt' | 'other';
export type FuelType =
  | 'petrol'
  | 'diesel'
  | 'hybrid'
  | 'electric'
  | 'plugin_hybrid'
  | 'other';

export interface ApiErrorField {
  field?: string;
  message: string;
}

export interface ApiSuccess<T = unknown> {
  success: true;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiFailure {
  success: false;
  message: string;
  errors?: ApiErrorField[] | null;
}

export type ApiEnvelope<T = unknown> = ApiSuccess<T> | ApiFailure;

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface HealthResponse {
  success: boolean;
  message: string;
  tagline?: string;
  timestamp?: string;
  database?: {
    connected: boolean;
    error?: string;
  };
}

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  role: UserRole;
  preferred_locale?: Locale;
  city?: string | null;
  emirate?: string | null;
  is_active?: boolean;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role?: 'buyer' | 'seller' | 'dealer';
  preferred_locale?: Locale;
  city?: string;
  emirate?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Make {
  id: string;
  name: string;
  name_ar?: string | null;
  slug?: string;
}

export interface Model {
  id: string;
  make_id: string;
  name: string;
  name_ar?: string | null;
  slug?: string;
}

export interface VehiclePhoto {
  id: string;
  url: string;
  sort_order?: number;
  is_primary?: boolean;
  thumbnail_url?: string | null;
}

export interface Vehicle {
  id: string;
  slug: string;
  title?: string | null;
  title_ar?: string | null;
  description?: string | null;
  description_ar?: string | null;
  make_id: string;
  model_id: string;
  make?: Make | string | null;
  model?: Model | string | null;
  year: number;
  price_aed: number;
  mileage_km: number;
  emirate: string;
  city?: string | null;
  trim?: string | null;
  colour?: string | null;
  colour_ar?: string | null;
  transmission?: Transmission | null;
  fuel_type?: FuelType | null;
  body_type?: string | null;
  regional_specs?: string | null;
  steering?: string | null;
  vehicle_type?: string | null;
  specifications?: Record<string, unknown> | null;
  doors?: number | null;
  seats?: number | null;
  engine_size?: string | null;
  horsepower?: number | null;
  vin?: string | null;
  accident_history?: boolean | null;
  accident_details?: string | null;
  service_history?: boolean | null;
  service_history_details?: string | null;
  warranty?: boolean | null;
  warranty_details?: string | null;
  outstanding_finance?: boolean | null;
  finance_details?: string | null;
  listing_type: ListingType;
  status?: string;
  photos?: VehiclePhoto[];
  primary_photo_url?: string | null;
  /** Listing owner — present on public vehicle payloads from the API. */
  seller_id?: string | null;
  seller?: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    phone?: string | null;
    city?: string | null;
    emirate?: string | null;
    role?: UserRole;
  } | null;
  dealer_profile_id?: string | null;
  dealer?: DealerProfile | null;
  created_at?: string;
  expires_at?: string | null;
}

export interface VehicleDraft {
  make_id: string;
  model_id: string;
  year: number;
  price_aed: number;
  mileage_km: number;
  emirate: string;
  city?: string;
  trim?: string;
  colour?: string;
  colour_ar?: string;
  transmission?: Transmission;
  fuel_type?: FuelType;
  body_type?: string;
  regional_specs?: string;
  steering?: string;
  vehicle_type?: string;
  doors?: number;
  seats?: number;
  engine_size?: string;
  horsepower?: number;
  vin?: string;
  accident_history?: boolean;
  accident_details?: string;
  service_history?: boolean;
  service_history_details?: string;
  warranty?: boolean;
  warranty_details?: string;
  outstanding_finance?: boolean;
  finance_details?: string;
  description?: string;
  description_ar?: string;
  title?: string;
  title_ar?: string;
  listing_type?: ListingType;
  specifications?: Record<string, unknown>;
}

export interface VehicleFilters {
  make_id?: string;
  model_id?: string;
  listing_type?: ListingType;
  emirate?: string;
  city?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  mileage_min?: number;
  mileage_max?: number;
  transmission?: string;
  fuel_type?: string;
  body_type?: string;
  colour?: string;
  regional_specs?: string;
  steering?: string;
  vehicle_type?: string;
  dealer_profile_id?: string;
  q?: string;
  sort?: VehicleSort;
  page?: number;
  limit?: number;
}

export interface DealerProfile {
  id: string;
  slug?: string;
  business_name: string;
  business_name_ar?: string | null;
  description?: string | null;
  logo_url?: string | null;
  cover_image_url?: string | null;
  city?: string | null;
  emirate?: string | null;
  phone?: string | null;
  verified?: boolean;
  featured?: boolean;
}

export interface DealerPackage {
  id: string;
  name: string;
  price_aed: number;
  description?: string | null;
}

export interface WantedPost {
  id: string;
  title?: string;
  make_id?: string | null;
  model_id?: string | null;
  year_min?: number | null;
  year_max?: number | null;
  price_max?: number | null;
  emirate?: string | null;
  notes?: string | null;
  status?: string;
  expires_at?: string | null;
}

export interface FaqItem {
  id: string;
  question: string;
  question_ar?: string | null;
  answer: string;
  answer_ar?: string | null;
  category?: string | null;
  /** Live API field — prefer `question` after normalize. */
  question_en?: string | null;
  /** Live API field — prefer `answer` after normalize. */
  answer_en?: string | null;
}

export interface CmsPage {
  slug: string;
  title: string;
  title_ar?: string | null;
  body: string;
  body_ar?: string | null;
  /** Live API field — prefer `title` after normalize. */
  title_en?: string | null;
  /** Live API field — prefer `body` after normalize. */
  content_en?: string | null;
  content_ar?: string | null;
}

export interface FavoriteRow {
  id: string;
  vehicle_id?: string;
  vehicle?: Vehicle | null;
  created_at?: string;
}

export interface ChatParticipant {
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface ChatConversation {
  id: string;
  vehicle_id?: string | null;
  vehicle?: (Pick<
    Vehicle,
    'id' | 'slug' | 'title' | 'title_ar' | 'year' | 'primary_photo_url' | 'make' | 'model' | 'trim'
  > & { slug?: string }) | null;
  unread_count?: number;
  last_message?: string | null;
  updated_at?: string;
  other_user?: ChatParticipant | null;
  participants?: ChatParticipant[];
}

export interface ChatMessage {
  id: string;
  body?: string | null;
  message?: string | null;
  sender_id?: string | null;
  user_id?: string | null;
  created_at?: string | null;
  is_mine?: boolean;
}

export interface ChatThread extends ChatConversation {
  messages?: ChatMessage[];
}

export interface PaymentRecord {
  id: string;
  amount_aed?: number;
  status?: string;
  purpose?: string;
  created_at?: string;
  vehicle_id?: string | null;
  user_id?: string | null;
}

export interface AdminDashboard {
  users_total?: number;
  users_active?: number;
  listings_total?: number;
  listings_pending?: number;
  listings_active?: number;
  dealers_total?: number;
  dealers_unverified?: number;
  payments_total?: number;
  payments_completed?: number;
  reports_open?: number;
  contact_unread?: number;
  [key: string]: number | string | undefined;
}

export type AdminReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export interface AdminReport {
  id: string;
  vehicle_id?: string | null;
  reason?: string | null;
  details?: string | null;
  status?: AdminReportStatus | string;
  admin_notes?: string | null;
  created_at?: string;
  reporter?: ChatParticipant | null;
}

export interface AdminContactMessage {
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message?: string | null;
  created_at?: string;
  is_read?: boolean;
}

export class ApiClientError extends Error {
  status: number;
  errors?: ApiErrorField[] | null;
  code?: string;

  constructor(
    message: string,
    status: number,
    errors?: ApiErrorField[] | null,
    code?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
    this.code = code;
  }
}
