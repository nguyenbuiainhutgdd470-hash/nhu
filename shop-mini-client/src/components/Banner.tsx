
export default function Banner() {
  return (
    <section className="banner container">
      <div className="banner-content">
        <p className="banner-eyebrow">Ưu đãi đặc biệt tại <span aria-hidden="true">♡</span></p>
        <h1>Ái Như Store!</h1>
        <p>
          Khám phá các sản phẩm chất lượng với mức giá hấp dẫn.
        </p>
        <button className="banner-btn">Mua ngay</button>
      </div>
      <div className="banner-illustration" aria-hidden="true">
        <span className="gift-box gift-box-small"></span>
        <span className="gift-box gift-box-large"></span>
        <span className="shopping-bag shopping-bag-back"></span>
        <span className="shopping-bag shopping-bag-front"></span>
        <span className="banner-flower banner-flower-one">❀</span>
        <span className="banner-flower banner-flower-two">✿</span>
        <span className="banner-sparkle banner-sparkle-one"></span>
        <span className="banner-sparkle banner-sparkle-two"></span>
      </div>
    </section>
  );
}
