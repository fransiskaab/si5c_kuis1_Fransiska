
import { useState } from 'react'
import './FormStyle.css'

function Register() {
  const [formData, setFormData] = useState({
    namaPelanggan: '',
    nomorTelepon: '',
    alamat: {
      jalan: '',
      kota: '',
      provinsi: '',
    },
  })

  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name.startsWith('alamat.')) {
      const bagianAlamat = name.split('.')[1]

      setFormData({
        ...formData,
        alamat: {
          ...formData.alamat,
          [bagianAlamat]: value,
        },
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const newErrors = {}

    if (!formData.namaPelanggan.trim()) {
      newErrors.namaPelanggan = 'Nama wajib diisi'
    }

    if (!/^[0-9]{10,15}$/.test(formData.nomorTelepon)) {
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

    if (Object.keys(newErrors).length === 0) {
      setPesan('Registrasi berhasil! Data pelanggan siap diproses.')
      console.log('Data pelanggan:', formData)
    } else {
      setPesan('')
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

          <button type="submit" className="submit-button">
            Daftarkan Pelanggan →
          </button>
        </form>

        {pesan && (
          <div className="success-message">
            ✓ {pesan}
          </div>
        )}
      </div>
    </main>
  )
}

export default Register
