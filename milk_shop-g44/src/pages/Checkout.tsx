import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import CheckoutSteps from "../components/Order/CheckoutSteps";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { clearCart } from "../redux/slices/cartSlice";
import { fetchCategoryData } from "../redux/slices/categorySlice";
import { createOrder } from "../services/orderService";
import type { OrderItem, PaymentMethod } from "../types/order";
import { getProductImage } from "../utils/getProductImage";
import { PAYMENT_LABELS, PAYMENT_METHODS, formatPrice } from "../utils/orderFormat";

interface CheckoutForm {
    fullName: string;
    phone: string;
    address: string;
    payment: PaymentMethod;
}

interface CheckoutErrors {
    fullName?: string;
    phone?: string;
    address?: string;
}

const PHONE_REGEX = /^0\d{9}$/;

const PAYMENT_ICONS: Record<PaymentMethod, string> = {
    cod: "bi-cash-coin",
    banking: "bi-bank",
    momo: "bi-phone",
    visa: "bi-credit-card",
};

function validate(form: CheckoutForm): CheckoutErrors {
    const errors: CheckoutErrors = {};
    if (form.fullName.trim() === "") {
        errors.fullName = "Vui lòng nhập họ và tên";
    }
    if (!PHONE_REGEX.test(form.phone.trim())) {
        errors.phone = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0";
    }
    if (form.address.trim() === "") {
        errors.address = "Vui lòng nhập địa chỉ giao hàng";
    }
    return errors;
}

export default function Checkout() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.auth.user);
    const items = useAppSelector((state) => state.cart.items);
    const products = useAppSelector((state) => state.category.products);

    const [form, setForm] = useState<CheckoutForm>({
        fullName: user ? user.fullName : "",
        phone: user ? user.phone : "",
        address: "",
        payment: "cod",
    });
    const [errors, setErrors] = useState<CheckoutErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const placedRef = useRef(false);

    useEffect(() => {
        if (products.length === 0) {
            dispatch(fetchCategoryData());
        }
    }, [dispatch, products.length]);

    if (!user) {
        return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
    }
    if (items.length === 0 && !placedRef.current) {
        return <Navigate to="/cart" replace />;
    }

    const lines = items.flatMap((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? [{ item, product }] : [];
    });
    const total = lines.reduce((sum, line) => sum + line.product.price * line.item.quantity, 0);
    const totalQuantity = lines.reduce((sum, line) => sum + line.item.quantity, 0);

    function updateField(field: "fullName" | "phone" | "address") {
        return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = event.target.value;
            setForm((prev) => ({ ...prev, [field]: value }));
        };
    }

    function updatePayment(method: PaymentMethod) {
        setForm((prev) => ({ ...prev, payment: method }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!user || lines.length === 0) {
            return;
        }
        const nextErrors = validate(form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }
        setSubmitting(true);
        setServerError(null);
        try {
            const orderItems: OrderItem[] = lines.map((line) => ({
                productId: line.product.id,
                name: line.product.name,
                price: line.product.price,
                quantity: line.item.quantity,
                image: line.product.image,
            }));
            const order = await createOrder({
                userId: user.id,
                items: orderItems,
                total: total,
                fullName: form.fullName.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
                payment: form.payment,
            });
            placedRef.current = true;
            dispatch(clearCart());
            navigate("/order-success", { state: { orderId: order.id }, replace: true });
        } catch (error) {
            setServerError(error instanceof Error ? error.message : "Đã có lỗi xảy ra");
            setSubmitting(false);
        }
    }

    return (
        <div className="container my-4">
            <AppBreadcrumb
                items={[
                    { label: "Trang chủ", to: "/" },
                    { label: "Giỏ hàng", to: "/cart" },
                    { label: "Xác nhận mua" },
                ]}
            />
            <h2 className="mb-4">Xác nhận mua</h2>
            <CheckoutSteps current={1} />

            <div className="row g-4">
                <div className="col-lg-7">
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="card mb-3">
                            <div className="card-body">
                                <h5 className="card-title mb-3">
                                    <i className="bi bi-geo-alt me-2"></i>Thông tin giao hàng
                                </h5>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="checkout-name" className="form-label">Họ và tên</label>
                                        <input
                                            id="checkout-name"
                                            className={"form-control" + (errors.fullName ? " is-invalid" : "")}
                                            value={form.fullName}
                                            onChange={updateField("fullName")}
                                        />
                                        {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label htmlFor="checkout-phone" className="form-label">Số điện thoại</label>
                                        <input
                                            id="checkout-phone"
                                            className={"form-control" + (errors.phone ? " is-invalid" : "")}
                                            value={form.phone}
                                            onChange={updateField("phone")}
                                        />
                                        {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="checkout-address" className="form-label">Địa chỉ giao hàng</label>
                                    <textarea
                                        id="checkout-address"
                                        rows={3}
                                        className={"form-control" + (errors.address ? " is-invalid" : "")}
                                        value={form.address}
                                        onChange={updateField("address")}
                                    />
                                    {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                                </div>
                            </div>
                        </div>

                        <div className="card mb-3">
                            <div className="card-body">
                                <h5 className="card-title mb-3">
                                    <i className="bi bi-wallet2 me-2"></i>Phương thức thanh toán
                                </h5>
                                {PAYMENT_METHODS.map((method) => (
                                    <div
                                        key={method}
                                        className={
                                            "form-check border rounded p-2 ps-5 mb-2" +
                                            (form.payment === method ? " border-primary" : "")
                                        }
                                    >
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="payment"
                                            id={"payment-" + method}
                                            checked={form.payment === method}
                                            onChange={() => updatePayment(method)}
                                        />
                                        <label className="form-check-label w-100" htmlFor={"payment-" + method}>
                                            <i className={"bi " + PAYMENT_ICONS[method] + " me-2"}></i>
                                            {PAYMENT_LABELS[method]}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {serverError && <div className="alert alert-danger">{serverError}</div>}

                        <div className="d-flex gap-2">
                            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/cart")}>
                                Quay lại giỏ hàng
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary flex-grow-1"
                                disabled={submitting || lines.length === 0}
                            >
                                {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="col-lg-5">
                    <div className="card position-sticky" style={{ top: 100 }}>
                        <div className="card-body">
                            <h5 className="card-title mb-3">Đơn hàng của bạn</h5>
                            {lines.length === 0 ? (
                                <p className="mb-0">Đang tải...</p>
                            ) : (
                                <div>
                                    {lines.map(({ item, product }) => (
                                        <div key={product.id} className="d-flex align-items-center gap-3 mb-3">
                                            <img
                                                src={getProductImage(product.image)}
                                                alt={product.name}
                                                width={56}
                                                height={56}
                                                className="rounded"
                                                style={{ objectFit: "contain" }}
                                            />
                                            <div className="flex-grow-1">
                                                <div>{product.name}</div>
                                                <div className="text-muted small">x{item.quantity}</div>
                                            </div>
                                            <div>{formatPrice(product.price * item.quantity)}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="border-top pt-3 mt-2">
                                <div className="d-flex justify-content-between mb-1">
                                    <span>Số sản phẩm</span>
                                    <span>{totalQuantity}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-1">
                                    <span>Tạm tính</span>
                                    <span>{formatPrice(total)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-3">
                                    <span>Phí vận chuyển</span>
                                    <span>Miễn phí</span>
                                </div>
                                <div className="d-flex justify-content-between border-top pt-3">
                                    <strong>Tổng cộng</strong>
                                    <strong className="fs-5 text-primary">{formatPrice(total)}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}