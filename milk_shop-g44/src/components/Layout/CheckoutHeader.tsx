import { Link } from "react-router-dom";
import { SHOP_NAME } from "../../config/shop";
import MilkBoxIcon from "./MilkBoxIcon";

export default function CheckoutHeader() {
    return (
        <div className="bg-white border-bottom">
            <div className="container py-3">
                <Link to="/categories" className="site-logo" aria-label={SHOP_NAME + " - về trang chủ"}>
                    <MilkBoxIcon />
                    <span>{SHOP_NAME}</span>
                </Link>
            </div>
        </div>
    );
}
