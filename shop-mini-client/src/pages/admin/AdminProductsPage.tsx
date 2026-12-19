import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import type { Product } from "../../data/products";
import type { Category } from "../../types/api";
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProducts,
  updateProduct,
  uploadProductImage,
} from "../../services/productService";
import type { ProductInput } from "../../services/productService";
import { getErrorMessage } from "../../services/api";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { formatPrice } from "../../utils/format";

const EMPTY_FORM: ProductInput = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
};

const PAGE_SIZE = 8;
const LOW_STOCK_THRESHOLD = 10;

type FormErrors = Partial<Record<keyof ProductInput, string>>;
type StockFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";
type PriceFilter = "all" | "under-300" | "300-500" | "over-500";
type SortOption =
  | "newest"
  | "name-asc"
  | "price-asc"
  | "price-desc"
  | "stock-asc"
  | "stock-desc";

function getStockStatus(stock: number) {
  if (stock === 0) {
    return { label: "Hết hàng", className: "out" };
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return { label: "Sắp hết", className: "low" };
  }
  return { label: "Còn hàng", className: "available" };
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewError, setPreviewError] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const response = await getProducts({ limit: 50 });
      setProducts(response.items);
      setError("");
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, stockFilter, priceFilter, sortBy]);

  const stats = useMemo(
    () => ({
      total: products.length,
      available: products.filter(
        (product) => product.stock > LOW_STOCK_THRESHOLD,
      ).length,
      low: products.filter(
        (product) =>
          product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD,
      ).length,
      out: products.filter((product) => product.stock === 0).length,
    }),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword);
      const matchesCategory =
        !categoryFilter || String(product.categoryId) === categoryFilter;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in-stock" &&
          product.stock > LOW_STOCK_THRESHOLD) ||
        (stockFilter === "low-stock" &&
          product.stock > 0 &&
          product.stock <= LOW_STOCK_THRESHOLD) ||
        (stockFilter === "out-of-stock" && product.stock === 0);
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under-300" && product.price < 300000) ||
        (priceFilter === "300-500" &&
          product.price >= 300000 &&
          product.price <= 500000) ||
        (priceFilter === "over-500" && product.price > 500000);
      return matchesSearch && matchesCategory && matchesStock && matchesPrice;
    });

    return [...result].sort((first, second) => {
      switch (sortBy) {
        case "name-asc":
          return first.name.localeCompare(second.name, "vi");
        case "price-asc":
          return first.price - second.price;
        case "price-desc":
          return second.price - first.price;
        case "stock-asc":
          return first.stock - second.stock;
        case "stock-desc":
          return second.stock - first.stock;
        default:
          return second.id - first.id;
      }
    });
  }, [products, search, categoryFilter, stockFilter, priceFilter, sortBy]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const visibleProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const validateForm = () => {
    const errors: FormErrors = {};
    if (form.name.trim().length < 2) {
      errors.name = "Tên sản phẩm tối thiểu 2 ký tự.";
    }
    if (!Number.isFinite(form.price) || form.price <= 0) {
      errors.price = "Giá bán phải lớn hơn 0.";
    }
    if (!Number.isInteger(form.stock) || form.stock < 0) {
      errors.stock = "Tồn kho phải là số nguyên không âm.";
    }
    if (!form.categoryId) {
      errors.categoryId = "Vui lòng chọn danh mục.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const updateForm = <K extends keyof ProductInput>(
    field: K,
    value: ProductInput[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setPreviewUrl("");
    setPreviewError(false);
    setFormErrors({});
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setStockFilter("all");
    setPriceFilter("all");
    setSortBy("newest");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const input: ProductInput = {
        ...form,
        name: form.name.trim(),
        image: form.image.trim(),
        description: form.description.trim(),
      };
      if (editingId) {
        await updateProduct(editingId, input);
        setMessage("Đã cập nhật sản phẩm.");
      } else {
        await createProduct(input);
        setMessage("Đã thêm sản phẩm mới.");
      }
      resetForm();
      await load();
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ảnh phải nhỏ hơn hoặc bằng 5MB.");
      return;
    }

    setError("");
    setPreviewError(false);
    setUploading(true);
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    let uploaded = false;
    try {
      const uploadedUrl = await uploadProductImage(file);
      setForm((current) => ({ ...current, image: uploadedUrl }));
      setPreviewUrl(uploadedUrl);
      setPreviewError(false);
      uploaded = true;
      setMessage("Đã tải ảnh lên.");
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      if (uploaded) {
        URL.revokeObjectURL(localPreview);
      }
      setUploading(false);
      event.target.value = "";
    }
  };

  const removeImage = () => {
    setForm((current) => ({ ...current, image: "" }));
    setPreviewUrl("");
    setPreviewError(false);
    setMessage("Đã xóa ảnh khỏi form.");
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      stock: product.stock,
      categoryId: product.categoryId ?? 0,
      image: product.image,
      description: product.description ?? "",
    });
    setPreviewUrl(product.image);
    setPreviewError(false);
    setFormErrors({});
    setMessage("");
    setError("");
    document
      .getElementById("admin-product-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    setError("");
    setMessage("");
    setDeletingId(product.id);
    try {
      await deleteProduct(product.id);
      setMessage("Đã xóa sản phẩm.");
      await load();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <header className="admin-page-header">
          <div>
            <span className="admin-kicker">QUẢN LÝ CỬA HÀNG</span>
            <h1>Quản lý sản phẩm</h1>
            <p>Thêm, cập nhật và theo dõi tình trạng tồn kho.</p>
          </div>
          <a className="admin-view-store" href="/products">
            Xem cửa hàng
          </a>
        </header>

        {error && <p className="admin-alert error" role="alert">{error}</p>}
        {message && <p className="admin-alert success" role="status">{message}</p>}

        <section className="admin-stat-grid product-stat-grid">
          <article className="admin-stat-card stat-total">
            <span aria-hidden="true">▦</span>
            <div><small>Tổng sản phẩm</small><strong>{stats.total}</strong></div>
          </article>
          <article className="admin-stat-card stat-in-stock">
            <span aria-hidden="true">✓</span>
            <div><small>Còn hàng</small><strong>{stats.available}</strong></div>
          </article>
          <article className="admin-stat-card stat-low-stock">
            <span aria-hidden="true">!</span>
            <div><small>Sắp hết hàng</small><strong>{stats.low}</strong></div>
          </article>
          <article className="admin-stat-card stat-out-stock">
            <span aria-hidden="true">×</span>
            <div><small>Hết hàng</small><strong>{stats.out}</strong></div>
          </article>
        </section>

        <section id="admin-product-form" className="admin-product-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">
                {editingId ? "CẬP NHẬT" : "SẢN PHẨM MỚI"}
              </span>
              <h2>{editingId ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
            </div>
            {editingId && (
              <button type="button" className="admin-text-button" onClick={resetForm}>
                Hủy chỉnh sửa
              </button>
            )}
          </div>

          <form className="form admin-product-form" onSubmit={handleSubmit}>
            <div className="admin-form-fields">
              <div className="admin-form-group">
                <span className="admin-group-title">Thông tin cơ bản</span>
                <label>
                  Tên sản phẩm *
                  <input
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    className={formErrors.name ? "input-error" : ""}
                    placeholder="Nhập tên sản phẩm"
                  />
                  {formErrors.name && (
                    <small className="field-error">{formErrors.name}</small>
                  )}
                </label>

                <label>
                  Danh mục *
                  <select
                    value={form.categoryId}
                    onChange={(event) =>
                      updateForm("categoryId", Number(event.target.value))
                    }
                    className={formErrors.categoryId ? "input-error" : ""}
                  >
                    <option value={0}>Chọn danh mục</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.categoryId && (
                    <small className="field-error">
                      {formErrors.categoryId}
                    </small>
                  )}
                </label>

                <label>
                  Mô tả
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    rows={4}
                    maxLength={1000}
                    placeholder="Mô tả ngắn về sản phẩm"
                  />
                  <small className="admin-char-count">
                    {form.description.length}/1000 ký tự
                  </small>
                </label>
              </div>

              <div className="admin-form-group">
                <span className="admin-group-title">Giá và tồn kho</span>
                <div className="admin-form-row">
                  <label>
                    Giá bán (đ) *
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.price === 0 ? "" : form.price}
                      placeholder="Ví dụ: 120.000"
                      onChange={(event) =>
                        updateForm("price", Number(event.target.value))
                      }
                      className={formErrors.price ? "input-error" : ""}
                    />
                    {formErrors.price && (
                      <small className="field-error">{formErrors.price}</small>
                    )}
                  </label>
                  <label>
                    Tồn kho *
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock === 0 && !editingId ? "" : form.stock}
                      placeholder="Ví dụ: 25"
                      onChange={(event) =>
                        updateForm("stock", Number(event.target.value))
                      }
                      className={formErrors.stock ? "input-error" : ""}
                    />
                    {formErrors.stock && (
                      <small className="field-error">{formErrors.stock}</small>
                    )}
                  </label>
                </div>
              </div>
            </div>

            <div className="admin-image-editor">
              <span className="admin-field-label">Hình ảnh sản phẩm</span>
              <div
                className="admin-image-preview"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files?.[0];
                  if (!file) return;
                  const input = document.createElement("input");
                  input.type = "file";
                  const dataTransfer = new DataTransfer();
                  dataTransfer.items.add(file);
                  input.files = dataTransfer.files;
                  handleImageFile({
                    target: input,
                  } as unknown as ChangeEvent<HTMLInputElement>);
                }}
              >
                {previewUrl && !previewError ? (
                  <img
                    src={previewUrl}
                    alt="Xem trước sản phẩm"
                    onError={() => setPreviewError(true)}
                  />
                ) : (
                  <div className="admin-image-placeholder">
                    <span aria-hidden="true">＋</span>
                    <p>{previewUrl ? "Không tải được ảnh" : "Chưa có ảnh"}</p>
                  </div>
                )}
              </div>
              <label className="admin-upload-button">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleImageFile}
                  disabled={uploading}
                />
                {uploading
                  ? "Đang tải ảnh..."
                  : previewUrl
                    ? "Thay ảnh"
                    : "Kéo thả hoặc chọn ảnh"}
              </label>
              {previewUrl && (
                <button
                  type="button"
                  className="admin-remove-image"
                  onClick={removeImage}
                >
                  Xóa ảnh
                </button>
              )}
              <small>Tối đa 5MB. JPG, PNG hoặc WEBP.</small>
              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-refresh-button"
                  onClick={resetForm}
                  disabled={submitting || uploading}
                >
                  Làm mới
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={resetForm}
                >
                  Hủy
                </button>
                <button className="btn" type="submit" disabled={submitting || uploading}>
                  {submitting
                    ? "Đang lưu..."
                    : editingId
                      ? "Cập nhật sản phẩm"
                      : "Thêm sản phẩm"}
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="admin-products-table-panel">
          <div className="admin-panel-heading admin-table-heading">
            <div>
              <span className="admin-kicker">DANH SÁCH</span>
              <h2>Sản phẩm ({filteredProducts.length})</h2>
            </div>
          </div>

          <div className="admin-product-filters">
            <label className="admin-search-field">
              <span aria-hidden="true">⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm theo tên hoặc danh mục..."
              />
            </label>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="">Tất cả danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <select value={stockFilter} onChange={(event) => setStockFilter(event.target.value as StockFilter)}>
              <option value="all">Tất cả tồn kho</option>
              <option value="in-stock">Còn hàng (&gt;10)</option>
              <option value="low-stock">Sắp hết (1-10)</option>
              <option value="out-of-stock">Hết hàng</option>
            </select>
            <button
              type="button"
              className="admin-clear-filters"
              onClick={clearFilters}
            >
              Xóa bộ lọc
            </button>
            <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value as PriceFilter)}>
              <option value="all">Mọi mức giá</option>
              <option value="under-300">Dưới 300.000 đ</option>
              <option value="300-500">300.000 - 500.000 đ</option>
              <option value="over-500">Trên 500.000 đ</option>
            </select>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortOption)}>
              <option value="newest">Mới nhất</option>
              <option value="name-asc">Tên A-Z</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
              <option value="stock-asc">Tồn kho tăng dần</option>
              <option value="stock-desc">Tồn kho giảm dần</option>
            </select>
          </div>

          {loading ? (
            <p className="admin-loading" role="status">Đang tải sản phẩm...</p>
          ) : visibleProducts.length === 0 ? (
            <p className="admin-empty">Không tìm thấy sản phẩm phù hợp.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-product-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Giá bán</th>
                    <th>Tồn kho</th>
                    <th>Danh mục</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.map((product) => {
                    const status = getStockStatus(product.stock);
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-name">
                            <img src={product.image || "/images/AoThun.jpg"} alt="" />
                            <div>
                              <strong>{product.name}</strong>
                              <small>#{product.id}</small>
                            </div>
                          </div>
                        </td>
                        <td><strong>{formatPrice(product.price)}</strong></td>
                        <td>{product.stock}</td>
                        <td>{product.category}</td>
                        <td>
                          <span className={`admin-stock-status ${status.className}`}>
                            {status.label}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button type="button" onClick={() => setSelectedProduct(product)}>Xem</button>
                            <button type="button" onClick={() => handleEdit(product)}>Sửa</button>
                            <button
                              type="button"
                              className="danger"
                              disabled={deletingId === product.id}
                              onClick={() => handleDelete(product)}
                            >
                              {deletingId === product.id ? "..." : "Xóa"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pageCount > 1 && (
            <div className="admin-pagination">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
                ← Trước
              </button>
              <span>Trang {page}/{pageCount}</span>
              <button type="button" disabled={page === pageCount} onClick={() => setPage(page + 1)}>
                Sau →
              </button>
            </div>
          )}
        </section>

        {selectedProduct && (
          <div className="admin-modal-backdrop" role="presentation" onClick={() => setSelectedProduct(null)}>
            <section
              className="admin-product-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="admin-modal-close"
                aria-label="Đóng"
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
              <img
                src={selectedProduct.image || "/images/AoThun.jpg"}
                alt={selectedProduct.name}
              />
              <span className="admin-kicker">{selectedProduct.category}</span>
              <h2 id="product-modal-title">{selectedProduct.name}</h2>
              <p>{selectedProduct.description || "Chưa có mô tả."}</p>
              <div className="admin-modal-details">
                <span>Giá: <strong>{formatPrice(selectedProduct.price)}</strong></span>
                <span>Tồn kho: <strong>{selectedProduct.stock}</strong></span>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
