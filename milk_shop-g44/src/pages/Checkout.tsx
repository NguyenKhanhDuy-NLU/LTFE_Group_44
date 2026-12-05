import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import CheckoutHeader from "../components/Layout/CheckoutHeader";
import CheckoutSteps from "../components/Order/CheckoutSteps";
import VipCodeInput from "../components/Vip/VipCodeInput";
import qrBanking from "../images/qr-banking.svg";
import qrMomo from "../images/qr-momo.svg";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { clearCart } from "../redux/slices/cartSlice";
import { useCartLines } from "../hooks/useCartLines";
import { createOrder } from "../services/orderService";
import { creditOrderToVip, validateVipCode } from "../services/vipService";
import type { VipCodeCheck } from "../types";
import type { OrderItem, PaymentMethod } from "../types/order";
import { PAYMENT_LABELS, PAYMENT_METHODS, SHIPPING_FEE, TIMING, formatPrice } from "../utils/orderFormat";
import { calculateVipPricing } from "../utils/vipUtils";

interface InfoForm {
    fullName: string;
    phone: string;
    address: string;
    payment: PaymentMethod;
}

interface InfoErrors {
    fullName?: string;
    phone?: string;
    address?: string;
}

interface CardForm {
    number: string;
    holder: string;
    expiry: string;
    cvv: string;
}

interface CardErrors {
    number?: string;
    holder?: string;
    expiry?: string;
    cvv?: string;
}

type Phase = "info" | "card" | "qr";

const PHONE_REGEX = /^0\d{9}$/;
const EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/(\d{2})$/;

const PAYMENT_ICONS: Record<PaymentMethod, string> = {
    card: "bi-credit-card",
    banking: "bi-bank",
    momo: "bi-phone",
};

const QR_IMAGES: Record<"banking" | "momo", string> = {
    banking: qrBanking,
    momo: qrMomo,
};

function validateInfo(form: InfoForm): InfoErrors {
    const errors: InfoErrors = {};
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

function validateCard(card: CardForm): CardErrors {
    const errors: CardErrors = {};
    if (card.number.replace(/\s/g, "").length !== 16) {
        errors.number = "Số thẻ gồm 16 chữ số";
    }
    if (card.holder.trim() === "") {
        errors.holder = "Vui lòng nhập tên chủ thẻ";
    }
    const match = EXPIRY_REGEX.exec(card.expiry);
    if (!match) {
        errors.expiry = "Nhập theo dạng MM/YY";
    } else {
        const month = Number(match[1]);
        const year = 2000 + Number(match[2]);
        const today = new Date();
        const expired =
            year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1);
        if (expired) {
            errors.expiry = "Thẻ đã hết hạn";
        }
    }
    if (!/^\d{3}$/.test(card.cvv)) {
        errors.cvv = "CVV gồm 3 chữ số";
    }
    return errors;
}

function formatCardNumber(value: string): string {
    return value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
}

export default function Checkout() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.auth.user);
    const items = useAppSelector((state) => state.cart.items);
    const { lines, loading: linesLoading, error: loadError } = useCartLines();

    const [phase, setPhase] = useState<Phase>("info");
    const [form, setForm] = useState<InfoForm>({
        fullName: user ? user.fullName : "",
        phone: user ? user.phone : "",
        address: "",
        payment: "card",
    });
    const [errors, setErrors] = useState<InfoErrors>({});
    const [card, setCard] = useState<CardForm>({ number: "", holder: "", expiry: "", cvv: "" });
    const [cardErrors, setCardErrors] = useState<CardErrors>({});
    const [secondsLeft, setSecondsLeft] = useState(TIMING.qrSeconds);
    const [paying, setPaying] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [vip, setVip] = useState<VipCodeCheck | null>(null);
    const [vipInputKey, setVipInputKey] = useState(0);
    const placedRef = useRef(false);
    const payingRef = useRef(false);
    const payRef = useRef<() => Promise<void>>(async () => {});

    useEffect(() => {
        if (phase !== "qr") {
            return;
        }
        if (secondsLeft <= 0) {
            void payRef.current();
            return;
        }
        const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
        return () => clearTimeout(timer);
    }, [phase, secondsLeft]);

    if (!user) {
        return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
    }
    if (items.length === 0 && !placedRef.current) {
        return <Navigate to="/cart" replace />;
    }

    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.item.quantity, 0);
    const pricing = calculateVipPricing(subtotal, SHIPPING_FEE, vip ? vip.discountPercent ?? 0 : 0);
    const total = pricing.total;

    async function pay() {
        if (!user || lines.length === 0 || linesLoading || payingRef.current || placedRef.current) {
            return;
        }
        payingRef.current = true;
        setPaying(true);
        setServerError(null);
        try {
            if (vip) {
                const check = await validateVipCode(vip.code ?? "", user.id);
                if (!check.valid || (check.discountPercent ?? 0) !== (vip.discountPercent ?? 0)) {
                    setVip(null);
                    setVipInputKey((value) => value + 1);
                    throw new Error("Mã giảm giá không còn hợp lệ hoặc mức giảm đã thay đổi, vui lòng áp dụng lại mã.");
                }
            }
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
                subtotal: pricing.subtotal,
                discountPercent: pricing.discountPercent,
                discountAmount: pricing.discountAmount,
                vipCode: vip ? vip.code : undefined,
                shipping: pricing.shipping,
                productPaid: pricing.productPaid,
                total: pricing.total,
                fullName: form.fullName.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
                payment: form.payment,
            });
            placedRef.current = true;
            try {
                await creditOrderToVip(user.id, order.id, order.productPaid ?? pricing.productPaid);
            } catch {
            }
            dispatch(clearCart());
            navigate("/shipping/" + order.id, { replace: true });
        } catch (error) {
            payingRef.current = false;
            setPaying(false);
            setServerError(error instanceof Error ? error.message : "Đã có lỗi xảy ra");
            setPhase("info");
        }
    }
    payRef.current = pay;

    function updateField(field: "fullName" | "phone" | "address") {
        return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = event.target.value;
            setForm((prev) => ({ ...prev, [field]: value }));
        };
    }

    function updatePayment(method: PaymentMethod) {
        setForm((prev) => ({ ...prev, payment: method }));
    }

    function handleInfoSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const nextErrors = validateInfo(form);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0 || lines.length === 0 || linesLoading) {
            return;
        }
        setServerError(null);
        if (form.payment === "card") {
            setPhase("card");
        } else {
            setSecondsLeft(TIMING.qrSeconds);
            setPhase("qr");
        }
    }

    function handleCardSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const nextErrors = validateCard(card);
        setCardErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }
        void pay();
    }

    function backToInfo() {
        setPhase("info");
        setSecondsLeft(TIMING.qrSeconds);
    }

    let leftColumn;
    if (phase === "card") {
        leftColumn = (
            <form onSubmit={handleCardSubmit} noValidate>
                <h5 className="mb-3">Thông tin thẻ</h5>
                <div className="mb-3">
                    <label htmlFor="card-number" className="form-label">Số thẻ</label>
                    <input
                        id="card-number"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="1234 5678 9012 3456"
                        className={"form-control" + (cardErrors.number ? " is-invalid" : "")}
                        value={card.number}
                        onChange={(event) => setCard((prev) => ({ ...prev, number: formatCardNumber(event.target.value) }))}
                    />
                    {cardErrors.number && <div className="invalid-feedback">{cardErrors.number}</div>}
                </div>
                <div className="mb-3">
                    <label htmlFor="card-holder" className="form-label">Tên chủ thẻ</label>
                    <input
                        id="card-holder"
                        autoComplete="off"
                        placeholder="NGUYEN VAN A"
                        className={"form-control" + (cardErrors.holder ? " is-invalid" : "")}
                        value={card.holder}
                        onChange={(event) => setCard((prev) => ({ ...prev, holder: event.target.value.toUpperCase() }))}
                    />
                    {cardErrors.holder && <div className="invalid-feedback">{cardErrors.holder}</div>}
                </div>
                <div className="row">
                    <div className="col-6 mb-3">
                        <label htmlFor="card-expiry" className="form-label">Ngày hết hạn</label>
                        <input
                            id="card-expiry"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="MM/YY"
                            className={"form-control" + (cardErrors.expiry ? " is-invalid" : "")}
                            value={card.expiry}
                            onChange={(event) => setCard((prev) => ({ ...prev, expiry: formatExpiry(event.target.value) }))}
                        />
                        {cardErrors.expiry && <div className="invalid-feedback">{cardErrors.expiry}</div>}
                    </div>
                    <div className="col-6 mb-3">
                        <label htmlFor="card-cvv" className="form-label">CVV</label>
                        <input
                            id="card-cvv"
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                            maxLength={3}
                            placeholder="123"
                            className={"form-control" + (cardErrors.cvv ? " is-invalid" : "")}
                            value={card.cvv}
                            onChange={(event) => setCard((prev) => ({ ...prev, cvv: event.target.value.replace(/\D/g, "") }))}
                        />
                        {cardErrors.cvv && <div className="invalid-feedback">{cardErrors.cvv}</div>}
                    </div>
                </div>
                {serverError && <div className="alert alert-danger">{serverError}</div>}
                <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary" disabled={paying} onClick={backToInfo}>
                        Quay lại
                    </button>
                    <button type="submit" className="btn btn-primary flex-grow-1" disabled={paying}>
                        {paying ? "Đang xử lý..." : "Thanh toán " + formatPrice(total)}
                    </button>
                </div>
            </form>
        );
    } else if (phase === "qr" && form.payment !== "card") {
        leftColumn = (
            <div className="text-center">
                <p className="text-muted mb-2">{PAYMENT_LABELS[form.payment]}</p>
                <div className="border rounded d-inline-block p-3 mb-3">
                    <img src={QR_IMAGES[form.payment]} alt="Mã QR thanh toán" width={240} height={240} />
                </div>
                <p className="fs-4 fw-bold text-primary mb-2">{formatPrice(total)}</p>
                <p className="mb-3 text-muted" role="status">
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                    {paying ? "Đang xác nhận thanh toán và tạo đơn hàng..." : "Đang xác thực thanh toán... " + secondsLeft + "s"}
                </p>
                {serverError && <div className="alert alert-danger">{serverError}</div>}
                <button type="button" className="btn btn-outline-secondary" disabled={paying} onClick={backToInfo}>
                    Quay lại
                </button>
            </div>
        );
    } else {
        leftColumn = (
            <form onSubmit={handleInfoSubmit} noValidate>
                <div className="mb-3">
                    <label htmlFor="checkout-name" className="form-label">Họ và tên</label>
                    <input
                        id="checkout-name"
                        className={"form-control" + (errors.fullName ? " is-invalid" : "")}
                        value={form.fullName}
                        onChange={updateField("fullName")}
                    />
                    {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                </div>

                <div className="mb-3">
                    <label htmlFor="checkout-phone" className="form-label">Số điện thoại</label>
                    <input
                        id="checkout-phone"
                        className={"form-control" + (errors.phone ? " is-invalid" : "")}
                        value={form.phone}
                        onChange={updateField("phone")}
                    />
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                </div>

                <div className="mb-3">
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

                <div className="mb-3">
                    <div className="form-label">Phương thức thanh toán</div>
                    {PAYMENT_METHODS.map((method) => (
                        <div className="form-check border rounded p-2 ps-5 mb-2" key={method}>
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

                {serverError && <div className="alert alert-danger">{serverError}</div>}

                <button type="submit" className="btn btn-primary w-100" disabled={lines.length === 0 || linesLoading}>
                    Thanh toán
                </button>
            </form>
        );
    }

    const locked = phase !== "info" || paying;

    return (
        <>
            <CheckoutHeader />
            <div className="container my-4">
                <AppBreadcrumb
                    items={[
                        { label: "Trang chủ", to: "/categories" },
                        { label: "Giỏ hàng", to: "/cart" },
                        { label: "Xác nhận mua" },
                    ]}
                />
                <h2 className="mb-4">Xác nhận mua</h2>
                <CheckoutSteps current={1} />

                <div className="row g-4">
                    <div className="col-lg-7">{leftColumn}</div>

                    <div className="col-lg-5">
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">Đơn hàng của bạn</h5>
                                {lines.length === 0 ? (
                                    loadError ? <p className="text-danger mb-0">{loadError}</p> : <p className="mb-0">Đang tải...</p>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {lines.map(({ item, product }) => (
                                            <li key={product.id} className="list-group-item d-flex justify-content-between">
                                                <span>{product.name} x{item.quantity}</span>
                                                <span>{formatPrice(product.price * item.quantity)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="border-top pt-3 mt-2">
                                    <div className="form-label fw-semibold">Mã giảm giá</div>
                                    <VipCodeInput
                                        key={vipInputKey}
                                        userId={user.id}
                                        disabled={locked}
                                        onChange={setVip}
                                    />
                                    <div className="form-text">Nhập mã VIP riêng của tài khoản để được giảm theo cấp VIP (mỗi đơn chỉ áp dụng 1 mã).</div>
                                </div>

                                <div className="border-top pt-3 mt-3">
                                    <div className="d-flex justify-content-between mb-1">
                                        <span>Tổng tiền sản phẩm</span>
                                        <span>{formatPrice(pricing.subtotal)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-1">
                                        <span>
                                            Giảm giá{pricing.discountPercent > 0 ? " (VIP " + pricing.discountPercent + "%)" : ""}
                                        </span>
                                        <span className={pricing.discountAmount > 0 ? "text-success" : ""}>
                                            {pricing.discountAmount > 0 ? "-" + formatPrice(pricing.discountAmount) : formatPrice(0)}
                                        </span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Phí vận chuyển</span>
                                        <span>{pricing.shipping > 0 ? formatPrice(pricing.shipping) : "Miễn phí"}</span>
                                    </div>
                                    <div className="d-flex justify-content-between border-top pt-2">
                                        <strong>Tổng thanh toán</strong>
                                        <strong className="fs-5 text-primary">{formatPrice(pricing.total)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
