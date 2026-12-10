export type OrderStatus =
  | "pending"
  | "confirmed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id?: number;
  order_id?: number;
  book_id: number;
  book_title?: string;
  quantity: number;
  unit_price?: number;
}

export interface Order {
  id: number;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  note?: string;
  status: OrderStatus;
  payment_status: "pending" | "paid" | "failed" | string;
  payment_method: "pay_on_delivery" | "paystack" | string;
  total: number;
  created_at: string;
  items: OrderItem[];
  authorization_url?: string;
  payment_url?: string;
  checkout_url?: string;
  payment_reference?: string;
  reference?: string;
}

export interface SingleOrderApiResponse {
  data?: Order;
  order?: Order;
  authorization_url?: string;
  payment_url?: string;
  checkout_url?: string;
}

export interface OrdersApiResponse {
  data: Order[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    total_pages?: number;
  };
}

export interface CreateOrderPayload {
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  note?: string;
  payment_method: "pay_on_delivery" | "paystack" | string;
  items: {
    book_id: number;
    quantity: number;
  }[];
}
