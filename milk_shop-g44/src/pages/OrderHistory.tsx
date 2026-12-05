import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import { useAppSelector } from "../redux/hooks";
import { getOrdersByUser } from "../services/orderService";
import type { Order } from "../types/order";
import { getProductImage } from "../utils/getProductImage";
import { PAYMENT_LABELS, STATUS_COLORS, STATUS_LABELS, formatDate, formatPrice } from "../utils/orderFormat";

export default function OrderHistory() {
    const user = useAppSelector((state) => state.auth.user);
    const userId = user ? user.id : null;
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (userId === null) {
            return;
        }
        let cancelled = false;
        getOrdersByUser(userId)
            .then((data) => {
                if (!cancelled) {
                    setOrders(data);
                    setError(null);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [userId]);

    if (!user) {
        return <Navigate to="/login" state={{ from: "/orders" }} replace />;
    }

    let content;
    if (loading) {
        content = <p>Đang tải lịch sử đơn hàng...</p>;
    } else if (error) {
        content = <p className="text-danger">{error}</p>;
    } else if (orders.length === 0) {
        content = (
            <div className="text-center py-5">
                <i className="bi bi-bag fs-1 text-muted"></i>
                <p className="my-3">Bạn chưa có đơn hàng nào.</p>
                <Link to="/" className="btn btn-primary">Mua sắm ngay</Link>
            </div>
        );
    } else {
        content = (
            <>
                {orders.map((order) => (
                    <div key={order.id} className="card mb-3">
                        <div className="card-header d-flex justify-content-between align-items-center bg-white">
                            <div>
                                <strong>Đơn {order.id}</strong>
                                <span className="text-muted small ms-3">{formatDate(order.createdAt)}</span>
                            </div>
                            <span className={"badge bg-" + STATUS_COLORS[order.status]}>
                                {STATUS_LABELS[order.status]}
                            </span>
                        </div>
                        <div className="card-body">
                            {order.items.map((item) => (
                                <div key={item.productId} className="d-flex align-items-center gap-3 mb-2">
                                    <img
                                        src={getProductImage(item.image)}
                                        alt={item.name}
                                        width={56}
                                        height={56}
                                        className="rounded"
                                        style={{ objectFit: "contain" }}
                                    />
                                    <div className="flex-grow-1">{item.name}</div>
                                    <div className="text-muted">x{item.quantity}</div>
                                    <div style={{ minWidth: 110 }} className="text-end">
                                        {formatPrice(item.price * item.quantity)}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="card-footer d-flex justify-content-between align-items-center bg-white">
                            <span className="text-muted small">{PAYMENT_LABELS[order.payment]}</span>
                            <span>
                                Tổng tiền: <strong className="text-primary fs-5">{formatPrice(order.total)}</strong>
                            </span>
                        </div>
                    </div>
                ))}
            </>
        );
    }

    return (
        <div className="container my-4">
            <AppBreadcrumb items={[{ label: "Trang chủ", to: "/" }, { label: "Lịch sử đơn hàng" }]} />
            <h2 className="mb-4">Lịch sử đơn hàng</h2>
            {content}
        </div>
    );
}