import ProductDetailPanel from '../components/product-detail/ProductDetailPanel.jsx'
import StoreLayout from '../components/StoreLayout.jsx'
import { getProductById } from '../data/localData.js'
import { useCart } from '../context/CartContext.jsx'

function ProductDetail({ productId, isAuthenticated, onNavigate }) {
  const { addItem } = useCart()
  const product = getProductById(productId)

  if (!product) {
    return (
      <StoreLayout isAuthenticated={isAuthenticated} onNavigate={onNavigate}>
        <div className="store-message">
          <h1>Produk tidak ditemukan</h1>
          <button type="button" className="button button--orange" onClick={() => onNavigate('shop')}>
            Kembali ke Belanja
          </button>
        </div>
      </StoreLayout>
    )
  }

  function handleAddToCart(id, quantity) {
    addItem(id, quantity)
    onNavigate('cart')
  }

  return (
    <StoreLayout isAuthenticated={isAuthenticated} onNavigate={onNavigate}>
      <ProductDetailPanel product={product} onNavigate={onNavigate} onAddToCart={handleAddToCart} />
    </StoreLayout>
  )
}

export default ProductDetail
