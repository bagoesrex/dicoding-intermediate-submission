import * as api from '../../data/api';
import { addPendingStory } from '../../data/db';
import { showToast } from '../../utils/index';
import { blobToBase64 } from '../../utils/sync';
import CONFIG from '../../config';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default class AddStoryPresenter {
  #view;
  #map = null;
  #marker = null;
  #selectedLat = null;
  #selectedLon = null;
  #stream = null;
  #capturedBlob = null;

  constructor(view) {
    this.#view = view;
  }

  init() {
    this.#initMap();
    this.#setupPhotoOptions();
    this.#setupForm();
  }

  #initMap() {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const mapContainer = this.#view.mapContainer;
    mapContainer.style.height = '300px';
    mapContainer.style.minHeight = '300px';

    this.#map = L.map(mapContainer, {
      center: [CONFIG.MAP_DEFAULT_LAT, CONFIG.MAP_DEFAULT_LNG],
      zoom: CONFIG.MAP_DEFAULT_ZOOM,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.#map);

    this.#map.on('click', (e) => {
      this.#selectedLat = e.latlng.lat;
      this.#selectedLon = e.latlng.lng;
      if (this.#marker) this.#map.removeLayer(this.#marker);
      this.#marker = L.marker([this.#selectedLat, this.#selectedLon]).addTo(this.#map);
      this.#view.updateLocationInfo(this.#selectedLat, this.#selectedLon);
    });
  }

  #setupPhotoOptions() {
    this.#view.bindUploadClick(() => {
      this.#view.showUploadMode();
      this.#stopCamera();
    });

    this.#view.bindCameraClick(async () => {
      this.#view.showCameraMode();
      await this.#startCamera();
    });

    this.#view.bindPhotoInputChange((file) => {
      if (file) {
        this.#view.showPhotoPreview('photo-preview-upload', URL.createObjectURL(file), 'Preview foto yang dipilih');
      } else {
        this.#view.clearPhotoPreview('photo-preview-upload');
      }
    });

    this.#view.bindCaptureClick(() => this.#capturePhoto());
    this.#view.bindRetakeClick(() => this.#retakePhoto());
    this.#view.bindCloseCameraClick(() => {
      this.#stopCamera();
      this.#view.showUploadMode();
    });
  }

  async #startCamera() {
    try {
      this.#stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      this.#view.videoElement.srcObject = this.#stream;
    } catch (err) {
      showToast('Gagal mengakses kamera: ' + err.message, 'error');
    }
  }

  #stopCamera() {
    if (this.#stream) {
      this.#stream.getTracks().forEach((t) => t.stop());
      this.#stream = null;
    }
    if (this.#view.videoElement) {
      this.#view.videoElement.srcObject = null;
    }
  }

  #capturePhoto() {
    const video = this.#view.videoElement;
    const canvas = this.#view.canvasElement;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      this.#capturedBlob = blob;
      this.#view.showPhotoPreview('photo-preview-camera', URL.createObjectURL(blob), 'Foto yang diambil dari kamera');
      this.#view.showRetakeMode();
      this.#stopCamera();
    }, 'image/jpeg', 0.8);
  }

  #retakePhoto() {
    this.#capturedBlob = null;
    this.#view.clearPhotoPreview('photo-preview-camera');
    this.#view.showCaptureMode();
    this.#startCamera();
  }

  #setupForm() {
    this.#view.bindSubmit(async ({ description, photoFile, isCameraMode }) => {
      const photo = isCameraMode ? this.#capturedBlob : photoFile;

      if (!this.#validate(description, photo)) return;

      this.#view.setLoading(true);

      try {
        if (!navigator.onLine) {
          await this.#saveOffline(description, photo);
          this.#stopCamera();
          this.#view.navigate('#/saved');
          return;
        }

        const result = await api.addStory({
          description,
          photo,
          lat: this.#selectedLat,
          lon: this.#selectedLon,
        });

        if (result.error) {
          showToast(result.message, 'error');
          return;
        }

        showToast('Cerita berhasil ditambahkan! 🎉', 'success');
        this.#stopCamera();
        this.#view.navigate('#/');
      } catch {
        showToast('Koneksi bermasalah. Menyimpan offline...', 'error');
        await this.#saveOffline(description, photo);
        this.#stopCamera();
        this.#view.navigate('#/saved');
      } finally {
        this.#view.setLoading(false);
      }
    });
  }

  async #saveOffline(description, photo) {
    const photoBase64 = photo ? await blobToBase64(photo) : null;
    await addPendingStory({
      description,
      photo: photoBase64,
      lat: this.#selectedLat,
      lon: this.#selectedLon,
    });
    showToast('📱 Tersimpan offline. Akan otomatis terkirim saat online.', 'success');
  }

  #validate(desc, photo) {
    let valid = true;

    if (!desc) {
      this.#view.showError('desc-error', 'Deskripsi wajib diisi');
      valid = false;
    }

    if (!photo) {
      this.#view.showError('photo-error', 'Foto wajib disertakan');
      valid = false;
    }

    return valid;
  }

  destroy() {
    this.#stopCamera();
    if (this.#map) {
      this.#map.remove();
      this.#map = null;
    }
  }
}
