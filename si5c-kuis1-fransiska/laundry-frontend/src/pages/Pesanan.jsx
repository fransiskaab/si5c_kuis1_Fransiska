
import { useEffect, useState } from 'react'
import api from '../services/api'
import './PesananStyle.css'

function Pesanan() {
  const [pesanan, setPesanan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const ambilPesanan = async () => {
      try {
        const response = await api.get('/laundry')
        setPesanan(response.data)
      } catch (err) {
        setError('Gagal mengambil data pesanan. Pastikan backend berjalan.')
      } finally {
        setLoading(false)
      }
    }

    ambilPesanan()
  }, [])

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
          <span className="pesanan-count">
            {pesanan.length} Pesanan
          </span>
        </div>

        {loading ? (
          <p className="pesanan-status">Memuat data pesanan...</p>
        ) : error ? (
          <p className="pesanan-error">{error}</p>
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
                </tr>
              </thead>
              <tbody>
                {pesanan.map((item, index) => (
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    <td className="nama-pemesan">
                      {item.pelanggan?.namaPelanggan || 'Pelanggan'}
                    </td>
                    <td>{item.layanan?.jenisLayanan || '-'}</td>
                    <td>{item.berat} kg</td>
                    <td className="harga-pesanan">
                      Rp {item.totalHarga?.toLocaleString('id-ID') || 0}
                    </td>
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

export default Pesanan
