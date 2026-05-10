import { showFormattedDate } from '../../utils/index';

export default class SavedView {
  getHtml() {
    return `
      <section class="container saved-section">
        <div class="saved-header">
          <h1>Cerita Tersimpan</h1>
          <p class="saved-subtitle">Koleksi cerita yang kamu simpan untuk dibaca kembali.</p>
        </div>

        <div class="saved-toolbar">
          <div class="search-box">
            <label for="saved-search" class="visually-hidden">Cari cerita tersimpan</label>
            <span class="search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              id="saved-search"
              class="search-input"
              placeholder="Cari cerita tersimpan..."
              autocomplete="off"
            />
          </div>

          <div class="filter-controls">
            <label for="saved-sort" class="visually-hidden">Urutkan berdasarkan</label>
            <select id="saved-sort" class="sort-select" aria-label="Urutkan berdasarkan">
              <option value="newest">Terbaru Disimpan</option>
              <option value="oldest">Terlama Disimpan</option>
              <option value="name">Nama A–Z</option>
            </select>
          </div>
        </div>

        <div id="saved-count" class="saved-count" aria-live="polite"></div>

        <div id="saved-list" class="saved-list" aria-label="Daftar cerita tersimpan">
          <div class="loading-indicator" role="status">
            <span class="spinner" aria-hidden="true"></span>
            <span>Memuat cerita tersimpan...</span>
          </div>
        </div>

        <div id="pending-section" class="pending-section" style="display:none;">
          <div class="pending-header">
            <h2>⏳ Antrian Sinkronisasi Offline</h2>
            <p>Cerita berikut dibuat saat offline dan akan otomatis terkirim saat online.</p>
          </div>
          <div id="pending-list" class="pending-list"></div>
          <button id="sync-now-btn" class="btn btn-primary btn-sm" type="button">
            🔄 Sinkronkan Sekarang
          </button>
        </div>
      </section>
    `;
  }

  get searchInput() { return document.getElementById('saved-search'); }
  get sortSelect() { return document.getElementById('saved-sort'); }
  get savedList() { return document.getElementById('saved-list'); }
  get savedCount() { return document.getElementById('saved-count'); }
  get pendingSection() { return document.getElementById('pending-section'); }
  get pendingList() { return document.getElementById('pending-list'); }
  get syncNowBtn() { return document.getElementById('sync-now-btn'); }

  renderStories(stories) {
    if (!stories.length) {
      this.savedList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔖</div>
          <h2>Belum Ada Cerita Tersimpan</h2>
          <p>Simpan cerita dari halaman beranda untuk membacanya kapan saja.</p>
          <a href="#/" class="btn btn-primary">Jelajahi Cerita</a>
        </div>
      `;
      this.savedCount.textContent = '';
      return;
    }

    this.savedCount.textContent = `${stories.length} cerita tersimpan`;
    this.savedList.innerHTML = stories.map((s) => `
      <article class="saved-card" data-story-id="${s.id}" tabindex="0">
        <img src="${s.photoUrl}" alt="Foto cerita oleh ${s.name}" class="saved-card-image" loading="lazy" />
        <div class="saved-card-body">
          <h2 class="saved-card-name">${s.name}</h2>
          <p class="saved-card-desc">${s.description}</p>
          <time class="saved-card-date" datetime="${s.createdAt}">${showFormattedDate(s.createdAt)}</time>
          ${s.lat && s.lon ? `<span class="saved-card-location">📍 ${s.lat.toFixed(3)}, ${s.lon.toFixed(3)}</span>` : ''}
        </div>
        <div class="saved-card-actions">
          <a href="#/story/${s.id}" class="btn btn-secondary btn-sm" aria-label="Lihat detail cerita ${s.name}">Detail</a>
          <button
            class="btn btn-danger btn-sm delete-btn"
            data-story-id="${s.id}"
            aria-label="Hapus cerita ${s.name} dari tersimpan"
            type="button"
          >🗑️ Hapus</button>
        </div>
      </article>
    `).join('');
  }

  renderPending(pendingStories) {
    if (!pendingStories.length) {
      this.pendingSection.style.display = 'none';
      return;
    }
    this.pendingSection.style.display = 'block';
    this.pendingList.innerHTML = pendingStories.map((s) => `
      <div class="pending-card">
        <span class="pending-icon">📝</span>
        <div>
          <strong>${s.description.substring(0, 60)}${s.description.length > 60 ? '...' : ''}</strong>
          <small>Disimpan: ${showFormattedDate(s.savedAt)}</small>
        </div>
      </div>
    `).join('');
  }

  showError(message) {
    this.savedList.innerHTML = `<div class="error-state" role="alert"><p>${message}</p></div>`;
  }

  bindSearch(handler) {
    this.searchInput.addEventListener('input', (e) => handler(e.target.value));
  }

  bindSort(handler) {
    this.sortSelect.addEventListener('change', (e) => handler(e.target.value));
  }

  bindDelete(handler) {
    this.savedList.addEventListener('click', (e) => {
      const btn = e.target.closest('.delete-btn');
      if (btn) handler(btn.dataset.storyId);
    });
  }

  bindSyncNow(handler) {
    this.syncNowBtn?.addEventListener('click', handler);
  }
}
