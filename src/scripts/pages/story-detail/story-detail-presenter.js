import * as api from '../../data/api';
import CONFIG from '../../config';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default class StoryDetailPresenter {
  #view;
  #map = null;
  #storyId;

  constructor(view, storyId) {
    this.#view = view;
    this.#storyId = storyId;
  }

  async init() {
    await this.#loadStory();
  }

  async #loadStory() {
    try {
      const result = await api.getStoryById(this.#storyId);

      if (result.error || !result.story) {
        this.#view.showError(result.message || 'Cerita tidak ditemukan.');
        return;
      }

      this.#view.renderStory(result.story);

      if (result.story.lat && result.story.lon) {
        this.#initMap(result.story);
      }
    } catch {
      this.#view.showError('Gagal memuat detail cerita. Periksa koneksi Anda.');
    }
  }

  #initMap(story) {
    const mapEl = this.#view.mapContainer;
    if (!mapEl) return;

    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    this.#map = L.map(mapEl, {
      center: [story.lat, story.lon],
      zoom: 15,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.#map);

    L.marker([story.lat, story.lon])
      .addTo(this.#map)
      .bindPopup(`<strong>${story.name}</strong><p>${story.description.substring(0, 80)}</p>`)
      .openPopup();
  }

  destroy() {
    if (this.#map) {
      this.#map.remove();
      this.#map = null;
    }
  }
}
