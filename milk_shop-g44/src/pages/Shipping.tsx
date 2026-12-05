import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import CheckoutHeader from "../components/Layout/CheckoutHeader";
import ShippingProgress from "../components/Shipping/ShippingProgress";
import { useAppSelector } from "../redux/hooks";
import { getOrderById } from "../services/orderService";
import { creditOrderToVip } from "../services/vipService";
import type { Order } from "../types/order";
import {
    PAYMENT_LABELS,
    SHIPPING_STEPS,
    formatDate,
    formatPrice,
    getCompletedSteps,
    getElapsedSeconds,
} from "../utils/orderFormat";

export default function Shipping() {
    const { orderId } = useParams();
    const user = useAppSelector((state) => state.auth.user);
    const userId = user ? user.id : null;
    const [order, setOrder] = useState<Order | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [now, setNow] = useState(() => Date.now());
    const creditTried = useRef<string | null>(null);

    const isOwner = order !== null && user !== null && String(order.userId) === String(user.id);

    useEffect(() => {
        if (!orderId || userId === null) {
            return;
        }
        let cancelled = false;
        setError(null);
        getOrderById(orderId)
            .then((data) => {
                if (!cancelled) {
                    setOrder(data);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra");
                }
            });
        return () => {
            cancelled = true;
        };
    }, [orderId, userId]);

    useEffect(() => {
        if (!order || !user || !isOwner || creditTried.current === order.id) {
            return;
        }
        if (typeof order.productPaid !== "number") {
            return;
        }
        creditTried.current = order.id;
        creditOrderToVip(user.id, order.id, order.productPaid).catch(() => undefined);
    }, [order, user, isOwner]);

    const completed = order ? getCompletedSteps(order, now) : 0;
    const done = completed >= SHIPPING_STEPS.length;

    useEffect(() => {
        if (!order || done) {
            return;
        }
        const timer = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(timer);
    }, [order, done]);

    if (!user) {
        return <Navigate to="/login" state={{ from: "/shipping/" + (orderId ?? "") }} replace />;
    }
    if (order && !isOwner) {
        return <Navigate to="/orders" replace />;
    }

    let body;
    if (error) {
        body = (
            <>
                <p className="text-danger">{error}</p>
                <Link to="/orders" className="btn btn-primary">Xem lịch sử đơn hàng</Link>
            </>
        );
    } else if (!order) {
        body = <p>Đang tải thông tin vận chuyển...</p>;
    } else {
        body = (
            <>
                <h2 className="mb-1">Vận chuyển</h2>
                <p className="text-muted mb-4">
                    Mã đơn hàng: <strong>{order.id}</strong>
                </p>

                <div className="card mb-4">
                    <div className="card-body py-4">
                        <ShippingProgress elapsedSeconds={getElapsedSeconds(order, now)} />
                    </div>
                </div>

                {done && (
                    <div className="alert alert-success text-center py-4" role="status">
                        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: 56 }}></i>
                        <h4 className="mt-2 mb-1">Đơn hàng đã được giao thành công!</h4>
                        <p className="mb-3">
                            Cảm ơn bạn đã mua hàng tại Milk Shop. Mã đơn hàng: <strong>{order.id}</strong>
                        </p>
                        <div className="d-flex flex-wrap gap-2 justify-content-center">
                            <Link to="/categories" className="btn btn-primary">Quay về trang chủ</Link>
                            <Link to="/orders" className="btn btn-outline-primary">Xem lịch sử đơn hàng</Link>
                        </div>
                    </div>
                )}

                <div className="card">
                    <div className="card-body">
                        <h5 className="card-title">Thông tin đơn hàng</h5>
                        <p className="mb-1">Thời gian đặt: {formatDate(order.createdAt)}</p>
                        <p className="mb-1">Người nhận: {order.fullName} - {order.phone}</p>
                        <p className="mb-1">Địa chỉ: {order.address}</p>
                        <p className="mb-1">Thanh toán: {PAYMENT_LABELS[order.payment]}</p>
                        {typeof order.discountAmount === "number" && order.discountAmount > 0 && (
                            <p className="mb-1 text-success">
                                Giảm giá VIP{order.discountPercent ? " (" + order.discountPercent + "%)" : ""}: -{formatPrice(order.discountAmount)}
                            </p>
                        )}
                        <p className="mb-0">Tổng tiền: <strong>{formatPrice(order.total)}</strong></p>
                    </div>
                </div>

                {!done && (
                    <div className="mt-3">
                        <Link to="/orders" className="btn btn-outline-primary">Lịch sử đơn hàng</Link>
                    </div>
                )}
            </>
        );
    }

    return (
        <>
            <CheckoutHeader />
            <div className="container my-4" style={{ maxWidth: 720 }}>
                {body}
            </div>
        </>
    );
}
