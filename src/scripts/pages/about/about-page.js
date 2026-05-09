export default class AboutView {
  getHtml() {
    return `
      <section class="container about-section">
        <div class="about-card">
          <h1>Tentang Story App</h1>

          <div class="about-content">
            <p class="about-lead">
              <strong>Story App</strong> adalah platform berbagi cerita dan pengalaman menarik
              dari berbagai tempat di seluruh Indonesia. Abadikan momen terbaikmu dan bagikan
              kepada komunitas!
            </p>

            <div class="about-features">
              <h2>Fitur Utama</h2>
              <ul class="feature-list">
                <li>
                  <span class="feature-icon" aria-hidden="true">📖</span>
                  <div>
                    <strong>Berbagi Cerita</strong>
                    <p>Tulis dan bagikan pengalaman menarikmu lengkap dengan foto.</p>
                  </div>
                </li>
                <li>
                  <span class="feature-icon" aria-hidden="true">🗺️</span>
                  <div>
                    <strong>Peta Interaktif</strong>
                    <p>Lihat lokasi cerita dari seluruh Indonesia dalam peta digital.</p>
                  </div>
                </li>
                <li>
                  <span class="feature-icon" aria-hidden="true">📸</span>
                  <div>
                    <strong>Kamera Langsung</strong>
                    <p>Ambil foto langsung dari kamera perangkatmu saat membuat cerita.</p>
                  </div>
                </li>
                <li>
                  <span class="feature-icon" aria-hidden="true">🌍</span>
                  <div>
                    <strong>Multi Layer Peta</strong>
                    <p>Pilih tampilan peta sesuai preferensimu: Street, Topographic, atau Dark mode.</p>
                  </div>
                </li>
              </ul>
            </div>

            <div class="about-tech">
              <h2>Teknologi</h2>
              <p>Dibangun menggunakan Vanilla JavaScript, Leaflet, dan View Transitions API dengan arsitektur MVP.</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }
}
