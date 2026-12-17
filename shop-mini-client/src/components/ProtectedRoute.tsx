import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { useAuth } from "../hooks/useAuth";

type Props = {
  children: ReactNode;
  role?: "admin";
};

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="container status">Đang kiểm tra đăng nhập...</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (role && user.role !== role) {
    return (
      <p className="container status error">
        Bạn không có quyền truy cập trang này.
      </p>
    );
  }

  return children;
}
