import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import CheckoutSteps from "../components/Order/CheckoutSteps";
import { useAppSelector } from "../redux/hooks";
import { getOrderById } from "../services/orderService";
import type { Order } from "../types/order";
import { getProductImage } from "../utils/getProductImage";
import { PAYMENT_LABELS, formatPrice } from "../utils/orderFormat";

interface OrderSuccessState {
    orderId?: string;
}

export default function OrderSuccess() {
    const location = useLocation();
    const user = useAppSelector((state) => state.auth.user);
    const state = (location.state ?? {}) as OrderSuccessState;
    const orderId = state.orderId;
    const [order, setOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!orderId) {
            return;
        }
        let cancelled = false;
        getOrderById(orderId)
            .then((data) => {
                if (!cancelled) {
                    setOrder(data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setOrder(null);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [orderId]);

    if (!user) {
        return <Navigate to="/login" state={{ from: "/orders" }} replace />;
    }

    if (!orderId) {
        return <Navigate to="/orders" replace />;
    }

    return (
        <div className="container my-5" style={{ maxWidth: 720 }}>
            <CheckoutSteps current={4} />
            <div className="text-center">
                <i className="bi bi-check-circle-fill text-success" style={{ fontSize: 80 }}></i>
                <h2 className="mt-3">Đặt hàng thành công!</h2>
                <p className="text-muted">
                    Cảm ơn bạn đã mua hàng. Mã đơn hàng của bạn là <strong>{orderId}</strong>.
                </p>
            </div>

            {order && (
                <div className="card mt-4">
                    <div className="card-body">
                        <h5 className="card-title mb-3">Tóm tắt đơn hàng</h5>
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
                        <div className="border-top pt-3 mt-3">
                            <div className="d-flex justify-content-between mb-1">
                                <span className="text-muted">Người nhận</span>
                                <span>{order.fullName} - {order.phone}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-1">
                                <span className="text-muted">Địa chỉ giao hàng</span>
                                <span className="text-end ms-3">{order.address}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Thanh toán</span>
                                <span>{PAYMENT_LABELS[order.payment]}</span>
                            </div>
                            <div className="d-flex justify-content-between border-top pt-2">
                                <strong>Tổng tiền</strong>
                                <strong className="fs-5 text-primary">{formatPrice(order.total)}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="d-flex gap-2 justify-content-center mt-4">
                <Link to="/orders" className="btn btn-outline-primary">Xem lịch sử đơn hàng</Link>
                <Link to="/" className="btn btn-primary">Tiếp tục mua sắm</Link>
            </div>
        </div>
    );
}