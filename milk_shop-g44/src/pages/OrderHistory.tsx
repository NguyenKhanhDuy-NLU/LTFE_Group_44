import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import { useAppSelector } from "../redux/hooks";
import { getOrdersByUser } from "../services/orderService";
import type { Order } from "../types/order";
import {
    PAYMENT_LABELS,
    STATUS_COLORS,
    STATUS_LABELS,
    formatDate,
    formatPrice,
    getOrderStatus,
} from "../utils/orderFormat";

export default function OrderHistory() {
    const user = useAppSelector((state) => state.auth.user);
    const userId = user ? user.id : null;
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());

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

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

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
                <p className="mb-3">Bạn chưa có đơn hàng nào.</p>
                <Link to="/categories" className="btn btn-primary">Mua sắm ngay</Link>
            </div>
        );
    } else {
        content = (
            <div className="table-responsive">
                <table className="table align-middle">
                    <thead>
                        <tr>
                            <th>Mã đơn</th>
                            <th>Ngày đặt</th>
                            <th>Sản phẩm</th>
                            <th>Thanh toán</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => {
                            const status = getOrderStatus(order, now);
                            return (
                                <tr key={order.id}>
                                    <td>{order.id}</td>
                                    <td>{formatDate(order.createdAt)}</td>
                                    <td>
                                        {order.items.map((item) => (
                                            <div key={item.productId}>
                                                {item.name} x{item.quantity}
                                            </div>
                                        ))}
                                    </td>
                                    <td>{PAYMENT_LABELS[order.payment]}</td>
                                    <td>
                                        <div>{formatPrice(order.total)}</div>
                                        {typeof order.discountAmount === "number" && order.discountAmount > 0 && (
                                            <div className="small text-success">Đã giảm {formatPrice(order.discountAmount)}</div>
                                        )}
                                    </td>
                                    <td>
                                        <span className={"badge bg-" + STATUS_COLORS[status]}>
                                            {STATUS_LABELS[status]}
                                        </span>
                                    </td>
                                    <td>
                                        <Link to={"/shipping/" + order.id} className="btn btn-sm btn-outline-primary">
                                            {status === "delivered" ? "Chi tiết" : "Theo dõi"}
                                        </Link>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <div className="container my-4">
            <AppBreadcrumb items={[{ label: "Trang chủ", to: "/categories" }, { label: "Lịch sử đơn hàng" }]} />
            <h2 className="mb-4">Lịch sử đơn hàng</h2>
            {content}
        </div>
    );
}
