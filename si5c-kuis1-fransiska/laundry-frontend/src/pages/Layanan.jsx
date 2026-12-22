import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../services/authState'
import './PesananStyle.css'
import './FormStyle.css'

function Layanan() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [layanan, setLayanan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [namaLayanan, setNamaLayanan] = useState('')
  const [hargaPerKg, setHargaPerKg] = useState('')
  const [editingId, setEditingId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [pesan, setPesan] = useState('')
  const [tipePesan, setTipePesan] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let masihAktif = true

    const ambilLayanan = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/layanan')
        if (masihAktif) {
          setLayanan(Array.isArray(response.data) ? response.data : [])
        }
      } catch (requestError) {
        if (masihAktif) {
          setError(
            requestError.response?.data?.message ||
              'Gagal mengambil data layanan. Pastikan backend berjalan.',
          )
        }
      } finally {
        if (masihAktif) {
          setLoading(false)
        }
      }
    }

    ambilLayanan()
    return () => {
      masihAktif = false
    }
  }, [refresh])

  const resetForm = () => {
    setNamaLayanan('')
    setHargaPerKg('')
    setEditingId('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setPesan('')

    const namaBersih = namaLayanan.trim()
    const hargaNumerik = Number(hargaPerKg)

    if (!namaBersih) {
      setPesan('Nama layanan wajib diisi.')
      setTipePesan('error')
      return
    }

    if (!Number.isFinite(hargaNumerik) || hargaNumerik <= 0) {
      setPesan('Harga per kg harus lebih dari 0.')
      setTipePesan('error')
      return
    }

    setSubmitting(true)

    try {
      if (editingId) {
        await api.put(`/layanan/${editingId}`, {
          namaLayanan: namaBersih,
          hargaPerKg: hargaNumerik,
        })
        setPesan('Layanan berhasil diperbarui.')
      } else {
        await api.post('/layanan', {
          namaLayanan: namaBersih,
          hargaPerKg: hargaNumerik,
        })
        setPesan('Layanan baru berhasil ditambahkan.')
      }

      setTipePesan('success')
      resetForm()
      setRefresh((current) => current + 1)
    } catch (requestError) {
      setPesan(
        requestError.response?.data?.message ||
          'Gagal menyimpan layanan. Pastikan Anda login sebagai Admin.',
      )
      setTipePesan('error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (item) => {
    setEditingId(item._id)
    setNamaLayanan(item.namaLayanan)
    setHargaPerKg(String(item.hargaPerKg))
    setPesan('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus layanan ini?')) return

    setDeletingId(id)
    setPesan('')

    try {
      await api.delete(`/layanan/${id}`)
      setPesan('Layanan berhasil dihapus.')
      setTipePesan('success')
      if (editingId === id) {
        resetForm()
      }
      setRefresh((current) => current + 1)
    } catch (requestError) {
      setPesan(
        requestError.response?.data?.message ||
          'Gagal menghapus layanan.',
      )
      setTipePesan('error')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <main className="pesanan-page">
      <div className="pesanan-heading">
        <span className="pesanan-icon">🧼</span>
        <h1>Data Layanan</h1>
        <p>Kelola jenis layanan laundry dan tarif harga per kilogram.</p>
      </div>

      {isAdmin && (
        <section className="pesanan-card" style={{ marginBottom: '24px' }}>
          <div className="pesanan-card-header">
            <div>
              <h2>{editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}</h2>
              <p>Layanan yang disimpan akan otomatis muncul di Form Pesanan.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="namaLayanan">Nama Layanan</label>
              <input
                id="namaLayanan"
                type="text"
                placeholder="Contoh: Cuci Setrika Express"
                value={namaLayanan}
                onChange={(e) => setNamaLayanan(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="hargaPerKg">Harga per Kg (Rp)</label>
              <input
                id="hargaPerKg"
                type="number"
                placeholder="Contoh: 10000"
                min="1"
                value={hargaPerKg}
                onChange={(e) => setHargaPerKg(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <button
                type="submit"
                className="submit-button order-button"
                disabled={submitting}
              >
                {submitting
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan'
                    : 'Tambah Layanan'}
              </button>

              {editingId && (
                <button type="button" onClick={resetForm}>
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="pesanan-card">
        <div className="pesanan-card-header">
          <div>
            <h2>Daftar Layanan Laundry</h2>
            <p>
              {isAdmin
                ? 'Anda dapat menambah, mengubah, atau menghapus layanan.'
                : 'Daftar layanan aktif (hanya Admin yang dapat mengubah layanan).'}
            </p>
          </div>
          <span className="pesanan-count">{layanan.length} Layanan</span>
        </div>

        {pesan && tipePesan === 'success' && (
          <div className="success-message" role="status" style={{ marginBottom: '16px' }}>
            ✓ {pesan}
          </div>
        )}
        {pesan && tipePesan === 'error' && (
          <p className="pesanan-error" role="alert">{pesan}</p>
        )}

        {loading ? (
          <p className="pesanan-status">Memuat data layanan...</p>
        ) : error ? (
          <p className="pesanan-error" role="alert">{error}</p>
        ) : layanan.length === 0 ? (
          <div className="pesanan-empty">
            <span>🧼</span>
            <h3>Belum Ada Layanan</h3>
            <p>Tambahkan layanan pertama agar bisa dipilih saat membuat pesanan.</p>
          </div>
        ) : (
          <div className="pesanan-table-wrapper">
            <table className="pesanan-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Layanan</th>
                  <th>Harga per Kg</th>
                  {isAdmin && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {layanan.map((item, index) => (
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    <td className="nama-pemesan">{item.namaLayanan}</td>
                    <td className="harga-pesanan">
                      Rp {Number(item.hargaPerKg).toLocaleString('id-ID')}
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" onClick={() => handleEdit(item)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            disabled={deletingId === item._id}
                          >
                            {deletingId === item._id ? 'Menghapus...' : 'Hapus'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default Layanan