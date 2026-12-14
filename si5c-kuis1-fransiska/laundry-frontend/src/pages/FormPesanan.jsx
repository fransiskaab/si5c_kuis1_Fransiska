
import { useState } from 'react'
import './FormStyle.css'

function FormPesanan() {
  const [formData, setFormData] = useState({
    namaPelanggan: '',
    layanan: {
      jenisLayanan: '',
      hargaPerKg: 0,
    },
    berat: '',
    totalHarga: 0,
  })

  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'jenisLayanan') {
      const harga = {
        'Cuci Kering': 7000,
        'Cuci Setrika': 10000,
        'Setrika': 5000,
      }

      const hargaPerKg = harga[value] || 0

      setFormData((prev) => ({
        ...prev,
        layanan: {
          jenisLayanan: value,
          hargaPerKg,
        },
        totalHarga: Number(prev.berat) * hargaPerKg,
      }))
    } else if (name === 'berat') {
      setFormData((prev) => ({
        ...prev,
        berat: value,
        totalHarga: Number(value) * prev.layanan.hargaPerKg,
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const newErrors = {}

    if (!formData.namaPelanggan.trim()) {
      newErrors.namaPelanggan = 'Nama pelanggan wajib diisi'
    }

    if (!formData.layanan.jenisLayanan) {
      newErrors.jenisLayanan = 'Pilih jenis layanan'
    }

    if (!formData.berat || Number(formData.berat) <= 0) {
      newErrors.berat = 'Berat harus lebih dari 0 kg'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      setPesan('Pesanan berhasil divalidasi dan siap diproses!')
      console.log('Data pesanan:', formData)
    } else {
      setPesan('')
    }
  }

  return (
    <main className="form-page order-page">
      <div className="form-heading">
        <span className="form-icon">🧺</span>
        <h1>Form Pesanan Laundry</h1>
        <p>Isi detail cucian Anda dan lihat estimasi biaya secara otomatis.</p>
      </div>

      <div className="form-card">
        <h2>Detail Pesanan</h2>
        <p className="form-description">
          Lengkapi informasi pesanan laundry di bawah ini.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Pelanggan</label>
            <input
              type="text"
              name="namaPelanggan"
              placeholder="Masukkan nama pelanggan"
              value={formData.namaPelanggan}
              onChange={handleChange}
            />
            {errors.namaPelanggan && (
              <p className="error-text">{errors.namaPelanggan}</p>
            )}
          </div>

          <div className="form-group">
            <label>Jenis Layanan</label>
            <select
              name="jenisLayanan"
              value={formData.layanan.jenisLayanan}
              onChange={handleChange}
            >
              <option value="">Pilih jenis layanan</option>
              <option value="Cuci Kering">Cuci Kering</option>
              <option value="Cuci Setrika">Cuci Setrika</option>
              <option value="Setrika">Setrika</option>
            </select>
            {errors.jenisLayanan && (
              <p className="error-text">{errors.jenisLayanan}</p>
            )}
          </div>

          <div className="form-group">
            <label>Berat Laundry (kg)</label>
            <input
              type="number"
              name="berat"
              placeholder="Contoh: 3"
              value={formData.berat}
              onChange={handleChange}
              min="0.1"
              step="0.1"
            />
            {errors.berat && (
              <p className="error-text">{errors.berat}</p>
            )}
          </div>

          <div className="price-summary">
            <h3>Ringkasan Pembayaran</h3>

            <div className="price-row">
              <span>Jenis layanan</span>
              <strong>
                {formData.layanan.jenisLayanan || '-'}
              </strong>
            </div>

            <div className="price-row">
              <span>Harga per Kg</span>
              <strong>
                Rp {formData.layanan.hargaPerKg.toLocaleString('id-ID')}
              </strong>
            </div>

            <div className="price-row">
              <span>Berat cucian</span>
              <strong>{formData.berat || 0} kg</strong>
            </div>

            <div className="total-row">
              <span>Total Pembayaran</span>
              <strong>
                Rp {formData.totalHarga.toLocaleString('id-ID')}
              </strong>
            </div>
          </div>

          <button type="submit" className="submit-button order-button">
            Simpan Pesanan →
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

export default FormPesanan
