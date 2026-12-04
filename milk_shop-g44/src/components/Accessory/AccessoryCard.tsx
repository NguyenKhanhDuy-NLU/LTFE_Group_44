import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { addToCart } from "../../redux/slices/cartSlice";
import type { Accessory } from "../../types";
import {
  formatPrice,
  getDiscountPercent,
  handleImageError,
  isOutOfStock,
} from "../../utils/productUtils";
import { getProductImage } from "../../utils/getProductImage";

interface AccessoryCardProps {
  accessory: Accessory;
  brandName: string;
  categoryName: string;
}
export default function AccessoryCard({ accessory, brandName, categoryName }: AccessoryCardProps) {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const location = useLocation();
  const discountPercent = getDiscountPercent(accessory);
  const outOfStock = isOutOfStock(accessory);
  function handleAddToCart() {
    if (!currentUser) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    dispatch(addToCart(accessory.id));
  }
  const detailLink = "/accessories/" + accessory.id;
  return (
    <div className="card h-100 product-card">
      <Link to={detailLink} className="d-block" aria-label={accessory.name}>
        <div className="product-image-box">
          <img
            src={getProductImage(accessory.image)}
            alt={accessory.name}
            loading="lazy"
            onError={handleImageError}
          />
          {discountPercent > 0 && (
            <span className="badge bg-danger product-badge">-{discountPercent}%</span>
          )}
          {outOfStock && <span className="out-of-stock-label">Hết hàng</span>}
        </div>
      </Link>
      <div className="card-body d-flex flex-column p-3">
        <Link
          to={detailLink}
          className="product-name fw-semibold text-dark text-decoration-none mb-1"
          title={accessory.name}
        >
          {accessory.name}
        </Link>
        <div className="small text-muted">{brandName}</div>
        <div className="small text-muted">{categoryName}</div>
        <div className="d-flex justify-content-between align-items-end gap-2 mt-auto pt-3">
          <div className="text-nowrap">
            <div className="fw-bold text-danger">{formatPrice(accessory.price)}</div>
            {discountPercent > 0 && accessory.originalPrice && (
              <div className="small text-muted text-decoration-line-through">
                {formatPrice(accessory.originalPrice)}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm flex-shrink-0"
            title={outOfStock ? "Sản phẩm đã hết hàng" : "Thêm vào giỏ hàng"}
            aria-label="Thêm vào giỏ hàng"
            disabled={outOfStock}
            onClick={handleAddToCart}
          >
            <i className="bi bi-cart-plus"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
