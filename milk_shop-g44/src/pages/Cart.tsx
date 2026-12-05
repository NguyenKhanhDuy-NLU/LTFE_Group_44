import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppBreadcrumb from "../components/Layout/AppBreadcrumb";
import CheckoutSteps from "../components/Order/CheckoutSteps";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { removeFromCart, setQuantity } from "../redux/slices/cartSlice";
import { fetchCategoryData } from "../redux/slices/categorySlice";
import { formatPrice } from "../utils/orderFormat";
import { getProductImage } from "../utils/getProductImage";

export default function Cart() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const items = useAppSelector((state) => state.cart.items);
    const products = useAppSelector((state) => state.category.products);
    const error = useAppSelector((state) => state.category.error);
    const user = useAppSelector((state) => state.auth.user);

    useEffect(() => {
        if (products.length === 0) {
            dispatch(fetchCategoryData());
        }
    }, [dispatch, products.length]);

    const lines = items.flatMap((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? [{ item, product }] : [];
    });
    const total = lines.reduce((sum, line) => sum + line.product.price * line.item.quantity, 0);
    const totalQuantity = lines.reduce((sum, line) => sum + line.item.quantity, 0);

    function changeQuantity(productId: string, quantity: number, stock: number) {
        const next = Math.min(Math.max(quantity, 1), stock);
        dispatch(setQuantity({ productId: productId, quantity: next }));
    }

    function handleCheckout() {
        if (!user) {
            navigate("/login", { state: { from: "/checkout" } });
            return;
        }
        navigate("/checkout");
    }

    let content;
    if (items.length === 0) {
        content = (
            <div className="text-center py-5">
                <p className="mb-3">Giỏ hàng của bạn đang trống.</p>
                <Link to="/" className="btn btn-primary">Tiếp tục mua sắm</Link>
            </div>
        );
    } else if (lines.length === 0) {
        content = error ? <p className="text-danger">{error}</p> : <p>Đang tải giỏ hàng...</p>;
    } else {
        content = (
            <div className="row g-4">
                <div className="col-lg-8">
                    {lines.map(({ item, product }) => (
                        <div key={product.id} className="card mb-3">
                            <div className="card-body d-flex align-items-center gap-3">
                                <Link to={"/products/" + product.id}>
                                    <img
                                        src={getProductImage(product.image)}
                                        alt={product.name}
                                        width={88}
                                        height={88}
                                        className="rounded"
                                        style={{ objectFit: "contain" }}
                                    />
                                </Link>
                                <div className="flex-grow-1">
                                    <Link to={"/products/" + product.id} className="text-decoration-none text-body fw-semibold">
                                        {product.name}
                                    </Link>
                                    <div className="text-muted small mb-2">{formatPrice(product.price)}</div>
                                    <div className="d-flex align-items-center">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            aria-label="Giảm số lượng"
                                            disabled={item.quantity <= 1}
                                            onClick={() => changeQuantity(product.id, item.quantity - 1, product.stock)}
                                        >
                                            -
                                        </button>
                                        <span className="mx-3">{item.quantity}</span>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            aria-label="Tăng số lượng"
                                            disabled={item.quantity >= product.stock}
                                            onClick={() => changeQuantity(product.id, item.quantity + 1, product.stock)}
                                        >
                                            +
                                        </button>
                                    </div>
                                    {item.quantity >= product.stock && (
                                        <div className="form-text text-danger">Đã đạt số lượng tồn kho</div>
                                    )}
                                </div>
                                <div className="text-end">
                                    <div className="fw-semibold mb-2">{formatPrice(product.price * item.quantity)}</div>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => dispatch(removeFromCart(product.id))}
                                    >
                                        <i className="bi bi-trash"></i> Xóa
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="col-lg-4">
                    <div className="card position-sticky" style={{ top: 100 }}>
                        <div className="card-body">
                            <h5 className="card-title mb-3">Tóm tắt đơn hàng</h5>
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
                            <div className="d-flex justify-content-between border-top pt-3 mb-3">
                                <strong>Tổng cộng</strong>
                                <strong className="fs-5 text-primary">{formatPrice(total)}</strong>
                            </div>
                            {!user && (
                                <p className="small text-muted">Bạn cần đăng nhập để đặt hàng.</p>
                            )}
                            <button type="button" className="btn btn-primary w-100" onClick={handleCheckout}>
                                Tiến hành đặt hàng
                            </button>
                            <Link to="/" className="btn btn-outline-secondary w-100 mt-2">Tiếp tục mua sắm</Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container my-4">
            <AppBreadcrumb items={[{ label: "Trang chủ", to: "/" }, { label: "Giỏ hàng" }]} />
            <h2 className="mb-4">Giỏ hàng</h2>
            <CheckoutSteps current={0} />
            {content}
        </div>
    );
}