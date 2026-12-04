import { useLocation } from "react-router-dom";
import Header from "./components/Layout/Header";
import Footer from "./components/Layout/Footer";
import AppRoutes from "./routes/AppRoutes";
import VipUpgradeNotifier from "./components/Vip/VipUpgradeNotifier";

function isFocusPage(pathname: string): boolean {
    return pathname === "/cart" || pathname === "/checkout" || pathname.startsWith("/shipping/");
}

export default function App() {
    const location = useLocation();
    const hideLayout = isFocusPage(location.pathname);
    return (
        <div className="d-flex flex-column min-vh-100">
            {!hideLayout && <Header />}

            <main className="flex-grow-1">
                <AppRoutes />
            </main>

            {!hideLayout && <Footer />}
            <VipUpgradeNotifier />
        </div>
    );
}
