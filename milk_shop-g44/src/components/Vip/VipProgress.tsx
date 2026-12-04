import type { PublicUser } from "../../types";
import { formatPrice } from "../../utils/productUtils";
import { getNextTier, getProgressPercent, getRemainingToNext, getTier } from "../../utils/vipUtils";
import "./VipPage.css";

interface VipProgressProps {
    user: PublicUser;
}

export default function VipProgress({ user }: VipProgressProps) {
    const level = user.vipLevel || "normal";
    const spent = user.vipTotalSpent || 0;
    const tier = getTier(level);
    const next = getNextTier(level);
    const percent = getProgressPercent(level, spent);

    return (
        <div className="card card-body mb-4">
            <h2 className="h6 mb-3">
                <i className="bi bi-graph-up-arrow me-2"></i>Tiến trình lên hạng
            </h2>
            <div
                className="progress vip-progress"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div className="progress-bar" style={{ width: percent + "%", backgroundColor: next ? getTier(next.level).color : tier.color }}></div>
            </div>
            <div className="d-flex justify-content-between small text-muted mt-2">
                <span>{tier.name} · {formatPrice(tier.minSpent)}</span>
                <span>{next ? next.name + " · " + formatPrice(next.minSpent) : "Cấp cao nhất"}</span>
            </div>
            <p className="mb-0 mt-3">
                {next ? (
                    <>
                        Còn thiếu <strong>{formatPrice(getRemainingToNext(level, spent))}</strong> để lên hạng <strong>{next.name}</strong> (giảm {next.discountPercent}%).
                    </>
                ) : (
                    <>Chúc mừng! Bạn đã đạt cấp VIP cao nhất.</>
                )}
            </p>
        </div>
    );
}
