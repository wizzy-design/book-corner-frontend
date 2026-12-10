import type {
  Book,
  BooksApiResponse,
  SingleBookApiResponse,
  BookLookupApiResponse,
  CreateBookPayload,
} from "@/models/book";
import type { Tag, TagsApiResponse } from "@/models/tag";
import type {
  QuizQuestionsApiResponse,
  QuizRecommendApiResponse,
  QuizRecommendationItem,
  QuizRecommendPayload,
} from "@/models/quiz";
import type {
  Order,
  OrderStatus,
  OrdersApiResponse,
  SingleOrderApiResponse,
  CreateOrderPayload,
} from "@/models/order";
import type {
  HealthApiResponse,
  AdminLoginResponse,
  ApiErrorResponse,
} from "@/models/api";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://book-corner-api.onrender.com";
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(
    message: string,
    code: string = "internal_error",
    status: number = 500,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url =
    typeof window !== "undefined"
      ? `/api/backend${normalizedPath}`
      : `${API_BASE_URL}${normalizedPath}`;
  const headers: Record<string, string> = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorCode = "internal_error";
    let errorMessage = `Request failed with status ${res.status}`;

    try {
      const errJson = (await res.json()) as ApiErrorResponse;
      if (errJson?.error) {
        errorCode = errJson.error.code || errorCode;
        errorMessage = errJson.error.message || errorMessage;
      }
    } catch {
      // Response body was not valid JSON
    }

    throw new ApiError(errorMessage, errorCode, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }

  const text = await res.text();
  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}

// ==========================================
// Public Storefront Endpoints
// ==========================================

export async function getHealth(): Promise<HealthApiResponse> {
  return request<HealthApiResponse>("/health", { cache: "no-store" });
}

export interface GetBooksParams {
  query?: string;
  genre?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export async function getBooks(
  params: GetBooksParams = {},
): Promise<BooksApiResponse> {
  const searchParams = new URLSearchParams();
  if (params.query) searchParams.set("query", params.query);
  if (params.genre) searchParams.set("genre", params.genre);
  if (params.tag) searchParams.set("tag", params.tag);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());

  const qs = searchParams.toString();
  const path = qs ? `/books?${qs}` : "/books";

  return request<BooksApiResponse>(path, {
    next: { revalidate: 30, tags: ["books"] },
  });
}

export async function getBookById(id: number | string): Promise<Book> {
  const response = await request<SingleBookApiResponse>(`/books/${id}`, {
    next: { revalidate: 60, tags: ["books", `book-${id}`] },
  });
  return response.data;
}

export async function getTags(): Promise<Tag[]> {
  const response = await request<TagsApiResponse>("/tags", {
    next: { revalidate: 300, tags: ["tags"] },
  });
  return response.data ?? [];
}

export async function getQuizQuestions(): Promise<QuizQuestionsApiResponse> {
  return request<QuizQuestionsApiResponse>("/quiz/questions", {
    next: { revalidate: 300 },
  });
}

export async function submitQuizRecommendation(
  payload: QuizRecommendPayload,
): Promise<QuizRecommendationItem[]> {
  const response = await request<QuizRecommendApiResponse>("/quiz/recommend", {
    method: "POST",
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const rawItems = Array.isArray(response.data) ? response.data : [];
  return rawItems
    .map((item): QuizRecommendationItem | null => {
      if ("book" in item && item.book) {
        return { book: item.book, score: item.score };
      }
      if ("id" in item && "title" in item) {
        return { book: item as Book };
      }
      return null;
    })
    .filter((item): item is QuizRecommendationItem => item !== null);
}

function unwrapOrder(response: SingleOrderApiResponse | Order): Order {
  if ("data" in response && response.data) {
    return response.data;
  }
  if ("order" in response && response.order) {
    return response.order;
  }
  if ("id" in response && typeof response.id === "number") {
    return response as Order;
  }
  throw new ApiError(
    "Invalid order response from server.",
    "invalid_response",
    500,
  );
}

export async function placeOrder(payload: CreateOrderPayload): Promise<Order> {
  const response = await request<SingleOrderApiResponse>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const baseOrder = unwrapOrder(response);
  const checkoutUrl =
    baseOrder.checkout_url ??
    response.checkout_url ??
    baseOrder.authorization_url ??
    response.authorization_url ??
    baseOrder.payment_url ??
    response.payment_url;

  return {
    ...baseOrder,
    ...(checkoutUrl
      ? { checkout_url: checkoutUrl, authorization_url: checkoutUrl }
      : {}),
  };
}

export async function verifyOrderPayment(
  id: number | string,
  reference?: string,
): Promise<Order> {
  const qs = reference ? `?reference=${encodeURIComponent(reference)}` : "";
  const response = await request<SingleOrderApiResponse | Order>(
    `/orders/${id}/verify${qs}`,
    {
      cache: "no-store",
    },
  );
  return unwrapOrder(response);
}

// ==========================================
// Admin Endpoints
// ==========================================

export async function adminLogin(
  email: string,
  password: string,
): Promise<AdminLoginResponse> {
  return request<AdminLoginResponse>("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function adminGetBooks(
  page: number = 1,
  limit: number = 12,
  token: string,
): Promise<BooksApiResponse> {
  return request<BooksApiResponse>(
    `/admin/books?page=${page}&limit=${limit}`,
    { cache: "no-store" },
    token,
  );
}

export async function adminLookupBook(
  q: string,
  token: string,
): Promise<BookLookupApiResponse> {
  return request<BookLookupApiResponse>(
    `/admin/books/lookup?q=${encodeURIComponent(q)}`,
    { cache: "no-store" },
    token,
  );
}

export async function adminCreateBook(
  payload: CreateBookPayload,
  token: string,
): Promise<SingleBookApiResponse> {
  return request<SingleBookApiResponse>(
    "/admin/books",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    token,
  );
}

export async function adminUpdateBook(
  id: number,
  payload: CreateBookPayload,
  token: string,
): Promise<SingleBookApiResponse> {
  return request<SingleBookApiResponse>(
    `/admin/books/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    token,
  );
}

export async function adminToggleBookStatus(
  id: number,
  status: "published" | "draft",
  token: string,
): Promise<{ message?: string }> {
  return request<{ message?: string }>(
    `/admin/books/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    token,
  );
}

export async function adminDeleteBook(
  id: number,
  token: string,
): Promise<{ message: string }> {
  return request<{ message: string }>(
    `/admin/books/${id}`,
    {
      method: "DELETE",
    },
    token,
  );
}

export async function adminCreateTag(
  name: string,
  token: string,
): Promise<{ data: Tag }> {
  return request<{ data: Tag }>(
    "/admin/tags",
    {
      method: "POST",
      body: JSON.stringify({ name }),
    },
    token,
  );
}

export async function adminReplaceBookTags(
  bookId: number,
  tagIds: number[],
  token: string,
): Promise<{ message?: string }> {
  return request<{ message?: string }>(
    `/admin/books/${bookId}/tags`,
    {
      method: "PUT",
      body: JSON.stringify({ tag_ids: tagIds }),
    },
    token,
  );
}

export interface AdminGetOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus | string;
}

export async function adminGetOrders(
  params: AdminGetOrdersParams = {},
  token: string,
): Promise<OrdersApiResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.status) searchParams.set("status", params.status);

  const qs = searchParams.toString();
  const path = qs ? `/admin/orders?${qs}` : "/admin/orders";
  return request<OrdersApiResponse>(path, { cache: "no-store" }, token);
}

export async function adminGetOrderById(
  id: number | string,
  token: string,
): Promise<Order> {
  const response = await request<SingleOrderApiResponse | Order>(
    `/admin/orders/${id}`,
    { cache: "no-store" },
    token,
  );
  return unwrapOrder(response);
}

export async function adminUpdateOrderStatus(
  id: number | string,
  status: OrderStatus,
  token: string,
): Promise<Order> {
  const response = await request<SingleOrderApiResponse | Order>(
    `/admin/orders/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    token,
  );
  return unwrapOrder(response);
}
