
import { useEffect, useState } from 'react'
import api from '../services/api'
import './PelangganStyle.css'

function Pelanggan() {
  const [pelanggan, setPelanggan] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const ambilPelanggan = async () => {
      try {
        const response = await api.get('/pelanggan')
        setPelanggan(response.data)
      } catch (err) {
        setError('Gagal mengambil data pelanggan. Pastikan backend berjalan.')
      } finally {
        setLoading(false)
      }
    }

    ambilPelanggan()
  }, [])

  return (
    <main className="pelanggan-page">
      <div className="pelanggan-heading">
        <span className="pelanggan-icon">👥</span>
        <h1>Data Pelanggan</h1>
        <p>Kelola dan lihat informasi pelanggan LaundryKu.</p>
      </div>

      <section className="pelanggan-card">
        <div className="pelanggan-card-header">
          <div>
            <h2>Daftar Pelanggan</h2>
            <p>Informasi seluruh pelanggan yang terdaftar</p>
          </div>
          <span className="pelanggan-count">
            {pelanggan.length} Pelanggan
          </span>
        </div>

        {loading ? (
          <p className="pelanggan-status">Memuat data pelanggan...</p>
        ) : error ? (
          <p className="pelanggan-error">{error}</p>
        ) : pelanggan.length === 0 ? (
          <div className="pelanggan-empty">
            <span>📭</span>
            <h3>Belum Ada Pelanggan</h3>
            <p>Data pelanggan yang terdaftar akan muncul di sini.</p>
          </div>
        ) : (
          <div className="pelanggan-table-wrapper">
            <table className="pelanggan-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Nama Pelanggan</th>
                  <th>Nomor Telepon</th>
                  <th>Alamat</th>
                </tr>
              </thead>
              <tbody>
                {pelanggan.map((item, index) => (
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    <td className="nama-pelanggan">
                      {item.namaPelanggan}
                    </td>
                    <td>{item.nomorTelepon}</td>
                    <td>{item.alamat}</td>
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

export default Pelanggan
