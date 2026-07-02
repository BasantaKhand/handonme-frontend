import api from "@/lib/api";
import type { Book } from "@/types";

// Query parameters accepted by GET /api/books.
export interface BookQueryParams {
  search?: string;
  condition?: string;
  exchangeType?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  location?: string;
  subject?: string;
  status?: string;
  seller?: string;
}

export interface BookListResult {
  books: Book[];
  count: number;
}

// Drop empty/undefined params so we never send `?search=&condition=`.
function cleanParams(params: BookQueryParams): Record<string, string> {
  const clean: Record<string, string> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      clean[key] = String(value);
    }
  });
  return clean;
}

/**
 * GET /api/books
 * Normalizes the two possible response shapes into { books, count }:
 *  - { data: { count, books } }  (current backend)
 *  - { data: Book[] }            (older backend)
 */
export async function getBooks(
  params: BookQueryParams = {}
): Promise<BookListResult> {
  const { data } = await api.get<{ data: Book[] | BookListResult }>("/books", {
    params: cleanParams(params),
  });
  const payload = data.data;
  if (Array.isArray(payload)) {
    return { books: payload, count: payload.length };
  }
  return { books: payload?.books ?? [], count: payload?.count ?? 0 };
}

/** GET /api/books/:id — also increments the view count server-side. */
export async function getBookById(id: string): Promise<Book> {
  const { data } = await api.get<{ data: Book }>(`/books/${id}`);
  return data.data;
}

/** POST /api/books — multipart form data (fields + up to 5 photos). */
export async function createBook(formData: FormData): Promise<Book> {
  const { data } = await api.post<{ data: Book }>("/books", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

/**
 * PUT /api/books/:id — accepts either FormData (when replacing photos) or a
 * plain partial object (JSON) for field-only updates.
 */
export async function updateBook(
  id: string,
  payload: FormData | Partial<Book>
): Promise<Book> {
  const isFormData =
    typeof FormData !== "undefined" && payload instanceof FormData;
  const { data } = await api.put<{ data: Book }>(
    `/books/${id}`,
    payload,
    isFormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined
  );
  return data.data;
}

/** DELETE /api/books/:id */
export async function deleteBook(id: string): Promise<void> {
  await api.delete(`/books/${id}`);
}
