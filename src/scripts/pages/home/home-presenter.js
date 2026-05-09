import * as api from '../../data/api';
import { saveStory, deleteSavedStory, isStorySaved, getSavedStories } from '../../data/db';
import { showToast } from '../../utils/index';
import CONFIG from '../../config';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default class HomePresenter {
  #view;
  #map = null;
  #markers = [];
  #stories = [];

  constructor(view) {
    this.#view = view;
  }

  async init() {
    this.#initMap();
    await this.#loadStories();
  }

  #initMap() {
    const mapContainer = this.#view.mapContainer;
    mapContainer.style.height = '400px';
    mapContainer.style.minHeight = '400px';

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors', maxZoom: 19,
    });
    const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenTopoMap', maxZoom: 17,
    });
    const dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CARTO', maxZoom: 19,
    });

    this.#map = L.map(mapContainer, {
      center: [CONFIG.MAP_DEFAULT_LAT, CONFIG.MAP_DEFAULT_LNG],
      zoom: CONFIG.MAP_DEFAULT_ZOOM,
      layers: [osm],
    });

    L.control.layers(
      { 'Street': osm, 'Topographic': topo, 'Dark': dark },
      null,
      { position: 'topright' },
    ).addTo(this.#map);
  }

  async #loadStories() {
    try {
      const result = await api.getStories({ location: 1 });

      if (result.error) {
        this.#view.showError(`Gagal: ${result.message}`);
        return;
      }

      const stories = result.listStory || [];
      this.#stories = stories;

      if (!stories.length) {
        this.#view.showEmpty();
        return;
      }

      let savedIds = new Set();
      try {
        const saved = await getSavedStories();
        savedIds = new Set(saved.map((s) => s.id));
      } catch {
        
      }

      this.#view.renderStories(stories, savedIds);
      this.#addMarkers(stories);
      this.#setupSync(stories);
      this.#view.bindSaveClick((storyId) => this.#onSave(storyId));
    } catch {
      this.#view.showError('Gagal memuat cerita. Periksa koneksi internet Anda.');
    }
  }

  async #onSave(storyId) {
    const story = this.#stories.find((s) => s.id === storyId);
    if (!story) return;

    const alreadySaved = await isStorySaved(storyId);

    if (alreadySaved) {
      await deleteSavedStory(storyId);
      this.#view.updateSaveButton(storyId, false);
      showToast('Cerita dihapus dari tersimpan', 'success');
    } else {
      await saveStory(story);
      this.#view.updateSaveButton(storyId, true);
      showToast('Cerita disimpan! 🔖', 'success');
    }
  }

  #addMarkers(stories) {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const defIcon = new L.Icon.Default();
    const actIcon = new L.Icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
    });

    const bounds = [];

    stories.forEach((s) => {
      if (s.lat == null || s.lon == null) return;

      const m = L.marker([s.lat, s.lon], { icon: defIcon }).addTo(this.#map)
        .bindPopup(`<div class="marker-popup"><img src="${s.photoUrl}" alt="Foto oleh ${s.name}" width="150"/><strong>${s.name}</strong><p>${s.description.substring(0, 80)}</p><a href="#/story/${s.id}" class="marker-detail-link">Lihat Detail →</a></div>`);

      m._sid = s.id;
      m._di = defIcon;
      m._ai = actIcon;
      this.#markers.push(m);
      bounds.push([s.lat, s.lon]);
    });

    if (bounds.length) this.#map.fitBounds(bounds, { padding: [30, 30] });
  }

  #setupSync(stories) {
    this.#view.bindStoryCardClick((storyId) => {
      const s = stories.find((x) => x.id === storyId);
      if (!s || s.lat == null) return;

      this.#markers.forEach((m) => m.setIcon(m._di));

      const am = this.#markers.find((m) => m._sid === s.id);
      if (am) {
        am.setIcon(am._ai);
        this.#map.setView([s.lat, s.lon], 15, { animate: true });
        am.openPopup();
      }

      this.#view.setActiveCard(s.id);
    });
  }

  destroy() {
    if (this.#map) {
      this.#map.remove();
      this.#map = null;
    }
    this.#markers = [];
  }
}
