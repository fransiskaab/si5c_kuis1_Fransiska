import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  Outlet,
} from 'react-router-dom'
import Pelanggan from './pages/Pelanggan'
import Pesanan from './pages/Pesanan'
import Layanan from './pages/Layanan'
import Register from './pages/Register'
import FormPesanan from './pages/FormPesanan'
import Login from './pages/Login'
import RegisterAccount from './pages/RegisterAccount'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from './services/AuthContext'
import { useAuth } from './services/authState'
import './App.css'

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

function extractArray(payload) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  const candidates = [
    payload.data,
    payload.items,
    payload.results,
    payload.layanan,
    payload.layanans,
    payload.pelanggan,
    payload.pelanggans,
    payload.pesanan,
    payload.pesanans,
    payload.laundry,
    payload.laundries,
  ]
  for (const item of candidates) {
    if (Array.isArray(item)) return item
  }
  return []
}

async function fetchFirstAvailable(paths, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {}
  for (const path of paths) {
    try {
      const res = await fetch(`${API_BASE}${path}`, { headers })
      if (!res.ok) continue
      const json = await res.json()
      const list = extractArray(json)
      if (list.length > 0 || Array.isArray(json) || Array.isArray(json?.data)) {
        return list
      }
    } catch {
      // Lanjut coba endpoint alternatif jika gagal
    }
  }
  return []
}

function formatRupiah(nominal) {
  const angka = Number(nominal) || 0
  return `Rp ${new Intl.NumberFormat('id-ID').format(angka)}`
}

/* === PROTEKSI RUTE KHUSUS ADMIN === */
function RequireAdmin() {
  const { user } = useAuth()
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

/* === IKON GARIS BERSIH (LINEART SVG) === */
function WasherIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="2.5" width="18" height="19" rx="3" />
      <line x1="3" y1="7.5" x2="21" y2="7.5" />
      <circle cx="7" cy="5" r="0.8" fill="currentColor" />
      <circle cx="10" cy="5" r="0.8" fill="currentColor" />
      <line x1="14.5" y1="5" x2="17.5" y2="5" />
      <circle cx="12" cy="14.5" r="4.5" />
      <path d="M9.5 15c1-.8 2-.8 2.5 0s1.5.8 2.5 0" />
    </svg>
  )
}

function UserOutlineIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.8" />
      <path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
    </svg>
  )
}

function UsersOutlineIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3 19c0-2.8 2.7-4.8 6-4.8s6 2 6 4.8" />
      <circle cx="16.5" cy="9.2" r="2.4" />
      <path d="M16.5 14.3c2.4.2 4.5 1.8 4.5 4.2" />
    </svg>
  )
}

function BasketIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10h16l-1.6 8.5a2 2 0 0 1-2 1.5H7.6a2 2 0 0 1-2-1.5L4 10Z" />
      <path d="M6.5 10c.5-2.3 2.5-3.8 5.5-3.8s5 1.5 5.5 3.8" />
      <line x1="9" y1="13.5" x2="9.5" y2="17" />
      <line x1="12" y1="13.5" x2="12" y2="17" />
      <line x1="15" y1="13.5" x2="14.5" y2="17" />
    </svg>
  )
}

function ClipboardListIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="4" width="14" height="17" rx="2.5" />
      <path d="M9 4.5V3.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
      <line x1="8.5" y1="10" x2="15.5" y2="10" />
      <line x1="8.5" y1="13.8" x2="15.5" y2="13.8" />
      <line x1="8.5" y1="17.5" x2="12.5" y2="17.5" />
    </svg>
  )
}

/* === ILUSTRASI MESIN CUCI & GELOMBANG AIR DI BANNER HERO === */
function HeroWasherArt() {
  return (
    <svg className="lk-hero-art" viewBox="0 0 260 135" fill="none" aria-hidden="true">
      <path
        d="M10 135C45 100 88 122 128 96C165 72 204 82 260 44V135H10Z"
        fill="#BAE6FD"
        fillOpacity="0.55"
      />
      <path
        d="M52 135C90 112 130 128 172 106C205 89 234 94 260 76V135H52Z"
        fill="#7DD3FC"
        fillOpacity="0.45"
      />
      <circle cx="112" cy="54" r="6" stroke="#38BDF8" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="128" cy="34" r="9" stroke="#38BDF8" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.6" />
      <circle cx="228" cy="36" r="7" stroke="#38BDF8" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.65" />
      <circle cx="238" cy="60" r="4.5" stroke="#38BDF8" strokeWidth="1.4" fill="#FFFFFF" fillOpacity="0.7" />
      <rect x="148" y="24" width="66" height="84" rx="10" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2" />
      <line x1="148" y1="43" x2="214" y2="43" stroke="#0284C7" strokeWidth="1.8" />
      <rect x="157" y="30" width="18" height="7" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />
      <circle cx="195" cy="33.5" r="3.2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.4" />
      <circle cx="205" cy="33.5" r="2" fill="#0284C7" />
      <circle cx="181" cy="75" r="22" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
      <circle cx="181" cy="75" r="15.5" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.6" />
      <path
        d="M167 77C172 72 177 81 182 76C187 71 191 77 195 75C194 84 188 90 181 90C173 90 168 85 167 77Z"
        fill="#38BDF8"
        fillOpacity="0.55"
      />
      <circle cx="176" cy="71" r="2.2" fill="#BAE6FD" />
      <circle cx="186" cy="69" r="1.7" fill="#BAE6FD" />
    </svg>
  )
}

function Home() {
  const auth = useAuth()
  const isAdmin = auth?.user?.role === 'admin'
  const [stats, setStats] = useState({
    pelanggan: null,
    layanan: null,
    pesanan: null,
  })
  const [layananList, setLayananList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadDashboardData() {
      const token =
        auth?.token ||
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        ''

      const layanans = await fetchFirstAvailable(['/api/layanan', '/layanan'], token)

      if (isAdmin) {
        const [pelanggans, pesanans] = await Promise.all([
          fetchFirstAvailable(['/api/pelanggan', '/pelanggan'], token),
          fetchFirstAvailable(['/api/laundry', '/laundry', '/api/pesanan', '/pesanan'], token),
        ])

        if (!active) return
        setStats({
          pelanggan: pelanggans.length,
          layanan: layanans.length,
          pesanan: pesanans.length,
        })
      }

      if (!active) return
      setLayananList(layanans.slice(0, 6))
      setLoading(false)
    }

    loadDashboardData()
    return () => {
      active = false
    }
  }, [auth?.token, isAdmin])

  return (
    <div className="lk-dashboard">
      {/* Banner Selamat Datang */}
      <section className="lk-welcome">
        <div className="lk-welcome-copy">
          <h1>
            {isAdmin
              ? 'Selamat Datang di LaundryKu! 👋'
              : `Selamat Datang, ${auth?.user?.nama || auth?.user?.name || 'Pelanggan'}! 👋`}
          </h1>
          <p>
            {isAdmin
              ? 'Sistem Manajemen Laundry yang Mudah dan Praktis'
              : 'Pesan layanan laundry dengan mudah dan pantau pesanan Anda'}
          </p>
        </div>
        <HeroWasherArt />
      </section>

      {/* 3 Kartu Ringkasan Statistik (Khusus Admin) */}
      {isAdmin && (
        <section className="lk-stats-grid" aria-label="Ringkasan Data">
          <Link to="/pelanggan" className="lk-stat-card">
            <div className="lk-stat-icon blue">
              <UserOutlineIcon size={24} />
            </div>
            <div className="lk-stat-body">
              <span className="lk-stat-label">Pelanggan</span>
              <strong className="lk-stat-value">
                {loading ? '...' : stats.pelanggan ?? 0}
              </strong>
            </div>
          </Link>

          <Link to="/layanan" className="lk-stat-card">
            <div className="lk-stat-icon teal">
              <WasherIcon size={24} />
            </div>
            <div className="lk-stat-body">
              <span className="lk-stat-label">Layanan</span>
              <strong className="lk-stat-value">
                {loading ? '...' : stats.layanan ?? 0}
              </strong>
            </div>
          </Link>

          <Link to="/pesanan" className="lk-stat-card">
            <div className="lk-stat-icon amber">
              <BasketIcon size={24} />
            </div>
            <div className="lk-stat-body">
              <span className="lk-stat-label">Pesanan</span>
              <strong className="lk-stat-value">
                {loading ? '...' : stats.pesanan ?? 0}
              </strong>
            </div>
          </Link>
        </section>
      )}

      {/* Kartu Menu Utama (Disesuaikan dengan Role) */}
      <section
        className="lk-menu-grid"
        aria-label="Menu Utama"
        style={!isAdmin ? { gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' } : undefined}
      >
        {isAdmin && (
          <Link to="/register" className="lk-menu-card">
            <div className="lk-menu-icon blue">
              <UserOutlineIcon size={24} />
            </div>
            <h3>Register Pelanggan</h3>
            <p>Daftarkan pelanggan baru</p>
            <span className="lk-menu-cta">Buka Halaman →</span>
          </Link>
        )}

        <Link to="/form-pesanan" className="lk-menu-card">
          <div className="lk-menu-icon teal">
            <WasherIcon size={24} />
          </div>
          <h3>Buat Pesanan</h3>
          <p>{isAdmin ? 'Masukkan pesanan laundry' : 'Buat pesanan laundry baru'}</p>
          <span className="lk-menu-cta">Buka Halaman →</span>
        </Link>

        {isAdmin && (
          <Link to="/layanan" className="lk-menu-card">
            <div className="lk-menu-icon amber">
              <BasketIcon size={24} />
            </div>
            <h3>Data Layanan</h3>
            <p>Kelola jenis layanan &amp; tarif</p>
            <span className="lk-menu-cta">Buka Halaman →</span>
          </Link>
        )}

        {isAdmin && (
          <Link to="/pelanggan" className="lk-menu-card">
            <div className="lk-menu-icon sky">
              <UsersOutlineIcon size={24} />
            </div>
            <h3>Data Pelanggan</h3>
            <p>Lihat daftar pelanggan</p>
            <span className="lk-menu-cta">Buka Halaman →</span>
          </Link>
        )}

        <Link to="/pesanan" className="lk-menu-card">
          <div className="lk-menu-icon indigo">
            <ClipboardListIcon size={24} />
          </div>
          <h3>{isAdmin ? 'Data Pesanan' : 'Pesanan Saya'}</h3>
          <p>{isAdmin ? 'Lihat semua pesanan laundry' : 'Pantau riwayat pesanan Anda'}</p>
          <span className="lk-menu-cta">Buka Halaman →</span>
        </Link>
      </section>

      {/* Ringkasan Daftar Layanan */}
      <section className="lk-services-card">
        <div className="lk-services-header">
          <h2>Daftar Layanan Laundry</h2>
          {isAdmin && (
            <Link to="/layanan" className="lk-services-link">
              Kelola Layanan →
            </Link>
          )}
        </div>

        {loading ? (
          <p className="lk-services-empty">Memuat daftar layanan...</p>
        ) : layananList.length === 0 ? (
          <p className="lk-services-empty">
            {isAdmin
              ? 'Belum ada data layanan. Klik Kelola Layanan untuk menambahkan layanan baru.'
              : 'Belum ada layanan yang tersedia saat ini.'}
          </p>
        ) : (
          <div className="lk-services-list">
            {layananList.map((item, idx) => {
              const nama =
                item.namaLayanan || item.nama || item.jenisLayanan || item.name || 'Layanan'
              const harga =
                item.hargaPerKg ?? item.harga ?? item.tarif ?? item.price ?? 0
              return (
                <div className="lk-service-row" key={item._id || item.id || idx}>
                  <div className="lk-service-info">
                    <span className="lk-service-name">{nama}</span>
                    <span className="lk-service-sep">—</span>
                    <span className="lk-service-price">{formatRupiah(harga)} / kg</span>
                  </div>
                  <div className="lk-service-actions">
                    {isAdmin && (
                      <Link to="/layanan" className="lk-btn-outline">
                        Edit
                      </Link>
                    )}
                    <Link to="/form-pesanan" className="lk-btn-soft">
                      Pesan
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function ApplicationLayout() {
  const { user, logout } = useAuth()
  const isAdmin = user?.role === 'admin'

  return (
    <>
      <nav className="lk-navbar">
        <Link to="/" className="lk-brand">
          <span className="lk-brand-badge">
            <WasherIcon size={20} />
          </span>
          <span>LaundryKu</span>
        </Link>

        <div className="lk-nav-links">
          <NavLink to="/" end>Beranda</NavLink>
          {isAdmin && <NavLink to="/register">Register</NavLink>}
          <NavLink to="/form-pesanan">Buat Pesanan</NavLink>
          {isAdmin && <NavLink to="/layanan">Layanan</NavLink>}
          {isAdmin && <NavLink to="/pelanggan">Pelanggan</NavLink>}
          <NavLink to="/pesanan">{isAdmin ? 'Pesanan' : 'Pesanan Saya'}</NavLink>
        </div>

        <div className="lk-nav-right">
          <span className="lk-role-pill">{isAdmin ? 'Admin' : 'Pelanggan'}</span>
          <span className="lk-npm-pill">NPM: 2428240154</span>
          <button type="button" className="lk-logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="lk-main">
        <Outlet />
      </main>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/daftar-akun" element={<RegisterAccount />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<ApplicationLayout />}>
              <Route index element={<Home />} />
              <Route path="pesanan" element={<Pesanan />} />
              <Route path="form-pesanan" element={<FormPesanan />} />
              <Route element={<RequireAdmin />}>
                <Route path="pelanggan" element={<Pelanggan />} />
                <Route path="layanan" element={<Layanan />} />
                <Route path="register" element={<Register />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App