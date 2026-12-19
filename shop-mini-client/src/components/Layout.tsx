import { Outlet, useLocation, useNavigate } from "react-router";

import Cart from "./Cart";
import Checkout from "./Checkout";
import Footer from "./Footer";
import Header from "./Header";
import OrderHistory from "./OrderHistory";
import type { ShopOutletContext } from "../hooks/useShopOutletContext";
import type { Order } from "../utils/orders";

type Props = {
  shop: ShopOutletContext;
  showCart: boolean;
  showCheckout: boolean;
  showOrderHistory: boolean;
  orders: Order[];
  orderHistoryError: string | null;
  onOrdersClick: () => void;
  onBackToCart: () => void;
  onOrderSaved: (order: Order) => void;
  onContinueShopping: () => void;
  onCancelOrder: (orderId: string) => Order;
  onReorderOrder: (order: Order) => string | Promise<string>;
};

export default function Layout({
  shop,
  showCart,
  showCheckout,
  showOrderHistory,
  orders,
  orderHistoryError,
  onOrdersClick,
  onBackToCart,
  onOrderSaved,
  onContinueShopping,
  onCancelOrder,
  onReorderOrder,
}: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith("/admin");
  const isFooterPinnedPage =
    location.pathname === "/about" || location.pathname === "/my-orders";

  const handleContinueShopping = () => {
    shop.goHome();
    onContinueShopping();
    navigate("/");
  };

  const pageContent = (
    <>
      {!isAdminPage && (
        <Header
          onOrdersClick={onOrdersClick}
          onHomeClick={shop.goHome}
        />
      )}
      <main className="layout-main">
        {showOrderHistory ? (
          <OrderHistory
            orders={orders}
            storageError={orderHistoryError}
            onCancelOrder={onCancelOrder}
            onReorderOrder={onReorderOrder}
          />
        ) : showCheckout ? (
          <Checkout
            onBackToCart={onBackToCart}
            onOrderSaved={onOrderSaved}
            onContinueShopping={handleContinueShopping}
          />
        ) : (
          <Outlet context={shop} />
        )}
      </main>
      {!isAdminPage && <Footer />}
    </>
  );

  return (
    <>
      {isFooterPinnedPage ? (
        <div className="site-page-shell--pinned-footer">{pageContent}</div>
      ) : (
        pageContent
      )}
      <Cart
        isOpen={showCart && !showCheckout && !showOrderHistory}
        onClose={shop.closeCart}
        onContinueShopping={shop.closeCart}
        onCheckout={shop.startCheckout}
      />
    </>
  );
}
