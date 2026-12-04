import type { VipLevel } from "../../types";
import { formatPrice } from "../../utils/productUtils";
import { VIP_TIERS } from "../../utils/vipUtils";
import "./VipPage.css";

interface VipTierListProps {
    currentLevel: VipLevel;
}

export default function VipTierList({ currentLevel }: VipTierListProps) {
    return (
        <section className="mb-4">
            <h2 className="h5 mb-3">Quyền lợi các cấp VIP</h2>
            <div className="row g-3">
                {VIP_TIERS.map((tier) => {
                    const isCurrent = tier.level === currentLevel;
                    return (
                        <div className="col-6 col-md-4 col-lg" key={tier.level}>
                            <div
                                className={"card card-body vip-tier-card text-center" + (isCurrent ? " current" : "")}
                                style={{ background: tier.soft, borderColor: isCurrent ? tier.color : "transparent" }}
                            >
                                <div className="mb-2">
                  <span className="vip-tier-icon" style={{ color: tier.color }}>
                    <i className={"bi " + tier.icon}></i>
                  </span>
                                </div>
                                <h3 className="h6 mb-1" style={{ color: tier.color }}>{tier.name}</h3>
                                <div className="fw-bold fs-5">{tier.discountPercent}%</div>
                                <div className="small text-muted">giảm giá</div>
                                <div className="small mt-2">
                                    {tier.minSpent === 0 ? "Mặc định" : "Từ " + formatPrice(tier.minSpent)}
                                </div>
                                {isCurrent && <span className="badge mt-2" style={{ backgroundColor: tier.color }}>Cấp hiện tại</span>}
                            </div>
                        </div>
                    );
                })}
            </div>
            <p className="small text-muted mt-3 mb-0">
                VIP không có thời hạn, đã lên hạng sẽ được giữ nguyên. Chi tiêu chỉ tính đơn đã thanh toán thành công, không gồm phí vận chuyển.
            </p>
        </section>
    );
}
