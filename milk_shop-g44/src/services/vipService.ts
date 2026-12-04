import type {
    PublicUser,
    User,
    VipCodeCheck,
    VipCreditResult,
    VipHistoryEntry,
    VipInfo,
    VipUpdatedDetail,
} from "../types";
import {
    generateVipCode,
    getLevelBySpent,
    getTier,
    isVipLevel,
    normalizeVipCode,
    resolveLevel,
} from "../utils/vipUtils";

const API_URL = "http://localhost:3001";
const SERVER_ERROR = "Không kết nối được JSON Server, hãy kiểm tra (npm run api)";
export const VIP_UPDATED_EVENT = "milkshop:vip-updated";

async function request(path: string, init?: RequestInit): Promise<Response> {
    try {
        return await fetch(API_URL + path, init);
    } catch {
        throw new Error(SERVER_ERROR);
    }
}

async function getUserById(userId: string): Promise<User> {
    const response = await request("/users/" + encodeURIComponent(userId));
    if (!response.ok) {
        throw new Error(response.status === 404 ? "Không tìm thấy tài khoản" : SERVER_ERROR);
    }
    return (await response.json()) as User;
}

async function patchUser(userId: string, data: Partial<VipInfo>): Promise<User> {
    const response = await request("/users/" + encodeURIComponent(userId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        throw new Error("Không thể cập nhật thông tin VIP, hãy kiểm tra JSON Server (npm run api)");
    }
    return (await response.json()) as User;
}

async function findUsersByVipCode(code: string): Promise<User[]> {
    const response = await request("/users?vipCode=" + encodeURIComponent(code));
    if (!response.ok) {
        throw new Error(SERVER_ERROR);
    }
    const users: User[] = await response.json();
    return users.filter((user) => user.vipCode === code);
}

export async function generateUniqueVipCode(): Promise<string> {
    for (let attempt = 0; attempt < 15; attempt++) {
        const code = generateVipCode();
        if ((await findUsersByVipCode(code)).length === 0) return code;
    }
    throw new Error("Không thể tạo mã VIP duy nhất, vui lòng thử lại");
}

export async function createDefaultVipInfo(): Promise<VipInfo> {
    return {
        vipLevel: "normal",
        vipCode: await generateUniqueVipCode(),
        vipTotalSpent: 0,
        vipDiscount: 0,
        vipCreditedOrderIds: [],
        vipHistory: [],
    };
}

export function stripPassword(user: User): PublicUser {
    const copy: Partial<User> = { ...user };
    delete copy.password;
    return { ...copy, id: String(user.id) } as PublicUser;
}

function isVipComplete(user: User): boolean {
    return (
        isVipLevel(user.vipLevel) &&
        typeof user.vipCode === "string" &&
        user.vipCode !== "" &&
        typeof user.vipTotalSpent === "number" &&
        typeof user.vipDiscount === "number" &&
        Array.isArray(user.vipCreditedOrderIds) &&
        Array.isArray(user.vipHistory)
    );
}

const ensuring = new Map<string, Promise<User>>();

export function ensureVipForUser(user: User): Promise<User> {
    const userId = String(user.id);
    const running = ensuring.get(userId);
    if (running) return running;
    const task = (async () => {
        let current = user;
        if (isVipComplete(current)) return current;
        current = await getUserById(userId);
        if (isVipComplete(current)) return current;
        const level = resolveLevel(isVipLevel(current.vipLevel) ? current.vipLevel : "normal", current.vipTotalSpent || 0);
        const patch: VipInfo = {
            vipLevel: level,
            vipCode: current.vipCode ? current.vipCode : await generateUniqueVipCode(),
            vipTotalSpent: typeof current.vipTotalSpent === "number" ? current.vipTotalSpent : 0,
            vipDiscount: getTier(level).discountPercent,
            vipCreditedOrderIds: Array.isArray(current.vipCreditedOrderIds) ? current.vipCreditedOrderIds : [],
            vipHistory: Array.isArray(current.vipHistory) ? current.vipHistory : [],
        };
        return patchUser(userId, patch);
    })();
    ensuring.set(userId, task);
    const cleanup = () => {
        ensuring.delete(userId);
    };
    task.then(cleanup, cleanup);
    return task;
}

export async function fetchVipProfile(userId: string): Promise<PublicUser> {
    const user = await getUserById(userId);
    return stripPassword(await ensureVipForUser(user));
}

const crediting = new Map<string, Promise<VipCreditResult>>();


export function creditOrderToVip(userId: string, orderId: string | number, amount: number): Promise<VipCreditResult> {
    const key = userId + ":" + String(orderId);
    const running = crediting.get(key);
    if (running) return running; // chống gọi trùng cùng lúc (double click, StrictMode)
    const task = doCredit(userId, String(orderId), amount);
    crediting.set(key, task);
    const cleanup = () => {
        crediting.delete(key);
    };
    task.then(cleanup, cleanup);
    return task;
}

async function doCredit(userId: string, orderId: string, amount: number): Promise<VipCreditResult> {
    if (!orderId) throw new Error("Thiếu mã đơn hàng để tích lũy VIP");
    if (!isFinite(amount) || amount < 0) throw new Error("Số tiền tích lũy VIP không hợp lệ");
    const user = await ensureVipForUser(await getUserById(userId));
    const previousLevel = user.vipLevel || "normal";
    const credited = user.vipCreditedOrderIds || [];
    const currentTotal = user.vipTotalSpent || 0;
    if (credited.includes(orderId)) {
        return { credited: false, upgraded: false, previousLevel, newLevel: previousLevel, totalSpent: currentTotal };
    }
    const totalSpent = currentTotal + Math.round(amount);
    const newLevel = resolveLevel(previousLevel, totalSpent); // chỉ lên, không tụt
    const upgraded = newLevel !== previousLevel;
    const history: VipHistoryEntry[] = (user.vipHistory || []).slice();
    if (upgraded) {
        history.push({ level: newLevel, fromLevel: previousLevel, upgradedAt: new Date().toISOString(), totalSpent, orderId });
    }
    await patchUser(userId, {
        vipTotalSpent: totalSpent,
        vipLevel: newLevel,
        vipDiscount: getTier(newLevel).discountPercent,
        vipCreditedOrderIds: [...credited, orderId],
        vipHistory: history,
    });
    const detail: VipUpdatedDetail = { userId, upgraded, previousLevel, newLevel };
    window.dispatchEvent(new CustomEvent<VipUpdatedDetail>(VIP_UPDATED_EVENT, { detail }));
    return { credited: true, upgraded, previousLevel, newLevel, totalSpent };
}


export async function validateVipCode(codeInput: string, userId: string): Promise<VipCodeCheck> {
    const code = normalizeVipCode(codeInput);
    if (!code) return { valid: false, message: "Vui lòng nhập mã VIP" };
    const me = await ensureVipForUser(await getUserById(userId));
    const owners = await findUsersByVipCode(code);
    if (owners.length === 0) return { valid: false, message: "Mã VIP không tồn tại" };
    if (owners.some((owner) => String(owner.id) === String(me.id)) === false) {
        return { valid: false, message: "Mã VIP này không thuộc tài khoản của bạn" };
    }
    const level = me.vipLevel || getLevelBySpent(me.vipTotalSpent || 0);
    const percent = getTier(level).discountPercent;
    if (percent <= 0) {
        return { valid: false, message: "Tài khoản của bạn chưa đạt cấp VIP có ưu đãi giảm giá", code, level, discountPercent: 0 };
    }
    return { valid: true, message: "Áp dụng mã VIP thành công", code, level, discountPercent: percent };
}
