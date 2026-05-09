import { getSavedStories, deleteSavedStory, getPendingStories } from '../../data/db';
import { syncPendingStories } from '../../utils/sync';
import { showToast } from '../../utils/index';

export default class SavedPresenter {
  #view;
  #allStories = [];
  #searchQuery = '';
  #sortBy = 'newest';

  constructor(view) {
    this.#view = view;
  }

  async init() {
    await this.#loadStories();
    await this.#loadPending();
    this.#setupBindings();
  }

  async #loadStories() {
    try {
      this.#allStories = await getSavedStories();
      this.#renderFiltered();
    } catch {
      this.#view.showError('Gagal memuat cerita tersimpan.');
    }
  }

  async #loadPending() {
    try {
      const pending = await getPendingStories();
      this.#view.renderPending(pending);
    } catch {

    }
  }

  #renderFiltered() {
    let stories = [...this.#allStories];

    if (this.#searchQuery.trim()) {
      const q = this.#searchQuery.toLowerCase();
      stories = stories.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q),
      );
    }

    switch (this.#sortBy) {
      case 'oldest':
        stories.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'name':
        stories.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        stories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    this.#view.renderStories(stories);
  }

  async #onDelete(storyId) {
    try {
      await deleteSavedStory(storyId);
      this.#allStories = this.#allStories.filter((s) => s.id !== storyId);
      this.#renderFiltered();
      showToast('Cerita dihapus dari tersimpan', 'success');
    } catch {
      showToast('Gagal menghapus cerita', 'error');
    }
  }

  #setupBindings() {
    this.#view.bindSearch((query) => {
      this.#searchQuery = query;
      this.#renderFiltered();
    });

    this.#view.bindSort((sortBy) => {
      this.#sortBy = sortBy;
      this.#renderFiltered();
    });

    this.#view.bindDelete((storyId) => this.#onDelete(storyId));

    this.#view.bindSyncNow(async () => {
      if (!navigator.onLine) {
        showToast('Tidak ada koneksi internet. Coba lagi saat online.', 'error');
        return;
      }
      await syncPendingStories();
      await this.#loadPending();
    });
  }
}
