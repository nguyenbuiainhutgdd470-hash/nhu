import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import uploadRoutes, { uploadsDir } from "./routes/upload.routes.js";
import {
  errorHandler,
  notFound
} from "./middlewares/errorHandler.js";

z.config(z.locales.vi());

const app = express();

// Middleware dùng chung
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("Thiếu JWT_SECRET trong .env (cần ít nhất 32 ký tự)");
}

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static(uploadsDir)
);

// Kiểm tra server còn sống
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });

});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);

// Nhóm route sản phẩm
app.use("/api/products", productRoutes);

// Nhóm route danh mục
app.use("/api/categories", categoryRoutes);

// Nhóm route đơn hàng
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
