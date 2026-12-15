import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../services/authState'
import './FormStyle.css'

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [pesan, setPesan] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
    setPesan('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!formData.email.trim() || !formData.password) {
      setPesan('Email dan password wajib diisi.')
      return
    }

    setIsSubmitting(true)
    setPesan('')
    try {
      const response = await api.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      })

      if (!response.data?.token || !response.data?.user) {
        throw new Error('Respons login dari server tidak lengkap.')
      }

      login({ token: response.data.token, user: response.data.user })
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      setPesan(
        error.response?.data?.message ||
          error.message ||
          'Login gagal. Periksa koneksi backend, lalu coba lagi.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="form-page">
      <div className="npm-info">NPM: 2428240154</div>
      <div className="form-heading">
        <span className="form-icon">🔐</span>
        <h1>Login LaundryKu</h1>
        <p>Masuk untuk mengakses data dan fitur manajemen laundry.</p>
      </div>

      <div className="form-card">
        <h2>Masuk ke akun</h2>
        <p className="form-description">Gunakan email dan password akun Anda.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="nama@email.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Masukkan password"
            />
          </div>
          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? 'Memeriksa...' : 'Login →'}
          </button>
        </form>

        {pesan && <p className="error-text" role="alert">{pesan}</p>}
        <p className="form-description" style={{ marginTop: '20px', marginBottom: 0 }}>
          Belum memiliki akun? <Link to="/daftar-akun">Daftar akun pelanggan</Link>
        </p>
      </div>
    </main>
  )
}

export default Login
