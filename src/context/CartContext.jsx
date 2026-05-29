import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProductById, SHIPPING_FEE } from '../data/localData.js'
import { formatRupiah } from '../utils/formatPrice.js'

const CART_STORAGE_KEY = 'revivo-cart'

const CartContext = createContext(null)

function readStoredCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart)

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const lines = useMemo(
    () =>
      items
        .map((line) => {
          const product = getProductById(line.productId)
          if (!product) return null
          const quantity = Math.max(1, Math.min(line.quantity, product.stock))
          return {
            productId: product.id,
            product,
            quantity,
            lineTotal: product.priceValue * quantity,
            lineSavings: (product.oldPriceValue - product.priceValue) * quantity,
          }
        })
        .filter(Boolean),
    [items],
  )

  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const totalSavings = lines.reduce((sum, line) => sum + line.lineSavings, 0)
  const total = subtotal + (lines.length ? SHIPPING_FEE : 0)

  function addItem(productId, quantity = 1) {
    const product = getProductById(productId)
    if (!product) return

    setItems((current) => {
      const existing = current.find((line) => line.productId === productId)
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stock)
        return current.map((line) =>
          line.productId === productId ? { ...line, quantity: nextQty } : line,
        )
      }
      return [...current, { productId, quantity: Math.min(quantity, product.stock) }]
    })
  }

  function setQuantity(productId, quantity) {
    const product = getProductById(productId)
    if (!product) return

    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    const nextQty = Math.min(quantity, product.stock)
    setItems((current) =>
      current.map((line) => (line.productId === productId ? { ...line, quantity: nextQty } : line)),
    )
  }

  function removeItem(productId) {
    setItems((current) => current.filter((line) => line.productId !== productId))
  }

  function clearCart() {
    setItems([])
  }

  const value = {
    lines,
    itemCount,
    subtotal,
    totalSavings,
    shippingFee: SHIPPING_FEE,
    total,
    subtotalLabel: formatRupiah(subtotal),
    totalLabel: formatRupiah(total),
    savingsLabel: formatRupiah(totalSavings),
    shippingLabel: formatRupiah(SHIPPING_FEE),
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
