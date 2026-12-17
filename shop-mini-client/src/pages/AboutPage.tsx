export default function AboutPage() {
  return (
    <section className="container page-message about-page">
      <h1>Giới thiệu Ái Như Store</h1>
      <p>
        Ái Như Store là cửa hàng trực tuyến dành cho những nhu cầu mua sắm
        hằng ngày, từ thời trang, điện tử, gia dụng đến phụ kiện.
      </p>
      <p>
        Khách hàng có thể tìm kiếm sản phẩm, lọc theo danh mục, xem thông tin
        chi tiết, thêm hàng vào giỏ và theo dõi lịch sử đơn hàng một cách thuận
        tiện.
      </p>
      <div>
        <h2>Điểm nổi bật</h2>
        <ul className="about-technologies">
          <li>Danh mục sản phẩm rõ ràng</li>
          <li>Tìm kiếm và sắp xếp nhanh</li>
          <li>Giỏ hàng dễ quản lý</li>
          <li>Thông tin đơn hàng được lưu lại</li>
        </ul>
      </div>
    </section>
  );
}
