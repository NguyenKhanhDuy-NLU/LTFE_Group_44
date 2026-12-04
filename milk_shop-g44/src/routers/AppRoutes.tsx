import { Navigate, Route, Routes } from "react-router-dom";
import CategoriesPage from "../pages/CategoriesPage";
import ProductDetailPage from "../pages/ProductDetailPage";
import AccessoriesPage from "../pages/AccessoriesPage";
import AccessoryDetailPage from "../pages/AccessoryDetailPage";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Shipping from "../pages/Shipping";
import OrderSuccess from "../pages/OrderSuccess";
import OrderHistory from "../pages/OrderHistory";
import VipPage from "../pages/VipPage";
import ProfilePage from "../pages/ProfilePage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
export default function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/categories" replace />}
            />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/accessories" element={<AccessoriesPage />} />
            <Route
                path="/accessories/:id"
                element={<AccessoryDetailPage />}
            />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/shipping/:orderId" element={<Shipping />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/vip" element={<VipPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
                path="/forgot-password"
                element={<ForgotPasswordPage />}
            />
            <Route
                path="/reset-password"
                element={<ResetPasswordPage />}
            />
            <Route
                path="*"
                element={
                    <p className="container py-5">
                        Không tìm thấy trang.
                    </p>
                }
            />
        </Routes>
    );
}
