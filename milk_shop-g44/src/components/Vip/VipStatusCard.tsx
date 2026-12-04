import { useState } from "react";
import type { PublicUser } from "../../types";
import { formatPrice } from "../../utils/productUtils";
import { getTier } from "../../utils/vipUtils";
import "./VipPage.css";

interface VipStatusCardProps {
    user: PublicUser;
}

export default function VipStatusCard({ user }: VipStatusCardProps) {
    const [copied, setCopied] = useState(false);
    const tier = getTier(user.vipLevel || "normal");
    const code = user.vipCode || "";

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(code);
        } catch {
            const area = document.createElement("textarea");
            area.value = code;
            document.body.appendChild(area);
            area.select();
            document.execCommand("copy");
            document.body.removeChild(area);
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className="card vip-hero mb-4">
            <div className="vip-hero-body" style={{ background: "linear-gradient(135deg, " + tier.soft + ", #ffffff)" }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="vip-badge" style={{ color: tier.color, border: "3px solid " + tier.color }}>
                        <i className={"bi " + tier.icon}></i>
                    </div>
                    <div>
                        <div className="text-muted small">Cấp VIP hiện tại</div>
                        <h1 className="h3 mb-0" style={{ color: tier.color }}>{tier.name}</h1>
                        <div className="small text-muted">{user.fullName}</div>
                    </div>
                </div>
                <div className="row g-3 mb-3">
                    <div className="col-12 col-sm-6">
                        <div className="vip-stat">
                            <div className="vip-stat-label">Tổng chi tiêu tích lũy</div>
                            <div className="vip-stat-value">{formatPrice(user.vipTotalSpent || 0)}</div>
                        </div>
                    </div>
                    <div className="col-12 col-sm-6">
                        <div className="vip-stat">
                            <div className="vip-stat-label">Giảm giá hiện tại</div>
                            <div className="vip-stat-value" style={{ color: tier.color }}>{user.vipDiscount || 0}%</div>
                        </div>
                    </div>
                </div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                    <span className="small text-muted">Mã VIP của bạn:</span>
                    <span className="vip-code-box">{code}</span>
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleCopy}>
                        <i className={"bi me-1 " + (copied ? "bi-check2" : "bi-clipboard")}></i>
                        {copied ? "Đã sao chép" : "Sao chép"}
                    </button>
                </div>
            </div>
        </div>
    );
}
