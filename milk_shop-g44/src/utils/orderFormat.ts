import type { Order, OrderStatus, PaymentMethod } from "../types/order";

export const TIMING = {
    qrSeconds: 5,
    stepSeconds: 5,
};

export const SHIPPING_FEE = 0;

export const PAYMENT_METHODS: PaymentMethod[] = ["card", "banking", "momo"];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
    card: "Thẻ Visa / Mastercard",
    banking: "Chuyển khoản ngân hàng (QR)",
    momo: "Ví MoMo (QR)",
};

export const SHIPPING_STEPS: string[] = ["Thanh toán", "Vận chuyển", "Chờ nhận hàng", "Giao hàng thành công"];

const STATUS_BY_STEP: OrderStatus[] = ["packing", "shipping", "delivering", "delivered"];

export const STATUS_LABELS: Record<OrderStatus, string> = {
    packing: "Đã thanh toán",
    shipping: "Đang vận chuyển",
    delivering: "Chờ nhận hàng",
    delivered: "Đã giao thành công",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
    packing: "warning",
    shipping: "info",
    delivering: "primary",
    delivered: "success",
};

export function getElapsedSeconds(order: Pick<Order, "createdAt">, now: number): number {
    return Math.max(0, (now - Date.parse(order.createdAt)) / 1000);
}

export function getCompletedSteps(order: Pick<Order, "createdAt">, now: number): number {
    const elapsed = getElapsedSeconds(order, now);
    return Math.min(SHIPPING_STEPS.length, 1 + Math.floor(elapsed / TIMING.stepSeconds));
}

export function getOrderStatus(order: Pick<Order, "createdAt">, now: number): OrderStatus {
    return STATUS_BY_STEP[getCompletedSteps(order, now) - 1];
}

export function formatPrice(value: number): string {
    return value.toLocaleString("vi-VN") + "đ";
}

export function formatDate(iso: string): string {
    return new Date(iso).toLocaleString("vi-VN");
}
