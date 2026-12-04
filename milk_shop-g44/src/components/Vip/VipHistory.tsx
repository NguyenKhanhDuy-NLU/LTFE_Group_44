import type { VipHistoryEntry } from "../../types";
import { formatPrice } from "../../utils/productUtils";
import { formatVipDate, getTier } from "../../utils/vipUtils";

interface VipHistoryProps {
    history: VipHistoryEntry[];
}

export default function VipHistory({ history }: VipHistoryProps) {
    const items = history.slice().reverse();
    return (
        <section className="card card-body mb-4">
        <h2 className="h6 mb-3">
        <i className="bi bi-clock-history me-2"></i>Lịch sử nâng cấp VIP
            </h2>
    {items.length === 0 ? (
        <p className="text-muted mb-0">Chưa có lần nâng cấp nào. Mua sắm để tích lũy và lên hạng nhé!</p>
    ) : (
        <ul className="list-group list-group-flush">
            {items.map((entry) => {
                    const tier = getTier(entry.level);
                    return (
                        <li className="list-group-item px-0 d-flex align-items-center gap-3" key={entry.upgradedAt + entry.orderId}>
                    <i className={"bi fs-4 " + tier.icon} style={{ color: tier.color }}></i>
                    <div className="flex-grow-1">
                        <div>
                            {getTier(entry.fromLevel).name} → <strong style={{ color: tier.color }}>{tier.name}</strong>
                    </div>
                    <div className="small text-muted">
                        {formatVipDate(entry.upgradedAt)} · Tổng chi tiêu {formatPrice(entry.totalSpent)}
                    </div>
                    </div>
                    </li>
                );
                })}
            </ul>
    )}
    </section>
);
}
