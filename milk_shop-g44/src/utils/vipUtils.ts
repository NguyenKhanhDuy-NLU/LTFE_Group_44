import type { VipLevel, VipPricing, VipTier } from "../types";

export const VIP_TIERS: VipTier[] = [
    { level: "normal", name: "Thường", minSpent: 0, discountPercent: 0, icon: "bi-person-heart", color: "#5b8db8", soft: "#eaf3fb" },
    { level: "silver", name: "Silver", minSpent: 1000000, discountPercent: 3, icon: "bi-award", color: "#7d8a98", soft: "#eef1f4" },
    { level: "gold", name: "Gold", minSpent: 2000000, discountPercent: 5, icon: "bi-trophy", color: "#d49a14", soft: "#fdf5e1" },
    { level: "platinum", name: "Platinum", minSpent: 5000000, discountPercent: 8, icon: "bi-stars", color: "#2f9cba", soft: "#e4f5f9" },
    { level: "diamond", name: "Diamond", minSpent: 10000000, discountPercent: 10, icon: "bi-gem", color: "#7260e6", soft: "#eeebfd" },
];

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function getTier(level: VipLevel): VipTier {
    return VIP_TIERS.find((tier) => tier.level === level) || VIP_TIERS[0];
}

export function isVipLevel(value: unknown): value is VipLevel {
    return VIP_TIERS.some((tier) => tier.level === value);
}

export function getLevelBySpent(totalSpent: number): VipLevel {
    let result: VipLevel = "normal";
    for (const tier of VIP_TIERS) {
        if (totalSpent >= tier.minSpent) result = tier.level;
    }
    return result;
}

function levelIndex(level: VipLevel): number {
    return VIP_TIERS.findIndex((tier) => tier.level === level);
}

export function resolveLevel(storedLevel: VipLevel, totalSpent: number): VipLevel {
    const bySpent = getLevelBySpent(totalSpent);
    return levelIndex(bySpent) > levelIndex(storedLevel) ? bySpent : storedLevel;
}

export function getNextTier(level: VipLevel): VipTier | null {
    const index = levelIndex(level);
    return index >= 0 && index < VIP_TIERS.length - 1 ? VIP_TIERS[index + 1] : null;
}

export function getProgressPercent(level: VipLevel, totalSpent: number): number {
    const next = getNextTier(level);
    if (!next) return 100;
    const current = getTier(level);
    const range = next.minSpent - current.minSpent;
    const done = totalSpent - current.minSpent;
    return Math.max(0, Math.min(100, Math.round((done / range) * 100)));
}

export function getRemainingToNext(level: VipLevel, totalSpent: number): number {
    const next = getNextTier(level);
    return next ? Math.max(0, next.minSpent - totalSpent) : 0;
}

export function generateVipCode(): string {
    let suffix = "";
    for (let i = 0; i < 6; i++) {
        suffix += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    }
    return "VIP-" + suffix;
}

export function normalizeVipCode(code: string): string {
    return code.trim().toUpperCase();
}


export function calculateVipPricing(subtotal: number, shipping: number, discountPercent: number): VipPricing {
    const safeSubtotal = Math.max(0, subtotal);
    const safeShipping = Math.max(0, shipping);
    const percent = Math.max(0, discountPercent);
    const discountAmount = Math.round((safeSubtotal * percent) / 100);
    const productPaid = safeSubtotal - discountAmount;
    return {
        subtotal: safeSubtotal,
        shipping: safeShipping,
        discountPercent: percent,
        discountAmount,
        productPaid,
        total: productPaid + safeShipping,
    };
}

export function formatVipDate(iso: string): string {
    const date = new Date(iso);
    return isNaN(date.getTime()) ? "" : date.toLocaleString("vi-VN");
}
