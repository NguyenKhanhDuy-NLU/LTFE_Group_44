import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import VipStatusCard from "../components/Vip/VipStatusCard";
import VipProgress from "../components/Vip/VipProgress";
import VipTierList from "../components/Vip/VipTierList";
import VipHistory from "../components/Vip/VipHistory";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { loginSuccess } from "../redux/authSlice";
import { saveSession } from "../services/authService";
import { fetchVipProfile } from "../services/vipService";
import type { PublicUser } from "../types";

const BREADCRUMB = [{ label: "Trang chủ", to: "/" }, { label: "VIP" }];

function VipPage() {
    const dispatch = useAppDispatch();
    const sessionUser = useAppSelector((state) => state.auth.user);
    const userId = sessionUser ? sessionUser.id : null;
    const [profile, setProfile] = useState<PublicUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    const load = useCallback(async () => {
        if (!userId) return;
        setLoading(true);
        setError("");
        try {
            const fresh = await fetchVipProfile(userId); // dữ liệu thật từ JSON Server
            setProfile(fresh);
            saveSession(fresh);
            dispatch(loginSuccess(fresh));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Không tải được thông tin VIP");
        } finally {
            setLoading(false);
        }
    }, [userId, dispatch]);

    useEffect(() => {
        setProfile(null);
        load();
    }, [load]);

    if (!sessionUser) {
        return (
            <div className="container py-3">
                <AppBreadcrumb items={BREADCRUMB} />
                <div className="card card-body text-center py-5">
                    <i className="bi bi-gem display-4 text-primary"></i>
                    <h1 className="h4 mt-3">Ưu đãi VIP</h1>
                    <p className="text-muted">Đăng nhập để xem cấp VIP, mã VIP và tiến trình tích lũy của bạn.</p>
                    <div>
                        <Link to="/login" className="btn btn-primary me-2">Đăng nhập</Link>
                        <Link to="/register" className="btn btn-outline-primary">Đăng ký</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-3">
            <AppBreadcrumb items={BREADCRUMB} />
            {loading && !profile && (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Đang tải...</span>
                    </div>
                </div>
            )}
            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
                    <span>{error}</span>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={load}>Thử lại</button>
                </div>
            )}
            {profile && (
                <>
                    <VipStatusCard user={profile} />
                    <VipProgress user={profile} />
                    <VipTierList currentLevel={profile.vipLevel || "normal"} />
                    <VipHistory history={profile.vipHistory || []} />
                </>
            )}
        </div>
    );
}

export default VipPage;
