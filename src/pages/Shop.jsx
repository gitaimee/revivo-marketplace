import { useEffect, useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import StoreLayout from '../components/StoreLayout.jsx'
import {
  countProductsByCategory,
  getAllProducts,
  shopCategories,
} from '../data/localData.js'
import { parsePriceValue } from '../utils/formatPrice.js'

const SORT_OPTIONS = [
  { id: 'popular', label: 'Populer' },
  { id: 'price-asc', label: 'Harga Terendah' },
  { id: 'price-desc', label: 'Harga Tertinggi' },
  { id: 'score', label: 'Kondisi Terbaik' },
]

function Shop({ isAuthenticated, onNavigate, initialCategory = 'all', initialSearch = '', listingsVersion = 0 }) {
  const [search, setSearch] = useState(initialSearch)
  const [category, setCategory] = useState(initialCategory)

  useEffect(() => {
    setSearch(initialSearch)
  }, [initialSearch])

  useEffect(() => {
    setCategory(initialCategory)
  }, [initialCategory])
  const [sort, setSort] = useState('popular')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('25000000')

  const catalog = useMemo(() => getAllProducts(), [listingsVersion])

  const filtered = useMemo(() => {
    const min = parsePriceValue(minPrice)
    const max = parsePriceValue(maxPrice) || Infinity
    const query = search.trim().toLowerCase()

    let list = catalog.filter((item) => {
      const inCategory = category === 'all' || item.category === category
      const inSearch = !query || item.name.toLowerCase().includes(query)
      const inPrice = item.priceValue >= min && item.priceValue <= max
      return inCategory && inSearch && inPrice
    })

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.priceValue - b.priceValue)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.priceValue - a.priceValue)
    if (sort === 'score') {
      list = [...list].sort(
        (a, b) => parsePriceValue(b.score) - parsePriceValue(a.score),
      )
    }

    return list
  }, [catalog, category, search, sort, minPrice, maxPrice])

  const activeCategory = shopCategories.find((item) => item.id === category)

  return (
    <StoreLayout
      isAuthenticated={isAuthenticated}
      onNavigate={onNavigate}
      initialSearch={initialSearch}
    >
      <div className="shop-shell">
        <aside className="shop-sidebar" aria-label="Filter belanja">
          <section className="shop-filter-card">
            <h2>KATEGORI</h2>
            <ul>
              {shopCategories.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={category === item.id ? 'active' : ''}
                    onClick={() => setCategory(item.id)}
                  >
                    {item.label} ({countProductsByCategory(item.id)})
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="shop-filter-card">
            <h2>HARGA</h2>
            <div className="shop-price-inputs">
              <input
                type="number"
                placeholder="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                aria-label="Harga minimum"
              />
              <input
                type="number"
                placeholder="25000000"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                aria-label="Harga maksimum"
              />
            </div>
            <p className="shop-price-hint">
              Rp {Number(minPrice || 0).toLocaleString('id-ID')} - Rp{' '}
              {Number(maxPrice || 25000000).toLocaleString('id-ID')}
            </p>
          </section>
        </aside>

        <section className="shop-main">
          <div className="shop-toolbar">
            <h1>{activeCategory?.label ?? 'Semua Produk'}</h1>
            <label className="shop-sort">
              <span>Urutkan:</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <p className="shop-empty">Tidak ada produk yang cocok. Coba ubah filter atau kata kunci.</p>
          ) : (
            <div className="product-grid product-grid--shop">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(id) => onNavigate('product-detail', { productId: id })}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </StoreLayout>
  )
}

export default Shop
