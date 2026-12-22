import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import './FormStyle.css'

const initialFormData = {
  pelanggan: '',
  layananId: '',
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
  const [layananList, setLayananList] = useState([])
  const [loadingPelanggan, setLoadingPelanggan] = useState(true)
  const [loadingLayanan, setLoadingLayanan] = useState(true)
  const [errorPelanggan, setErrorPelanggan] = useState('')
  const [errorLayanan, setErrorLayanan] = useState('')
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

    const ambilLayanan = async () => {
      try {
        const response = await api.get('/layanan')
        if (masihAktif) {
          setLayananList(Array.isArray(response.data) ? response.data : [])
        }
      } catch (error) {
        if (masihAktif) {
          setErrorLayanan(
            error.response?.data?.message ||
              'Gagal mengambil daftar layanan. Pastikan backend berjalan.',
          )
        }
      } finally {
        if (masihAktif) {
          setLoadingLayanan(false)
        }
      }
    }

    ambilPelanggan()
    ambilLayanan()

    return () => {
      masihAktif = false
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'layananId') {
      const selectedLayanan = layananList.find((item) => item._id === value)
      const hargaPerKg = selectedLayanan ? Number(selectedLayanan.hargaPerKg) : 0
      const jenisLayanan = selectedLayanan ? selectedLayanan.namaLayanan : ''

      setFormData((prev) => ({
        ...prev,
        layananId: value,
        layanan: {
          jenisLayanan,
          hargaPerKg,
        },
        totalHarga: Math.round(Number(prev.berat || 0) * hargaPerKg),
      }))
    } else if (name === 'berat') {
      setFormData((prev) => ({
        ...prev,
        berat: value,
        totalHarga: Math.round(Number(value || 0) * prev.layanan.hargaPerKg),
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

    if (!formData.layananId || !formData.layanan.jenisLayanan) {
      newErrors.layananId = 'Pilih jenis layanan'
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
          layananId: formData.layananId,
          jenisLayanan: formData.layanan.jenisLayanan,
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
            <label htmlFor="layananId">Jenis Layanan</label>
            <select
              id="layananId"
              name="layananId"
              value={formData.layananId}
              onChange={handleChange}
              disabled={loadingLayanan || layananList.length === 0}
            >
              <option value="">
                {loadingLayanan
                  ? 'Memuat daftar layanan...'
                  : layananList.length === 0
                    ? 'Belum ada layanan'
                    : 'Pilih jenis layanan'}
              </option>
              {layananList.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.namaLayanan} — Rp {Number(item.hargaPerKg).toLocaleString('id-ID')}/kg
                </option>
              ))}
            </select>
            {!loadingLayanan && layananList.length === 0 && !errorLayanan && (
              <p className="error-text">
                Belum ada data layanan. Tambahkan dulu di halaman{' '}
                <Link to="/layanan">Layanan</Link>.
              </p>
            )}
            {errorLayanan && (
              <p className="error-text" role="alert">{errorLayanan}</p>
            )}
            {errors.layananId && (
              <p className="error-text">{errors.layananId}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="berat">Berat Laundry (kg)</label>
            <input
              id="berat"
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
              <strong>{formData.layanan.jenisLayanan || '-'}</strong>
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
            disabled={
              isSubmitting ||
              loadingPelanggan ||
              loadingLayanan ||
              pelanggan.length === 0 ||
              layananList.length === 0
            }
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