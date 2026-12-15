
import { useEffect, useState } from 'react'
import api from '../services/api'
import './FormStyle.css'

const HARGA_LAYANAN = {
  'Cuci Kering': 7000,
  'Cuci Setrika': 10000,
  Setrika: 5000,
}

const initialFormData = {
  pelanggan: '',
  layanan: {
    jenisLayanan: '',
    hargaPerKg: 0,
  },
  berat: '',
  totalHarga: 0,
}

function FormPesanan() {
  const [formData, setFormData] = useState(initialFormData)
  const [pelanggan, setPelanggan] = useState([])
  const [loadingPelanggan, setLoadingPelanggan] = useState(true)
  const [errorPelanggan, setErrorPelanggan] = useState('')
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [tipePesan, setTipePesan] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let masihAktif = true

    const ambilPelanggan = async () => {
      try {
        const response = await api.get('/pelanggan')
        if (masihAktif) {
          setPelanggan(Array.isArray(response.data) ? response.data : [])
        }
      } catch (error) {
        if (masihAktif) {
          setErrorPelanggan(
            error.response?.data?.message ||
              'Gagal mengambil daftar pelanggan. Pastikan backend berjalan.',
          )
        }
      } finally {
        if (masihAktif) {
          setLoadingPelanggan(false)
        }
      }
    }

    ambilPelanggan()

    return () => {
      masihAktif = false
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'jenisLayanan') {
      const hargaPerKg = HARGA_LAYANAN[value] || 0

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
        totalHarga: Math.round(Number(value) * prev.layanan.hargaPerKg),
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

    if (!formData.pelanggan) {
      newErrors.pelanggan = 'Pilih pelanggan'
    }

    if (!HARGA_LAYANAN[formData.layanan.jenisLayanan]) {
      newErrors.jenisLayanan = 'Pilih jenis layanan'
    }

    const berat = Number(formData.berat)
    if (!formData.berat || !Number.isFinite(berat) || berat <= 0) {
      newErrors.berat = 'Berat harus lebih dari 0 kg'
    }

    setErrors(newErrors)
    setPesan('')

    if (Object.keys(newErrors).length === 0) {
      setIsSubmitting(true)

      try {
        const response = await api.post('/laundry', {
          pelanggan: formData.pelanggan,
          jenisLayanan: formData.layanan.jenisLayanan,
          hargaPerKg: formData.layanan.hargaPerKg,
          berat,
        })

        if (response.status !== 201 || !response.data?._id) {
          throw new Error('Server belum mengonfirmasi penyimpanan pesanan.')
        }

        setPesan('Pesanan berhasil disimpan ke database.')
        setTipePesan('success')
        setFormData(initialFormData)
        setErrors({})
      } catch (error) {
        setPesan(
          error.response?.data?.message ||
            error.message ||
            'Gagal menyimpan pesanan. Periksa koneksi backend, lalu coba lagi.',
        )
        setTipePesan('error')
      } finally {
        setIsSubmitting(false)
      }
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
            <label htmlFor="pelanggan">Nama Pelanggan</label>
            <select
              id="pelanggan"
              name="pelanggan"
              value={formData.pelanggan}
              onChange={handleChange}
              disabled={loadingPelanggan || pelanggan.length === 0}
            >
              <option value="">
                {loadingPelanggan
                  ? 'Memuat daftar pelanggan...'
                  : pelanggan.length === 0
                    ? 'Belum ada pelanggan'
                    : 'Pilih pelanggan'}
              </option>
              {pelanggan.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.namaPelanggan} — {item.nomorTelepon}
                </option>
              ))}
            </select>
            {errorPelanggan && (
              <p className="error-text" role="alert">{errorPelanggan}</p>
            )}
            {errors.pelanggan && (
              <p className="error-text">{errors.pelanggan}</p>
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
              {Object.entries(HARGA_LAYANAN).map(([namaLayanan]) => (
                <option key={namaLayanan} value={namaLayanan}>
                  {namaLayanan}
                </option>
              ))}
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

          <button
            type="submit"
            className="submit-button order-button"
            disabled={isSubmitting || loadingPelanggan || pelanggan.length === 0}
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Pesanan →'}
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

export default FormPesanan
