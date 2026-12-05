export type PaymentMethod = "card" | "banking" | "momo";

export type OrderStatus = "packing" | "shipping" | "delivering" | "delivered";

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface Order {
    id: string;
    userId: string;
    createdAt: string;
    items: OrderItem[];
    subtotal?: number;
    discountPercent?: number;
    discountAmount?: number;
    vipCode?: string;
    shipping?: number;
    productPaid?: number;
    total: number;
    fullName: string;
    phone: string;
    address: string;
    payment: PaymentMethod;
}

export type NewOrderInput = Omit<Order, "id" | "createdAt">;
