import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { loginSuccess } from "../../redux/authSlice";
import { saveSession } from "../../services/authService";
import { fetchVipProfile, VIP_UPDATED_EVENT } from "../../services/vipService";
import type { VipLevel, VipUpdatedDetail } from "../../types";
import { getTier } from "../../utils/vipUtils";
import "./VipPage.css";

export default function VipUpgradeNotifier() {
    const dispatch = useAppDispatch();
    const userId = useAppSelector((state) => state.auth.user?.id);
    const [upgradedTo, setUpgradedTo] = useState<VipLevel | null>(null);

    useEffect(() => {
        function handle(event: Event) {
            const detail = (event as CustomEvent<VipUpdatedDetail>).detail;
            if (!userId || detail.userId !== userId) return;
            fetchVipProfile(userId)
                .then((user) => {
                    saveSession(user);
                    dispatch(loginSuccess(user));
                })
                .catch(() => undefined);
            if (detail.upgraded) setUpgradedTo(detail.newLevel);
        }
        window.addEventListener(VIP_UPDATED_EVENT, handle);
        return () => window.removeEventListener(VIP_UPDATED_EVENT, handle);
    }, [userId, dispatch]);

    useEffect(() => {
        if (!upgradedTo) return;
        const timer = window.setTimeout(() => setUpgradedTo(null), 8000);
        return () => window.clearTimeout(timer);
    }, [upgradedTo]);

    if (!upgradedTo) return null;
    const tier = getTier(upgradedTo);
    return (
        <div className="vip-toast" role="status" style={{ borderLeftColor: tier.color }}>
            <i className={"bi fs-2 " + tier.icon} style={{ color: tier.color }}></i>
            <div className="flex-grow-1">
                <strong className="d-block">Chúc mừng! Bạn đã lên hạng {tier.name}</strong>
                <span className="small text-muted">Từ nay bạn được giảm {tier.discountPercent}% khi dùng mã VIP.</span>
            </div>
            <button type="button" className="btn-close" aria-label="Đóng" onClick={() => setUpgradedTo(null)}></button>
        </div>
    );
}
