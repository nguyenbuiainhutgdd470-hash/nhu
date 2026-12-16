import express from "express";
import cors from "cors";
import { z } from "zod";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import {
  errorHandler,
  notFound
} from "./middlewares/errorHandler.js";

z.config(z.locales.vi());

const app = express();

// Middleware dùng chung
app.use(cors());
app.use(express.json());

// Kiểm tra server còn sống
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString()
  });
});

// Nhóm route sản phẩm
app.use("/api/products", productRoutes);

// Nhóm route danh mục
app.use("/api/categories", categoryRoutes);

// Nhóm route đơn hàng
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
