import { showFormattedDate } from '../../utils/index';

export default class StoryDetailView {
  getHtml() {
    return `
      <section class="container detail-section">
        <a href="#/" class="btn btn-secondary btn-sm back-btn" aria-label="Kembali ke beranda">← Kembali</a>
        <div id="detail-content" class="detail-content">
          <div class="loading-indicator" role="status">
            <span class="spinner" aria-hidden="true"></span>
            <span>Memuat cerita...</span>
          </div>
        </div>
      </section>
    `;
  }

  get detailContent() { return document.getElementById('detail-content'); }
  get mapContainer() { return document.getElementById('detail-map'); }

  renderStory(story) {
    this.detailContent.innerHTML = `
      <article class="detail-card">
        <div class="detail-image-wrapper">
          <img
            src="${story.photoUrl}"
            alt="Foto cerita oleh ${story.name}"
            class="detail-image"
          />
        </div>
        <div class="detail-body">
          <div class="detail-meta">
            <span class="detail-author">👤 ${story.name}</span>
            <time class="detail-date" datetime="${story.createdAt}">
              📅 ${showFormattedDate(story.createdAt)}
            </time>
          </div>
          <h1 class="detail-title">Cerita dari ${story.name}</h1>
          <p class="detail-description">${story.description}</p>
          ${story.lat && story.lon
            ? `<div class="detail-location-info">
                <span>📍 Lokasi: ${story.lat.toFixed(5)}, ${story.lon.toFixed(5)}</span>
               </div>
               <div id="detail-map" class="detail-map" role="application" aria-label="Peta lokasi cerita"></div>`
            : '<p class="detail-no-location">📍 Lokasi tidak tersedia</p>'
          }
        </div>
      </article>
    `;
  }

  showError(message) {
    this.detailContent.innerHTML = `
      <div class="error-state" role="alert">
        <p>${message}</p>
        <a href="#/" class="btn btn-primary">Kembali ke Beranda</a>
      </div>
    `;
  }
}
