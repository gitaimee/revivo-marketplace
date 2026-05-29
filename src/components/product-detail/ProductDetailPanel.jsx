import { useState } from 'react'
import { getCategoryLabel, getProductsByIds } from '../../data/localData.js'
import { savingsPercent } from '../../utils/formatPrice.js'
import ProductCard from '../ProductCard.jsx'
import QuantityStepper from '../QuantityStepper.jsx'
import ProductSellerCard from './ProductSellerCard.jsx'

const TABS = [
  { id: 'description', label: 'DESKRIPSI' },
  { id: 'specs', label: 'SPESIFIKASI' },
  { id: 'reviews', label: 'REVIEW' },
]

function ProductDetailPanel({ product, onNavigate, onAddToCart }) {
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [activeImage, setActiveImage] = useState(0)
  const similar = getProductsByIds(product.similarIds)
  const discount = savingsPercent(product.priceValue, product.oldPriceValue)

  function handleAddToCart() {
    onAddToCart(product.id, quantity)
  }

  return (
    <div className="product-detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => onNavigate('landing')}>
          Home
        </button>
        <span aria-hidden="true"> / </span>
        <button type="button" onClick={() => onNavigate('shop', { category: product.category })}>
          {getCategoryLabel(product.category)}
        </button>
        <span aria-hidden="true"> / </span>
        <span>{product.name}</span>
      </nav>

      <div className="product-detail__hero">
        <div className="product-detail__gallery">
          <img
            className="product-detail__main-image"
            src={product.gallery[activeImage] ?? product.image}
            alt={product.name}
          />
          <div className="product-detail__thumbs">
            {product.gallery.map((src, index) => (
              <button
                key={`${product.id}-thumb-${index}`}
                type="button"
                className={index === activeImage ? 'active' : ''}
                onClick={() => setActiveImage(index)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="product-detail__buy">
          <h1>{product.name}</h1>
          <div className="product-detail__badges">
            <span className="product-detail__score">{product.score} Kondisi</span>
            <span className="status-badge status-badge--large">{product.badge}</span>
          </div>

          <div className="product-detail__price-box">
            <div className="product-detail__price-row">
              <strong>{product.price}</strong>
              <span>{product.oldPrice}</span>
            </div>
            {discount > 0 && <span className="product-detail__savings">HEMAT {discount}%</span>}
          </div>

          <div className="product-detail__quantity">
            <span>Jumlah:</span>
            <QuantityStepper
              value={quantity}
              min={1}
              max={product.stock}
              onChange={setQuantity}
            />
            <span className="product-detail__stock">Stok: {product.stock} unit</span>
          </div>

          <ProductSellerCard
            seller={product.seller}
            onChat={() => {
              if (product.sellerId.startsWith('user-')) {
                onNavigate('chat', {
                  threadId: product.sellerId,
                  chatBootstrap: {
                    id: product.sellerId,
                    name: product.seller.shopName,
                    avatar: product.seller.avatar,
                    location: product.seller.location,
                    unread: 0,
                    online: true,
                    preview: 'Halo! Terima kasih sudah melihat listing saya.',
                    time: 'Baru',
                    messages: [
                      {
                        id: 'welcome',
                        sender: 'them',
                        text: 'Halo! Terima kasih sudah melihat listing saya. Ada yang ingin ditanyakan?',
                        time: 'Baru',
                      },
                    ],
                  },
                })
                return
              }
              onNavigate('chat', { threadId: product.sellerId })
            }}
          />

          <div className="product-detail__actions">
            <button type="button" className="button button--cart" onClick={handleAddToCart}>
              TAMBAH KE KERANJANG
            </button>
          </div>
        </div>
      </div>

      <section className="product-detail__tabs">
        <div className="product-detail__tab-list" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? 'active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="product-detail__tab-panel">
            <p>{product.description || 'Produk second berkualitas dari Revivo.'}</p>
            {product.features.length > 0 && (
              <>
                <h2>Fitur Unggulan:</h2>
                <ul className="feature-list">
                  {product.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="product-detail__tab-panel product-detail__specs">
            <h2>Spesifikasi Teknis:</h2>
            {product.specs.length > 0 ? (
              <dl>
                {product.specs.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>Spesifikasi lengkap tersedia saat checkout.</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="product-detail__tab-panel">
            <p>Belum ada ulasan untuk produk ini. Jadilah yang pertama!</p>
          </div>
        )}
      </section>

      {similar.length > 0 && (
        <section className="product-detail__similar">
          <h2>PRODUK SERUPA</h2>
          <div className="product-grid product-grid--similar">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} onSelect={(id) => onNavigate('product-detail', { productId: id })} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductDetailPanel
