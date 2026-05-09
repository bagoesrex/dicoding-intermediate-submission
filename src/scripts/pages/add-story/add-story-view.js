export default class AddStoryView {
  getHtml() {
    return `
      <section class="container add-story-section">
        <h1>Tambah Cerita Baru</h1>
        <form id="add-story-form" class="add-story-form" novalidate>
          <div class="form-group">
            <label for="story-description">Deskripsi Cerita</label>
            <textarea id="story-description" name="description" rows="4" placeholder="Ceritakan pengalaman Anda..." required aria-describedby="desc-error"></textarea>
            <span id="desc-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-group">
            <label for="story-photo">Foto Cerita</label>
            <div class="photo-options">
              <button type="button" id="btn-upload" class="btn btn-secondary btn-sm active" aria-pressed="true">Upload File</button>
              <button type="button" id="btn-camera" class="btn btn-secondary btn-sm" aria-pressed="false">Ambil dari Kamera</button>
            </div>

            <div id="upload-section" class="photo-section">
              <input type="file" id="story-photo" name="photo" accept="image/*" aria-label="Pilih file foto" aria-describedby="photo-error" />
              <div id="photo-preview-upload" class="photo-preview"></div>
            </div>

            <div id="camera-section" class="photo-section" style="display:none;">
              <video id="camera-video" autoplay playsinline aria-label="Preview kamera"></video>
              <canvas id="camera-canvas" style="display:none;"></canvas>
              <div class="camera-controls">
                <button type="button" id="btn-capture" class="btn btn-primary btn-sm">Ambil Foto</button>
                <button type="button" id="btn-retake" class="btn btn-secondary btn-sm" style="display:none;">Ulangi</button>
                <button type="button" id="btn-close-camera" class="btn btn-danger btn-sm">✕ Tutup Kamera</button>
              </div>
              <div id="photo-preview-camera" class="photo-preview"></div>
            </div>
            <span id="photo-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-group">
            <label id="map-label" for="add-story-map">Lokasi (klik pada peta)</label>
            <div id="add-story-map" class="add-story-map" role="application" aria-labelledby="map-label" tabindex="0"></div>
            <p id="location-info" class="location-info">Belum ada lokasi dipilih</p>
            <span id="location-error" class="form-error" role="alert"></span>
          </div>

          <button type="submit" id="submit-story-btn" class="btn btn-primary">
            <span class="btn-text">Kirim Cerita</span>
            <span class="btn-loading" aria-hidden="true"></span>
          </button>
        </form>
      </section>
    `;
  }

  get form() { return document.getElementById('add-story-form'); }
  get descriptionInput() { return document.getElementById('story-description'); }
  get photoInput() { return document.getElementById('story-photo'); }
  get submitButton() { return document.getElementById('submit-story-btn'); }
  get mapContainer() { return document.getElementById('add-story-map'); }
  get videoElement() { return document.getElementById('camera-video'); }
  get canvasElement() { return document.getElementById('camera-canvas'); }
  get btnUpload() { return document.getElementById('btn-upload'); }
  get btnCamera() { return document.getElementById('btn-camera'); }
  get btnCapture() { return document.getElementById('btn-capture'); }
  get btnRetake() { return document.getElementById('btn-retake'); }
  get btnCloseCamera() { return document.getElementById('btn-close-camera'); }
  get uploadSection() { return document.getElementById('upload-section'); }
  get cameraSection() { return document.getElementById('camera-section'); }
  get locationInfo() { return document.getElementById('location-info'); }

  bindUploadClick(handler) {
    this.btnUpload.addEventListener('click', handler);
  }

  bindCameraClick(handler) {
    this.btnCamera.addEventListener('click', handler);
  }

  bindPhotoInputChange(handler) {
    this.photoInput.addEventListener('change', (e) => {
      handler(e.target.files[0]);
    });
  }

  bindCaptureClick(handler) {
    this.btnCapture.addEventListener('click', handler);
  }

  bindRetakeClick(handler) {
    this.btnRetake.addEventListener('click', handler);
  }

  bindCloseCameraClick(handler) {
    this.btnCloseCamera.addEventListener('click', handler);
  }

  bindSubmit(handler) {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.clearErrors();
      handler({
        description: this.descriptionInput.value.trim(),
        photoFile: this.photoInput.files[0],
        isCameraMode: this.isCameraMode(),
      });
    });
  }

  navigate(path) {
    window.location.hash = path;
  }

  showUploadMode() {
    this.uploadSection.style.display = 'block';
    this.cameraSection.style.display = 'none';
    this.btnUpload.classList.add('active');
    this.btnUpload.setAttribute('aria-pressed', 'true');
    this.btnCamera.classList.remove('active');
    this.btnCamera.setAttribute('aria-pressed', 'false');
  }

  showCameraMode() {
    this.uploadSection.style.display = 'none';
    this.cameraSection.style.display = 'block';
    this.btnCamera.classList.add('active');
    this.btnCamera.setAttribute('aria-pressed', 'true');
    this.btnUpload.classList.remove('active');
    this.btnUpload.setAttribute('aria-pressed', 'false');
  }

  isCameraMode() {
    return this.cameraSection.style.display !== 'none';
  }

  showPhotoPreview(containerSelector, blobUrl, altText) {
    const el = document.getElementById(containerSelector);
    if (el) el.innerHTML = `<img src="${blobUrl}" alt="${altText}" />`;
  }

  clearPhotoPreview(containerSelector) {
    const el = document.getElementById(containerSelector);
    if (el) el.innerHTML = '';
  }

  showCaptureMode() {
    this.btnCapture.style.display = 'inline-flex';
    this.btnRetake.style.display = 'none';
  }

  showRetakeMode() {
    this.btnCapture.style.display = 'none';
    this.btnRetake.style.display = 'inline-flex';
  }

  updateLocationInfo(lat, lon) {
    this.locationInfo.textContent = `Lat: ${lat.toFixed(5)}, Lon: ${lon.toFixed(5)}`;
  }

  showError(fieldId, message) {
    const el = document.getElementById(fieldId);
    if (el) { el.textContent = message; el.style.display = 'block'; }
  }

  clearErrors() {
    document.querySelectorAll('.form-error').forEach((el) => {
      el.textContent = '';
      el.style.display = 'none';
    });
  }

  setLoading(isLoading) {
    this.submitButton.classList.toggle('loading', isLoading);
    this.submitButton.disabled = isLoading;
  }
}
