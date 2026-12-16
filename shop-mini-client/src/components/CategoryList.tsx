
type Props = {
  categories: string[];
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
};

export default function CategoryList({
  categories,
  selectedCategory,
  onCategorySelect,
}: Props) {
  const allCategories = ["Tất cả", ...categories];
  const categoryIcons: Record<string, string> = {
    "Tất cả": "✣",
    "Thời trang": "♢",
    "Điện tử": "◉",
    "Gia dụng": "⌂",
    "Phụ kiện": "♢",
  };

  return (
    <section className="container category-section">
      <h2 className="section-title category-title">
        <span aria-hidden="true">❀</span>
        Danh mục sản phẩm
      </h2>

      <div className="category-list">
        {allCategories.map((category) => (
          <button
            className={`category-item${selectedCategory === category ? " active" : ""}`}
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => onCategorySelect(category)}
          >
            <span className="category-icon" aria-hidden="true">
              {categoryIcons[category] ?? "♡"}
            </span>
            {category}
          </button>
        ))}
      </div>
    </section>
  );
}
