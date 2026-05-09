import { showFormattedDate } from '../../utils/index';

export default class HomeView {
  getHtml() {
    return `
      <section class="container home-section">
        <h1>Cerita Terbaru</h1>
        <div class="home-layout">
          <div class="stories-panel">
            <div id="stories-list" class="stories-list" aria-label="Daftar cerita">
              <div class="loading-indicator" role="status"><span class="spinner" aria-hidden="true"></span><span>Memuat cerita...</span></div>
            </div>
          </div>
          <div class="map-panel">
            <div id="story-map" class="story-map" role="application" aria-label="Peta lokasi cerita"></div>
          </div>
        </div>
      </section>
    `;
  }

  get storiesList() { return document.getElementById('stories-list'); }
  get mapContainer() { return document.getElementById('story-map'); }

  showLoading() {
    this.storiesList.innerHTML = '<div class="loading-indicator" role="status"><span class="spinner" aria-hidden="true"></span><span>Memuat cerita...</span></div>';
  }

  showError(message) {
    this.storiesList.innerHTML = `<div class="error-state" role="alert"><p>${message}</p></div>`;
  }

  showEmpty() {
    this.storiesList.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><h2>Belum ada cerita.</h2><a href="#/add" class="btn btn-primary">Tambah Cerita</a></div>';
  }

  renderStories(stories, savedIds = new Set()) {
    this.storiesList.innerHTML = stories.map((s) => `
      <article class="story-card" data-story-id="${s.id}" tabindex="0" role="button" aria-label="Cerita dari ${s.name}">
        <img src="${s.photoUrl}" alt="Foto cerita oleh ${s.name}" class="story-card-image" loading="lazy" />
        <div class="story-card-body">
          <h2 class="story-card-name">${s.name}</h2>
          <p class="story-card-desc">${s.description}</p>
          <time class="story-card-date" datetime="${s.createdAt}">${showFormattedDate(s.createdAt)}</time>
        </div>
        <div class="story-card-end">
          <button
            class="save-btn ${savedIds.has(s.id) ? 'saved' : ''}"
            data-story-id="${s.id}"
            aria-label="${savedIds.has(s.id) ? 'Hapus dari tersimpan' : 'Simpan cerita'}"
            aria-pressed="${savedIds.has(s.id)}"
            type="button"
            title="${savedIds.has(s.id) ? 'Tersimpan' : 'Simpan'}"
          >${savedIds.has(s.id) ? '🔖' : '🏷️'}</button>
        </div>
      </article>
    `).join('');
  }

  updateSaveButton(storyId, isSaved) {
    const btn = document.querySelector(`.save-btn[data-story-id="${storyId}"]`);
    if (!btn) return;
    btn.classList.toggle('saved', isSaved);
    btn.setAttribute('aria-pressed', String(isSaved));
    btn.setAttribute('aria-label', isSaved ? 'Hapus dari tersimpan' : 'Simpan cerita');
    btn.title = isSaved ? 'Tersimpan' : 'Simpan';
    btn.textContent = isSaved ? '🔖' : '🏷️';
  }

  getStoryCards() {
    return document.querySelectorAll('.story-card');
  }

  bindStoryCardClick(handler) {
    this.getStoryCards().forEach((card) => {
      const handleEvent = () => handler(card.dataset.storyId);
      card.addEventListener('click', (e) => {
        if (e.target.closest('.save-btn')) return;
        handleEvent();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('.save-btn')) return;
          e.preventDefault();
          handleEvent();
        }
      });
    });
  }

  bindSaveClick(handler) {
    this.storiesList.addEventListener('click', (e) => {
      const btn = e.target.closest('.save-btn');
      if (btn) {
        e.stopPropagation();
        handler(btn.dataset.storyId);
      }
    });
  }

  setActiveCard(storyId) {
    this.getStoryCards().forEach((c) => c.classList.remove('active'));
    const card = document.querySelector(`.story-card[data-story-id="${storyId}"]`);
    if (card) card.classList.add('active');
  }
}
