import { useEffect, useState } from "react";

import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import Pagination from "../components/Pagination";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import { getErrorMessage } from "../services/api";
import { getCategories, getProducts } from "../services/productService";
import type { Category, ProductPage, ProductSort } from "../types/api";

type Props = {
  showBanner?: boolean;
};

export default function HomePage({ showBanner = true }: Props) {
  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => {
      getProducts({
        keyword: keyword || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        sort,
        page,
        limit: 8,
      })
        .then((response) => {
          setData(response);
          setError("");
        })
        .catch((loadError) => setError(getErrorMessage(loadError)))
        .finally(() => setLoading(false));
    }, 400);

    return () => window.clearTimeout(timer);
  }, [keyword, categoryId, sort, page]);

  const changeFilter = (change: () => void) => {
    change();
    setPage(1);
  };

  return (
    <>
      {showBanner && <Banner />}
      <SearchBar
        keyword={keyword}
        sort={sort}
        onKeywordChange={(value) =>
          changeFilter(() => setKeyword(value))
        }
        onSortChange={(value) => changeFilter(() => setSort(value))}
      />
      <CategoryList
        categories={categories}
        selectedCategory={categoryId}
        onCategorySelect={(value) =>
          changeFilter(() => setCategoryId(value))
        }
      />
      {error && (
        <p className="container status error" role="alert">
          {error}
        </p>
      )}
      {loading && !data && (
        <p className="container status" role="status">
          Đang tải sản phẩm...
        </p>
      )}
      {data && (
        <div className={loading ? "loading-fade" : ""}>
          {data.items.length === 0 ? (
            <p className="container product-empty-state" role="status">
              Không tìm thấy sản phẩm phù hợp.
            </p>
          ) : (
            <ProductList title="Sản phẩm" items={data.items} />
          )}
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={setPage}
          />
        </div>
      )}
    </>
  );
}
