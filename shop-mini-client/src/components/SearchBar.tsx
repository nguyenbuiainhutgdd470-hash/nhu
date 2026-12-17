import type { ProductSort } from "../types/api";

type Props = {
  keyword: string;
  sort: ProductSort;
  onKeywordChange: (value: string) => void;
  onSortChange: (value: ProductSort) => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="container search-bar">
      <div className="search-input-wrapper">
        <span className="search-icon" aria-hidden="true">
          🔍
        </span>
        <input
          type="text"
          placeholder="Tìm sản phẩm..."
          value={props.keyword}
          onChange={(event) => props.onKeywordChange(event.target.value)}
        />
        <button
          className="search-clear"
          type="button"
          aria-label="Xóa từ khóa tìm kiếm"
          disabled={!props.keyword}
          onClick={() => props.onKeywordChange("")}
        >
          ✕
        </button>
      </div>
      <select
        value={props.sort}
        onChange={(event) =>
          props.onSortChange(event.target.value as ProductSort)
        }
      >
        <option value="newest">Mới nhất</option>
        <option value="price_asc">Giá tăng dần</option>
        <option value="price_desc">Giá giảm dần</option>
      </select>
    </div>
  );
}
