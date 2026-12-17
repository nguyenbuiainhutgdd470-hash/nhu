
import type { Category } from "../types/api";

type Props = {
  categories: Category[];
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
};

export default function CategoryList({
  categories,
  selectedCategory,
  onCategorySelect,
}: Props) {
  const allCategories = [
    {
      id: "",
      name: "Tất cả",
      productCount: categories.reduce(
        (total, category) => total + category.productCount,
        0,
      ),
    },
    ...categories,
  ];

  return (
    <section className="container category-section">
      <h2 className="section-title category-title">
        <span aria-hidden="true">❀</span>
        Danh mục sản phẩm
      </h2>

      <div className="category-list">
        {allCategories.map((category) => (
          <button
            className={`category-item${selectedCategory === String(category.id) ? " active" : ""}`}
            key={category.id || "all"}
            type="button"
            aria-pressed={selectedCategory === String(category.id)}
            onClick={() => onCategorySelect(String(category.id))}
          >
            <span className="category-icon" aria-hidden="true">
              ✦
            </span>
            <span>{category.name}</span>
            <span className="category-count">{category.productCount}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
