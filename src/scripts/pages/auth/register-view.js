export default class RegisterView {
  getHtml() {
    return `
      <section class="auth-section container">
        <div class="auth-card">
          <h1>Daftar</h1>
          <p class="auth-subtitle">Buat akun baru untuk mulai berbagi cerita</p>

          <form id="register-form" class="auth-form" novalidate>
            <div class="form-group">
              <label for="register-name">Nama</label>
              <input type="text" id="register-name" name="name" placeholder="Nama lengkap Anda" required autocomplete="name" aria-describedby="register-name-error" />
              <span id="register-name-error" class="form-error" role="alert"></span>
            </div>

            <div class="form-group">
              <label for="register-email">Email</label>
              <input type="email" id="register-email" name="email" placeholder="contoh@email.com" required autocomplete="email" aria-describedby="register-email-error" />
              <span id="register-email-error" class="form-error" role="alert"></span>
            </div>

            <div class="form-group">
              <label for="register-password">Password</label>
              <input type="password" id="register-password" name="password" placeholder="Minimal 8 karakter" required minlength="8" autocomplete="new-password" aria-describedby="register-password-error" />
              <span id="register-password-error" class="form-error" role="alert"></span>
            </div>

            <button type="submit" id="register-submit-btn" class="btn btn-primary">
              <span class="btn-text">Daftar</span>
              <span class="btn-loading" aria-hidden="true"></span>
            </button>
          </form>

          <p class="auth-switch">
            Sudah punya akun? <a href="#/login">Masuk di sini</a>
          </p>
        </div>
      </section>
    `;
  }

  get form() { return document.getElementById('register-form'); }
  get nameInput() { return document.getElementById('register-name'); }
  get emailInput() { return document.getElementById('register-email'); }
  get passwordInput() { return document.getElementById('register-password'); }
  get submitButton() { return document.getElementById('register-submit-btn'); }
  
  getFormData() {
    return {
      name: this.nameInput.value.trim(),
      email: this.emailInput.value.trim(),
      password: this.passwordInput.value,
    };
  }

  bindSubmit(handler) {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.clearErrors();
      handler(this.getFormData());
    });
  }

  navigate(path) {
    window.location.hash = path;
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
