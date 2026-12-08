import { useState } from 'react'
import ProductViewer from './components/ProductViewer'

const products = [
  { id: 'chair', name: 'Forma Lounge Chair', category: 'КРЕСЛО', price: '38 900 сом', description: 'Лаконичное кресло с мягкой обивкой и выразительным силуэтом. Продуманная форма создана для комфортного отдыха.', material: 'Дуб · букле', color: 'Тёплый бежевый' },
  { id: 'chair2', name: 'Forma Lounge Chair', category: 'КРЕСЛО', price: '38 900 сом', description: 'Тот же предмет в другом цветовом исполнении.', material: 'Дуб · букле', color: 'Тёмный орех' },
]

function App() {
  const [selected, setSelected] = useState(0)
  const [liked, setLiked] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const product = products[selected]

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Furniture Studio home">
          <span className="brand-mark">F.</span>
          <span>FURNITURE<span className="brand-light">STUDIO</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Главная навигация">
          <a href="#collection">Коллекция</a>
          <a href="#about">О студии</a>
          <a href="#details">Доставка</a>
        </nav>
        <button className="cart-button" onClick={() => setCartCount((count) => count + 1)} aria-label="Добавить товар в корзину">
          <span>В корзину</span><span className="cart-count">{cartCount}</span>
        </button>
      </header>

      <main>
        <section className="intro">
          <div className="eyebrow"><span className="eyebrow-line" /> КОЛЛЕКЦИЯ 2026</div>
          <h1>Пространство<br /><em>для жизни.</em></h1>
          <p className="intro-copy">Предметы, в которых сочетаются чистые формы, натуральные материалы и комфорт на каждый день.</p>
        </section>

        <section className="product-layout" id="collection">
          <div className="viewer-column">
            <div className="viewer-heading">
              <span>ИНТЕРАКТИВНЫЙ ПРОСМОТР</span>
              <span className="live-dot">3D MODEL</span>
            </div>
            <ProductViewer modelPath="/models/chair.obj" materialPath="/models/chair.mtl" variant={selected} />
            <div className="viewer-caption">
              <span><span className="mouse-icon">↻</span> Перетаскивайте, чтобы вращать</span>
              <span>Колёсико — масштаб</span>
            </div>
            <div className="thumb-row" aria-label="Варианты цвета">
              <button className={`swatch swatch-beige ${selected === 0 ? 'active' : ''}`} onClick={() => setSelected(0)} aria-label="Бежевый вариант" />
              <button className={`swatch swatch-walnut ${selected === 1 ? 'active' : ''}`} onClick={() => setSelected(1)} aria-label="Ореховый вариант" />
              <span className="swatch-label">ЦВЕТ: {product.color.toUpperCase()}</span>
            </div>
          </div>

          <aside className="product-info">
            <div className="product-index">01 / 04 <span>—</span> LIVING</div>
            <div className="product-category">{product.category}</div>
            <h2>{product.name}</h2>
            <p className="product-description">{product.description}</p>
            <div className="price-row">
              <span className="price">{product.price}</span>
              <span className="price-note">В наличии</span>
            </div>
            <div className="spec-list">
              <div><span>Материал</span><strong>{product.material}</strong></div>
              <div><span>Цвет</span><strong>{product.color}</strong></div>
              <div><span>Артикул</span><strong>FS-001</strong></div>
            </div>
            <div className="action-row">
              <button className="primary-button" onClick={() => setCartCount((count) => count + 1)}>Добавить в корзину <span>↗</span></button>
              <button className={`favorite-button ${liked ? 'is-liked' : ''}`} onClick={() => setLiked(!liked)} aria-label="Добавить в избранное">{liked ? '♥' : '♡'}</button>
            </div>
            <p className="delivery-note"><span>✳</span> Бесплатная доставка по Бишкеку при заказе от 20 000 сом</p>
          </aside>
        </section>

        <section className="bottom-strip" id="about">
          <div><span className="strip-number">01</span><strong>Дизайн вне времени</strong><p>Спокойная эстетика и продуманные детали.</p></div>
          <div><span className="strip-number">02</span><strong>Честные материалы</strong><p>Натуральные фактуры и качественная отделка.</p></div>
          <div><span className="strip-number">03</span><strong>Комфорт каждый день</strong><p>Форма, созданная вокруг человека.</p></div>
        </section>
      </main>
      <footer id="details"><span>© 2026 FURNITURE STUDIO</span><span>DESIGNED FOR EVERYDAY LIVING</span></footer>
    </div>
  )
}

export default App
