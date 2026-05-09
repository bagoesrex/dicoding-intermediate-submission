import * as api from '../../data/api';
import { setToken, setUser } from '../../utils/auth';
import { showToast } from '../../utils/index';

export default class LoginPresenter {
  #view;

  constructor(view) {
    this.#view = view;
  }

  init() {
    this.#view.bindSubmit((formData) => this.#onSubmit(formData));
  }

  async #onSubmit({ email, password }) {
    if (!this.#validate(email, password)) return;

    this.#view.setLoading(true);

    try {
      const result = await api.login({ email, password });

      if (result.error) {
        showToast(result.message, 'error');
        return;
      }

      setToken(result.loginResult.token);
      setUser({ userId: result.loginResult.userId, name: result.loginResult.name });
      showToast('Berhasil masuk!', 'success');
      this.#view.navigate('#/');
    } catch (error) {
      showToast('Gagal masuk. Periksa koneksi internet Anda.', 'error');
    } finally {
      this.#view.setLoading(false);
    }
  }

  #validate(email, password) {
    let isValid = true;

    if (!email) {
      this.#view.showError('login-email-error', 'Email wajib diisi');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.#view.showError('login-email-error', 'Format email tidak valid');
      isValid = false;
    }

    if (!password) {
      this.#view.showError('login-password-error', 'Password wajib diisi');
      isValid = false;
    } else if (password.length < 8) {
      this.#view.showError('login-password-error', 'Password minimal 8 karakter');
      isValid = false;
    }

    return isValid;
  }
}
