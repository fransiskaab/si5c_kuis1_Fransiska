import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../services/authState'
import './PesananStyle.css'

function Pesanan() {
  const { user } = useAuth()
  const [pesanan, setPesanan] = useState([])
  const [jumlahPesanan, setJumlahPesanan] = useState(0)
  const [halaman, setHalaman] = useState(1)
  const [totalHalaman, setTotalHalaman] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pesanAksi, setPesanAksi] = useState('')
  const [tipePesanAksi, setTipePesanAksi] = useState('')
  const [deletingId, setDeletingId] = useState('')

  useEffect(() => {
    let masihAktif = true

    const ambilPesanan = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/laundry', {
          params: { page: halaman, sortBy: 'createdAt', order: 'desc' },
        })

        if (masihAktif) {
          const hasil = response.data
          setPesanan(Array.isArray(hasil?.data) ? hasil.data : [])
          setJumlahPesanan(Number(hasil?.jumlahData) || 0)
          setTotalHalaman(Math.max(Number(hasil?.totalHalaman) || 1, 1))
        }
      } catch (requestError) {
        if (masihAktif) {
          setError(
            requestError.response?.data?.message ||
              'Gagal mengambil data pesanan. Pastikan backend berjalan.',
          )
        }
      } finally {
        if (masihAktif) {
          setLoading(false)
        }
      }
    }

    ambilPesanan()
    return () => {
      masihAktif = false
    }
  }, [halaman, refresh])

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus pesanan ini?')) return

    setDeletingId(id)
    setPesanAksi('')
    try {
      const response = await api.delete(`/laundry/${id}`)
      if (response.status !== 200 || !response.data?.data?._id) {
        throw new Error('Server belum mengonfirmasi penghapusan pesanan.')
      }

      setPesanAksi('Pesanan berhasil dihapus.')
      setTipePesanAksi('success')
      if (pesanan.length === 1 && halaman > 1) {
        setHalaman((current) => current - 1)
      } else {
        setRefresh((current) => current + 1)
      }
    } catch (requestError) {
      setPesanAksi(
        requestError.response?.data?.message ||
          requestError.message ||
          'Gagal menghapus pesanan.',
      )
      setTipePesanAksi('error')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <main className="pesanan-page">
      <div className="pesanan-heading">
        <span className="pesanan-icon">🧺</span>
        <h1>Data Pesanan</h1>
        <p>Lihat dan pantau seluruh pesanan laundry.</p>
      </div>

      <section className="pesanan-card">
        <div className="pesanan-card-header">
          <div>
            <h2>Daftar Pesanan Laundry</h2>
            <p>Informasi pesanan pelanggan LaundryKu</p>
          </div>
          <span className="pesanan-count">{jumlahPesanan} Pesanan</span>
        </div>

        {loading ? (
          <p className="pesanan-status">Memuat data pesanan...</p>
        ) : error ? (
          <p className="pesanan-error" role="alert">{error}</p>
        ) : pesanan.length === 0 ? (
          <div className="pesanan-empty">
            <span>📭</span>
            <h3>Belum Ada Pesanan</h3>
            <p>Pesanan laundry yang dibuat akan muncul di sini.</p>
          </div>
        ) : (
          <div className="pesanan-table-wrapper">
            <table className="pesanan-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Pelanggan</th>
                  <th>Jenis Layanan</th>
                  <th>Berat</th>
                  <th>Total Harga</th>
                  {user?.role === 'admin' && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {pesanan.map((item, index) => (
                  <tr key={item._id}>
                    <td>{(halaman - 1) * 2 + index + 1}</td>
                    <td className="nama-pemesan">
                      {item.pelanggan?.namaPelanggan || 'Pelanggan'}
                    </td>
                    <td>{item.layanan?.jenisLayanan || '-'}</td>
                    <td>{item.berat} kg</td>
                    <td className="harga-pesanan">
                      Rp {item.totalHarga?.toLocaleString('id-ID') || 0}
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                        >
                          {deletingId === item._id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pesanAksi && (
          <p
            className={tipePesanAksi === 'error' ? 'pesanan-error' : 'pesanan-status'}
            role={tipePesanAksi === 'error' ? 'alert' : 'status'}
          >
            {pesanAksi}
          </p>
        )}

        {!loading && !error && totalHalaman > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '20px' }}>
            <button
              type="button"
              onClick={() => setHalaman((current) => Math.max(current - 1, 1))}
              disabled={halaman === 1}
            >
              Sebelumnya
            </button>
            <span>Halaman {halaman} dari {totalHalaman}</span>
            <button
              type="button"
              onClick={() => setHalaman((current) => Math.min(current + 1, totalHalaman))}
              disabled={halaman === totalHalaman}
            >
              Berikutnya
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default Pesanan
