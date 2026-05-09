import * as api from '../../data/api';
import { showToast } from '../../utils/index';

export default class RegisterPresenter {
  #view;

  constructor(view) {
    this.#view = view;
  }

  init() {
    this.#view.bindSubmit((formData) => this.#onSubmit(formData));
  }
  
  async #onSubmit({ name, email, password }) {
    if (!this.#validate(name, email, password)) return;

    this.#view.setLoading(true);

    try {
      const result = await api.register({ name, email, password });

      if (result.error) {
        showToast(result.message, 'error');
        return;
      }

      showToast('Pendaftaran berhasil! Silakan masuk.', 'success');
      this.#view.navigate('#/login');
    } catch (error) {
      showToast('Gagal mendaftar. Periksa koneksi internet Anda.', 'error');
    } finally {
      this.#view.setLoading(false);
    }
  }

  #validate(name, email, password) {
    let isValid = true;

    if (!name) {
      this.#view.showError('register-name-error', 'Nama wajib diisi');
      isValid = false;
    }

    if (!email) {
      this.#view.showError('register-email-error', 'Email wajib diisi');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.#view.showError('register-email-error', 'Format email tidak valid');
      isValid = false;
    }

    if (!password) {
      this.#view.showError('register-password-error', 'Password wajib diisi');
      isValid = false;
    } else if (password.length < 8) {
      this.#view.showError('register-password-error', 'Password minimal 8 karakter');
      isValid = false;
    }

    return isValid;
  }
}
