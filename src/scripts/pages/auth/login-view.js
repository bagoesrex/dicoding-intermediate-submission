export default class LoginView {
  getHtml() {
    return `
      <section class="auth-section container">
        <div class="auth-card">
          <h1>Masuk</h1>
          <p class="auth-subtitle">Masuk ke akun Anda untuk melanjutkan</p>

          <form id="login-form" class="auth-form" novalidate>
            <div class="form-group">
              <label for="login-email">Email</label>
              <input
                type="email"
                id="login-email"
                name="email"
                placeholder="contoh@email.com"
                required
                autocomplete="email"
                aria-describedby="login-email-error"
              />
              <span id="login-email-error" class="form-error" role="alert"></span>
            </div>

            <div class="form-group">
              <label for="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                name="password"
                placeholder="Minimal 8 karakter"
                required
                minlength="8"
                autocomplete="current-password"
                aria-describedby="login-password-error"
              />
              <span id="login-password-error" class="form-error" role="alert"></span>
            </div>

            <button type="submit" id="login-submit-btn" class="btn btn-primary">
              <span class="btn-text">Masuk</span>
              <span class="btn-loading" aria-hidden="true"></span>
            </button>
          </form>

          <p class="auth-switch">
            Belum punya akun? <a href="#/register">Daftar di sini</a>
          </p>
        </div>
      </section>
    `;
  }

  get form() { return document.getElementById('login-form'); }
  get emailInput() { return document.getElementById('login-email'); }
  get passwordInput() { return document.getElementById('login-password'); }
  get submitButton() { return document.getElementById('login-submit-btn'); }

  getFormData() {
    return {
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
