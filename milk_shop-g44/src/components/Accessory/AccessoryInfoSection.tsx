import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { addToCartQuantity } from "../../redux/slices/cartSlice";
import type { Accessory, Brand, Category } from "../../types";
import { formatPrice, getDiscountPercent, handleImageError, isOutOfStock } from "../../utils/productUtils";
import { getProductImage } from "../../utils/getProductImage";
import { getListUrl } from "../../utils/listMemory";

interface AccessoryInfoSectionProps {
  accessory: Accessory;
  brand?: Brand;
  category?: Category;
}
export default function AccessoryInfoSection({ accessory, brand, category }: AccessoryInfoSectionProps) {
  const dispatch = useAppDispatch();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const currentUser = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const discountPercent = getDiscountPercent(accessory);
  const outOfStock = isOutOfStock(accessory);
  const inCart = useAppSelector((state) => {
    const item = state.cart.items.find((cartItem) => cartItem.productId === accessory.id);
    return item ? item.quantity : 0;
  });
  const maxAddable = Math.max(0, accessory.stock - inCart);
  const canBuy = !outOfStock && maxAddable > 0;
  const safeQuantity = Math.min(Math.max(quantity, 1), Math.max(maxAddable, 1));
  useEffect(() => {
    if (message === "") {
      return;
    }
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  function handleQuantityInput(value: string) {
    const number = parseInt(value, 10);
    if (Number.isNaN(number)) {
      setQuantity(1);
      return;
    }
    setQuantity(Math.min(Math.max(number, 1), Math.max(maxAddable, 1)));
  }
  function handleAddToCart() {
    if (!currentUser) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    if (!canBuy) {
      return;
    }
    dispatch(addToCartQuantity({ productId: accessory.id, quantity: safeQuantity }));
    setMessage("Đã thêm " + safeQuantity + " sản phẩm vào giỏ hàng");
    setQuantity(1);
  }
  return (
    <div className="card card-body">
      <div className="row g-4">
        <div className="col-md-5">
          <div className="product-image-box large border rounded">
            <img src={getProductImage(accessory.image)} alt={accessory.name} onError={handleImageError} />
            {discountPercent > 0 && <span className="badge bg-danger product-badge">-{discountPercent}%</span>}
            {outOfStock && <span className="out-of-stock-label">Hết hàng</span>}
          </div>
        </div>
        <div className="col-md-7">
          <h1 className="h4 fw-bold mb-1">{accessory.name}</h1>
          {brand && (
            <div className="small mb-3">
              Thương hiệu:{" "}
              <Link to={"/accessories?brand=" + brand.id} className="fw-semibold">
                {brand.name}
              </Link>
            </div>
          )}
          <div className="product-price-box mb-3">
            <span className="product-price">{formatPrice(accessory.price)}</span>
            {discountPercent > 0 && accessory.originalPrice && (
              <>
                <span className="text-muted text-decoration-line-through ms-3">
                  {formatPrice(accessory.originalPrice)}
                </span>
                <span className="badge bg-danger ms-2">-{discountPercent}%</span>
              </>
            )}
          </div>
          <dl className="row mb-3 product-meta">
            <dt className="col-sm-4">Danh mục</dt>
            <dd className="col-sm-8">
              {category ? (
                <Link to={"/accessories?category=" + category.id}>{category.name}</Link>
              ) : (
                "Không rõ"
              )}
            </dd>
            <dt className="col-sm-4">Tình trạng</dt>
            <dd className="col-sm-8">
              {outOfStock ? (
                <span className="badge bg-secondary">Hết hàng</span>
              ) : (
                <span className="text-success fw-semibold">
                  <i className="bi bi-check-circle me-1"></i>
                  Còn hàng <span className="fw-normal text-muted">({accessory.stock} sản phẩm)</span>
                </span>
              )}
            </dd>
          </dl>
          <p className="text-muted product-short-desc">{accessory.description}</p>
          <div className="buy-box">
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <span className="fw-semibold">Số lượng</span>
              <div className="input-group quantity-group">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label="Giảm số lượng"
                  disabled={!canBuy || safeQuantity <= 1}
                  onClick={() => setQuantity(safeQuantity - 1)}
                >
                  <i className="bi bi-dash"></i>
                </button>
                <input
                  type="number"
                  className="form-control text-center"
                  aria-label="Số lượng"
                  min={1}
                  max={maxAddable}
                  value={safeQuantity}
                  disabled={!canBuy}
                  onChange={(event) => handleQuantityInput(event.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label="Tăng số lượng"
                  disabled={!canBuy || safeQuantity >= maxAddable}
                  onClick={() => setQuantity(safeQuantity + 1)}
                >
                  <i className="bi bi-plus"></i>
                </button>
              </div>
              {canBuy && safeQuantity >= maxAddable && (
                <span className="small text-muted">Đã chọn tối đa số lượng có thể mua</span>
              )}
            </div>
            {!outOfStock && maxAddable === 0 && (
              <div className="alert alert-warning py-2 small" role="status">
                Bạn đã thêm toàn bộ {accessory.stock} sản phẩm còn trong kho vào giỏ hàng.
              </div>
            )}
            <div className="d-grid d-sm-flex gap-2">
              <button
                type="button"
                className="btn btn-primary btn-lg flex-sm-grow-1"
                disabled={!canBuy}
                onClick={handleAddToCart}
              >
                <i className="bi bi-cart-plus me-2"></i>
                {outOfStock ? "Hết hàng" : "Thêm vào giỏ hàng"}
              </button>
              <Link to={getListUrl("accessories")} className="btn btn-outline-secondary btn-lg">
                Tiếp tục xem phụ kiện
              </Link>
            </div>
            {message !== "" && (
              <div className="alert alert-success d-flex align-items-center mt-3 mb-0 py-2" role="status">
                <i className="bi bi-check-circle-fill me-2"></i>
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
