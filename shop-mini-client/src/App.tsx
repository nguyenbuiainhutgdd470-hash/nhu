import { useCallback, useState } from "react";
import { Route, Routes, useNavigate } from "react-router";

import Layout from "./components/Layout";
import AboutPage from "./pages/AboutPage";
import CartPage from "./pages/CartPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import CategoryPage from "./pages/CategoryPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ProtectedRoute from "./components/ProtectedRoute";
import type { Product } from "./data/products";
import { useCart } from "./hooks/useCart";
import type { Order } from "./utils/orders";
import { addToCart as addCartItem } from "./utils/cart";
import { getProducts } from "./services/productService";
import {
  cancelStoredOrder,
  getCartValidationError,
  getStoredOrders,
} from "./utils/orders";
import "./App.css";

type OrderHistoryState = {
  orders: Order[];
  error: string | null;
};

function loadOrderHistory(): OrderHistoryState {
  try {
    return { orders: getStoredOrders(), error: null };
  } catch (error) {
    console.error("Không thể đọc lịch sử đơn hàng.", error);
    return {
      orders: [],
      error:
        error instanceof Error
          ? error.message
          : "Không thể đọc lịch sử đơn hàng đã lưu.",
    };
  }
}

function App() {
  const navigate = useNavigate();
  const { items: cartItems, add, clear } = useCart();
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrderHistory, setShowOrderHistory] = useState(false);
  const [orderHistory, setOrderHistory] = useState<OrderHistoryState>(
    loadOrderHistory,
  );
  const closeCart = useCallback(() => setShowCart(false), []);
  const openCart = useCallback(() => {
    setShowCart(true);
    setShowCheckout(false);
    setShowOrderHistory(false);
  }, []);
  const goHome = useCallback(() => {
    setShowCart(false);
    setShowCheckout(false);
    setShowOrderHistory(false);
  }, []);

  const startCheckout = useCallback(() => {
    if (!getCartValidationError(cartItems)) {
      setShowCart(false);
      setShowCheckout(false);
      setShowOrderHistory(false);
      navigate("/checkout");
    }
  }, [cartItems, navigate]);

  const handleOrderSaved = (order: Order) => {
    clear();
    setOrderHistory((current) => ({
      orders: [order, ...current.orders],
      error: null,
    }));
  };

  const handleCancelOrder = (orderId: string): Order => {
    const cancelledOrder = cancelStoredOrder(orderId);
    setOrderHistory((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === cancelledOrder.id ? cancelledOrder : order,
      ),
    }));
    return cancelledOrder;
  };

  const handleReorderOrder = async (order: Order): Promise<string> => {
    const productPage = await getProducts({ limit: 50 });
    const products = productPage.items;
    let updatedCart = [...cartItems];
    const additions: { product: Product; quantity: number }[] = [];
    const skippedItems: string[] = [];

    for (const orderItem of order.items) {
      const product = products.find(
        (candidate) => candidate.id === orderItem.productId,
      );
      if (!product) {
        skippedItems.push(`${orderItem.name}: sản phẩm không còn trong danh mục`);
        continue;
      }

      const existingItem = updatedCart.find(
        (item) => item.product.id === product.id,
      );
      const availableQuantity = product.stock - (existingItem?.quantity ?? 0);
      if (!Number.isInteger(orderItem.quantity) || orderItem.quantity < 1) {
        skippedItems.push(`${product.name}: số lượng đơn hàng không hợp lệ`);
        continue;
      }

      if (orderItem.quantity > availableQuantity) {
        skippedItems.push(
          `${product.name}: chỉ còn có thể thêm ${Math.max(availableQuantity, 0)}`,
        );
        continue;
      }

      const nextCart = addCartItem(
        updatedCart,
        product,
        orderItem.quantity,
      );
      if (nextCart === updatedCart) {
        skippedItems.push(`${product.name}: không thể thêm số lượng này`);
        continue;
      }

      updatedCart = nextCart;
      additions.push({ product, quantity: orderItem.quantity });
    }

    for (const addition of additions) {
      add(addition.product, addition.quantity);
    }

    const addedMessage =
      additions.length > 0
        ? `Đã thêm ${additions.length} mặt hàng vào giỏ.`
        : "Không có sản phẩm nào được thêm vào giỏ.";
    return skippedItems.length > 0
      ? `${addedMessage} Không thể thêm: ${skippedItems.join("; ")}.`
      : addedMessage;
  };

  const shop = {
    openCart,
    closeCart,
    goHome,
    startCheckout,
  };

  return (
    <Routes>
      <Route
        element={
          <Layout
            shop={shop}
            showCart={showCart}
            showCheckout={showCheckout}
            showOrderHistory={showOrderHistory}
            orders={orderHistory.orders}
            orderHistoryError={orderHistory.error}
            onOrdersClick={() => {
              setShowCart(false);
              setShowCheckout(false);
              setShowOrderHistory(false);
              navigate("/my-orders");
            }}
            onBackToCart={() => setShowCheckout(false)}
            onOrderSaved={handleOrderSaved}
            onContinueShopping={goHome}
            onCancelOrder={handleCancelOrder}
            onReorderOrder={handleReorderOrder}
          />
        }
      >
        <Route index element={<HomePage />} />
        <Route path="products" element={<HomePage showBanner={false} />} />
        <Route path="category/:name" element={<CategoryPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route
          path="checkout"
          element={<CheckoutPage />}
        />
        <Route
          path="orders/:id"
          element={<OrderSuccessPage />}
        />
        <Route
          path="my-orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/products"
          element={
            <ProtectedRoute role="admin">
              <AdminProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/orders"
          element={
            <ProtectedRoute role="admin">
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
