import StoreLayout from '../components/StoreLayout.jsx'
import { useCart } from '../context/CartContext.jsx'

function Checkout({ isAuthenticated, onNavigate }) {
  const { totalLabel, itemCount, clearCart } = useCart()

  function finishOrder() {
    clearCart()
    onNavigate('landing')
  }

  return (
    <StoreLayout isAuthenticated={isAuthenticated} onNavigate={onNavigate} showPromo={false}>
      <div className="store-message checkout-done">
        <h1>Pesanan Berhasil!</h1>
        <p>
          Terima kasih. {itemCount} item dengan total {totalLabel} sedang diproses.
        </p>
        <button type="button" className="button button--orange" onClick={finishOrder}>
          Kembali ke Beranda
        </button>
      </div>
    </StoreLayout>
  )
}

export default Checkout
