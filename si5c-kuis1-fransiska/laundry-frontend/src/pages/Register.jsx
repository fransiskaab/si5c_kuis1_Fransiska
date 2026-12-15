
import { useState } from 'react'
import api from '../services/api'
import './FormStyle.css'

const initialFormData = {
  namaPelanggan: '',
  nomorTelepon: '',
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
  },
}

function Register() {
  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [tipePesan, setTipePesan] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name.startsWith('alamat.')) {
      const bagianAlamat = name.split('.')[1]

      setFormData((prev) => ({
        ...prev,
        alamat: {
          ...prev.alamat,
          [bagianAlamat]: value,
        },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
    }

    setPesan('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const newErrors = {}

    if (!formData.namaPelanggan.trim()) {
      newErrors.namaPelanggan = 'Nama wajib diisi'
    }

    if (!/^[0-9]{10,15}$/.test(formData.nomorTelepon.trim())) {
      newErrors.nomorTelepon = 'Nomor telepon harus 10-15 digit'
    }

    if (!formData.alamat.jalan.trim()) {
      newErrors.jalan = 'Alamat jalan wajib diisi'
    }

    if (!formData.alamat.kota.trim()) {
      newErrors.kota = 'Kota wajib diisi'
    }

    if (!formData.alamat.provinsi.trim()) {
      newErrors.provinsi = 'Provinsi wajib diisi'
    }

    setErrors(newErrors)
    setPesan('')

    if (Object.keys(newErrors).length === 0) {
      setIsSubmitting(true)

      const alamat = [
        formData.alamat.jalan,
        formData.alamat.kota,
        formData.alamat.provinsi,
      ].map((bagian) => bagian.trim()).join(', ')

      try {
        const response = await api.post('/pelanggan', {
          namaPelanggan: formData.namaPelanggan.trim(),
          nomorTelepon: formData.nomorTelepon.trim(),
          alamat,
        })

        if (response.status !== 201 || !response.data?._id) {
          throw new Error('Server belum mengonfirmasi penyimpanan pelanggan.')
        }

        setPesan('Registrasi berhasil! Data pelanggan sudah tersimpan.')
        setTipePesan('success')
        setFormData(initialFormData)
        setErrors({})
      } catch (error) {
        setPesan(
          error.response?.data?.message ||
            error.message ||
            'Gagal menyimpan data pelanggan. Periksa koneksi backend, lalu coba lagi.',
        )
        setTipePesan('error')
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <main className="form-page">
      <div className="form-heading">
        <span className="form-icon">👤</span>
        <h1>Registrasi Pelanggan</h1>
        <p>Silakan isi data diri untuk mendaftar sebagai pelanggan LaundryKu.</p>
      </div>

      <div className="form-card">
        <h2>Informasi Pelanggan</h2>
        <p className="form-description">
          Lengkapi semua informasi di bawah ini.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              name="namaPelanggan"
              placeholder="Masukkan nama lengkap"
              value={formData.namaPelanggan}
              onChange={handleChange}
            />
            {errors.namaPelanggan && (
              <p className="error-text">{errors.namaPelanggan}</p>
            )}
          </div>

          <div className="form-group">
            <label>Nomor Telepon</label>
            <input
              type="tel"
              name="nomorTelepon"
              placeholder="Contoh: 081234567890"
              value={formData.nomorTelepon}
              onChange={handleChange}
            />
            {errors.nomorTelepon && (
              <p className="error-text">{errors.nomorTelepon}</p>
            )}
          </div>

          <div className="form-group">
            <label>Alamat Jalan</label>
            <textarea
              name="alamat.jalan"
              placeholder="Masukkan nama jalan dan nomor rumah"
              rows="3"
              value={formData.alamat.jalan}
              onChange={handleChange}
            />
            {errors.jalan && (
              <p className="error-text">{errors.jalan}</p>
            )}
          </div>

          <div className="form-group">
            <label>Kota</label>
            <input
              type="text"
              name="alamat.kota"
              placeholder="Masukkan nama kota"
              value={formData.alamat.kota}
              onChange={handleChange}
            />
            {errors.kota && (
              <p className="error-text">{errors.kota}</p>
            )}
          </div>

          <div className="form-group">
            <label>Provinsi</label>
            <input
              type="text"
              name="alamat.provinsi"
              placeholder="Masukkan nama provinsi"
              value={formData.alamat.provinsi}
              onChange={handleChange}
            />
            {errors.provinsi && (
              <p className="error-text">{errors.provinsi}</p>
            )}
          </div>

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Daftarkan Pelanggan →'}
          </button>
        </form>

        {pesan && tipePesan === 'success' && (
          <div className="success-message" role="status">
            ✓ {pesan}
          </div>
        )}
        {pesan && tipePesan === 'error' && (
          <p className="error-text" role="alert">{pesan}</p>
        )}
      </div>
    </main>
  )
}

export default Register
