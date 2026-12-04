export type VipLevel = "normal" | "silver" | "gold" | "platinum" | "diamond";

export interface VipTier {
    level: VipLevel;
    name: string;
    minSpent: number;
    discountPercent: number;
    icon: string;
    color: string;
    soft: string;
}

export interface VipHistoryEntry {
    level: VipLevel;
    fromLevel: VipLevel;
    upgradedAt: string;
    totalSpent: number;
    orderId: string;
}

export interface VipInfo {
    vipLevel: VipLevel;
    vipCode: string;
    vipTotalSpent: number;
    vipDiscount: number;
    vipCreditedOrderIds: string[];
    vipHistory: VipHistoryEntry[];
}

export interface VipPricing {
    subtotal: number;
    shipping: number;
    discountPercent: number;
    discountAmount: number;
    productPaid: number;
    total: number;
}

export interface VipCodeCheck {
    valid: boolean;
    message: string;
    code?: string;
    level?: VipLevel;
    discountPercent?: number;
}

export interface VipCreditResult {
    credited: boolean;
    upgraded: boolean;
    previousLevel: VipLevel;
    newLevel: VipLevel;
    totalSpent: number;
}

export interface VipUpdatedDetail {
    userId: string;
    upgraded: boolean;
    previousLevel: VipLevel;
    newLevel: VipLevel;
}
