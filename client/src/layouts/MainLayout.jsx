import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import AiTripConcierge from "../components/ai/AiTripConcierge";

const MainLayout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-sand">
      <Navbar />
      {/* Home hero runs full-bleed under transparent fixed navbar; inner pages get top offset */}
      <main className={`flex-1 ${isHome ? "" : "pt-20"}`}>
        <Outlet />
      </main>
      <Footer />
      <AiTripConcierge />
    </div>
  );
};

export default MainLayout;
