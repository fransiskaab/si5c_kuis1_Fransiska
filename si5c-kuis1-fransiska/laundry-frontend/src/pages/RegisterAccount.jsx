import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import './FormStyle.css'

function RegisterAccount() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [pesan, setPesan] = useState('')
  const [berhasil, setBerhasil] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
    setPesan('')
    setBerhasil(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const email = formData.email.trim()

    if (!email || !formData.password) {
      setPesan('Email dan password wajib diisi.')
      return
    }
    if (formData.password.length < 10 || formData.password.length > 128) {
      setPesan('Password harus terdiri dari 10 sampai 128 karakter.')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setPesan('Konfirmasi password tidak sama.')
      return
    }

    setIsSubmitting(true)
    setPesan('')
    try {
      const response = await api.post('/auth/register', {
        email,
        password: formData.password,
      })

      if (response.status !== 201 || !response.data?.user?.id) {
        throw new Error('Server belum mengonfirmasi pembuatan akun.')
      }
      setBerhasil(true)
      setPesan('Akun pelanggan berhasil dibuat. Silakan login.')
      setFormData({ email: '', password: '', confirmPassword: '' })
    } catch (error) {
      setBerhasil(false)
      setPesan(
        error.response?.data?.message ||
          error.message ||
          'Pendaftaran akun gagal. Periksa koneksi backend, lalu coba lagi.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="form-page">
      <div className="npm-info">NPM: 2428240154</div>
      <div className="form-heading">
        <span className="form-icon">👤</span>
        <h1>Daftar Akun LaundryKu</h1>
        <p>Buat akun pelanggan untuk mengakses aplikasi.</p>
      </div>

      <div className="form-card">
        <h2>Informasi akun</h2>
        <p className="form-description">Password minimal 10 karakter.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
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
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimal 10 karakter"
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-confirm-password">Konfirmasi password</label>
            <input
              id="register-confirm-password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Ulangi password"
            />
          </div>
          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? 'Membuat akun...' : 'Daftar sebagai pelanggan →'}
          </button>
        </form>

        {pesan && berhasil && (
          <div className="success-message" role="status">✓ {pesan}</div>
        )}
        {pesan && !berhasil && <p className="error-text" role="alert">{pesan}</p>}
        <p className="form-description" style={{ marginTop: '20px', marginBottom: 0 }}>
          Sudah memiliki akun? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  )
}

export default RegisterAccount
