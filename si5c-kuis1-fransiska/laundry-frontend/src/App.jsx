import { BrowserRouter, Routes, Route, Link, Navigate, Outlet } from 'react-router-dom'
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

function Home() {
  return (
    <div className="dashboard">
      <div className="welcome">
        <h1>Selamat Datang di LaundryKu! 👋</h1>
        <p>Sistem Manajemen Laundry yang Mudah dan Praktis</p>
      </div>

      <h2>Menu Utama</h2>

      <div className="dashboard-grid">
        <Link to="/register" className="menu-card blue">
          <span>👤</span>
          <h3>Register Pelanggan</h3>
          <p>Daftarkan pelanggan baru</p>
          <strong>Buka Halaman →</strong>
        </Link>

        <Link to="/form-pesanan" className="menu-card green">
          <span>🧺</span>
          <h3>Buat Pesanan</h3>
          <p>Masukkan pesanan laundry</p>
          <strong>Buka Halaman →</strong>
        </Link>

        <Link to="/layanan" className="menu-card blue">
          <span>🧼</span>
          <h3>Data Layanan</h3>
          <p>Kelola jenis layanan &amp; tarif per kg</p>
          <strong>Buka Halaman →</strong>
        </Link>

        <Link to="/pelanggan" className="menu-card orange">
          <span>👥</span>
          <h3>Data Pelanggan</h3>
          <p>Lihat daftar pelanggan</p>
          <strong>Buka Halaman →</strong>
        </Link>

        <Link to="/pesanan" className="menu-card purple">
          <span>📋</span>
          <h3>Data Pesanan</h3>
          <p>Lihat semua pesanan laundry</p>
          <strong>Buka Halaman →</strong>
        </Link>
      </div>
    </div>
  )
}

function ApplicationLayout() {
  const { user, logout } = useAuth()

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="brand">LaundryKu</Link>

        <div className="nav-links">
          <Link to="/">Beranda</Link>
          <Link to="/register">Register</Link>
          <Link to="/form-pesanan">Buat Pesanan</Link>
          <Link to="/layanan">Layanan</Link>
          <Link to="/pelanggan">Pelanggan</Link>
          <Link to="/pesanan">Pesanan</Link>
          {user?.role === 'admin' && <span>Admin</span>}
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="npm-info">
        NPM: 2428240154
      </div>
      <Outlet />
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
              <Route path="pelanggan" element={<Pelanggan />} />
              <Route path="pesanan" element={<Pesanan />} />
              <Route path="layanan" element={<Layanan />} />
              <Route path="register" element={<Register />} />
              <Route path="form-pesanan" element={<FormPesanan />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App