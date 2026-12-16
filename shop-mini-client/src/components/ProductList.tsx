
import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
};

export default function ProductList({ title, items }: Props) {
  return (
    <section className="container">
      <div className="product-section-heading">
        <h2 className="section-title">
          <span aria-hidden="true">♥</span>
          {title}
        </h2>
        {title === "Sản phẩm nổi bật" ? (
          <button type="button" className="view-all-link">Xem tất cả <span>→</span></button>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
            />
          ))}
        </div>
      ) : (
        <p className="product-empty-state" role="status">
          Không tìm thấy sản phẩm phù hợp.
        </p>
      )}
    </section>
  );
}
