import { useEffect, useState } from 'react'
import { CartProvider } from './context/CartContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import Cart from './pages/Cart.jsx'
import Chat from './pages/Chat.jsx'
import Checkout from './pages/Checkout.jsx'
import Landing from './pages/Landing.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import JualBarang from './pages/JualBarang.jsx'
import Shop from './pages/Shop.jsx'
import { PREMADE_USER } from './data/premadeUser.js'

const AUTH_USER_KEY = 'revivo-auth-user'
const REGISTERED_USER_KEY = 'revivo-registered-user'

function App() {
  const [page, setPage] = useState('landing')
  const [selectedProductId, setSelectedProductId] = useState(null)
  const [shopCategory, setShopCategory] = useState('all')
  const [shopSearch, setShopSearch] = useState('')
  const [activeChatThreadId, setActiveChatThreadId] = useState(null)
  const [chatBootstrap, setChatBootstrap] = useState(null)
  const [listingsVersion, setListingsVersion] = useState(0)
  const [authUser, setAuthUser] = useState(() => {
    const savedUser = window.localStorage.getItem(AUTH_USER_KEY)
    try {
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const saved = window.localStorage.getItem(REGISTERED_USER_KEY)
    if (!saved) {
      window.localStorage.setItem(REGISTERED_USER_KEY, JSON.stringify(PREMADE_USER))
    }
  }, [])

  useEffect(() => {
    if (authUser) {
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authUser))
      return
    }

    window.localStorage.removeItem(AUTH_USER_KEY)
  }, [authUser])

  function navigate(nextPage, options = {}) {
    setMessage('')

    if (options.productId) {
      setSelectedProductId(options.productId)
    }

    if (options.category) {
      setShopCategory(options.category)
    }

    if (options.search !== undefined) {
      setShopSearch(options.search)
    }

    if (options.threadId) {
      setActiveChatThreadId(options.threadId)
    }

    if (options.chatBootstrap) {
      setChatBootstrap(options.chatBootstrap)
    } else if (nextPage !== 'chat') {
      setChatBootstrap(null)
    }

    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSignup(form) {
    const nextUser = {
      email: form.email.trim().toLowerCase(),
      username: form.username.trim(),
      password: form.password,
    }

    if (!nextUser.email || !nextUser.username || nextUser.password.length < 6) {
      setMessage('Lengkapi data akun. Kata sandi minimal 6 karakter.')
      return
    }

    if (!/^[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/.test(nextUser.username)) {
      setMessage('Nama pengguna boleh memakai spasi, contohnya Damon Albarn.')
      return
    }

    window.localStorage.setItem(REGISTERED_USER_KEY, JSON.stringify(nextUser))
    setAuthUser({
      email: nextUser.email,
      username: nextUser.username,
      avatar: nextUser.avatar ?? null,
    })
    setMessage('')
    setPage('landing')
  }

  function handleLogin(form) {
  const savedUser = window.localStorage.getItem(REGISTERED_USER_KEY)
  let registeredUser

  try {
    registeredUser = savedUser ? JSON.parse(savedUser) : null
  } catch {
    registeredUser = null
  }

  const inputEmail = (form.identifier || form.email || '').trim().toLowerCase()
  const inputPassword = form.password

  // CEK AKUN PREMADE DAMON ALBARN DULUAN
  if (PREMADE_USER && (inputEmail === PREMADE_USER.email.toLowerCase() || inputEmail === PREMADE_USER.username.toLowerCase())) {
    if (PREMADE_USER.password === inputPassword) {
      setAuthUser({
        email: PREMADE_USER.email,
        username: PREMADE_USER.username,
        avatar: PREMADE_USER.avatar ?? null,
      })
      setMessage('')
      setPage('landing')
      return // Langsung stop fungsi di sini karena login sukses
    } else {
      setMessage('Email atau kata sandi belum cocok.')
      return
    }
  }

  //CEK AKUN LAIN DI LOCAL JIKA AKUN PREMADE TIDAK COCOK
  if (registeredUser) {
    const regEmail = registeredUser.email.toLowerCase()
    const regUser = registeredUser.username.toLowerCase()

    if (inputEmail === regEmail || inputEmail === regUser) {
      if (registeredUser.password === inputPassword) {
        setAuthUser({
          email: registeredUser.email,
          username: registeredUser.username,
          avatar: registeredUser.avatar ?? null,
        })
        setMessage('')
        setPage('landing')
        return
      } else {
        setMessage('Email atau kata sandi belum cocok.')
        return
      }
    }

  //JIKA DUA-DUANYA TIDAK COCOK
  setMessage('Akun belum terdaftar. Silakan daftar dulu.')
}

    if (targetUser.password !== inputPassword) {
      setMessage('Email atau kata sandi belum cocok.')
      return
    }

    setAuthUser({
    email: targetUser.email,
    username: targetUser.username,
    avatar: targetUser.avatar ?? null,
  })
    setMessage('')
    setPage('landing')
  }

  function handleLogout() {
    setAuthUser(null)
    setMessage('')
    setPage('landing')
  }

  function handleCheckout() {
    if (!authUser) {
      setMessage('Masuk dulu untuk menyelesaikan checkout.')
      setPage('login')
      return
    }
    setPage('checkout')
  }

  const isAuthenticated = Boolean(authUser)

  let content

  if (page === 'login' || page === 'signup') {
    content = (
      <AuthPage
        mode={page}
        message={message}
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        onNavigate={navigate}
        onSignup={handleSignup}
      />
    )
  } else if (page === 'profile') {
    content = (
      <ProfilePage
        user={authUser}
        onNavigate={navigate}
        onLogout={handleLogout}
        listingsVersion={listingsVersion}
      />
    )
  } else if (page === 'shop') {
    content = (
      <Shop
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
        initialCategory={shopCategory}
        initialSearch={shopSearch}
        listingsVersion={listingsVersion}
      />
    )
  } else if (page === 'jual-barang') {
    content = (
      <JualBarang
        user={authUser}
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
        onListingCreated={() => setListingsVersion((version) => version + 1)}
      />
    )
  } else if (page === 'product-detail') {
    content = (
      <ProductDetail
        productId={selectedProductId}
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
      />
    )
  } else if (page === 'cart') {
    content = (
      <Cart isAuthenticated={isAuthenticated} onNavigate={navigate} onCheckout={handleCheckout} />
    )
  } else if (page === 'chat') {
    content = (
      <Chat
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
        initialThreadId={activeChatThreadId}
        threadBootstrap={chatBootstrap}
      />
    )
  } else if (page === 'checkout') {
    content = <Checkout isAuthenticated={isAuthenticated} onNavigate={navigate} />
  } else {
    content = (
      <Landing
        isAuthenticated={isAuthenticated}
        onNavigate={navigate}
        listingsVersion={listingsVersion}
      />
    )
  }

  return <CartProvider>{content}</CartProvider>
}


export default App
