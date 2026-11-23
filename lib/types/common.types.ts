export interface User {
  id: string;
  fullName: string;
  email: string;
  roleId: string;
  departmentId?: string;
  avatarUrl?: string;
}

/** Nested pagination meta matching Stage 3 API contract. */
export interface PaginationMeta {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

/** @deprecated Prefer PaginatedResponse with nested pagination. */
export interface LegacyPaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface OptionItem {
  id: string;
  label: string;
  meta?: Record<string, unknown>;
}

export interface OptionsResponse {
  items: OptionItem[];
}

export interface ListQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface ApiError {
  detail: string;
  extra?: Record<string, unknown>;
}
