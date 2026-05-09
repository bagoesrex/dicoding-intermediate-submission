import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import { isLoggedIn, removeAuth, getUser } from '../utils/auth';
import { isPushSubscribed, subscribePush, unsubscribePush } from '../utils/notification';
import { showToast } from '../utils/index';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #currentPage = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this.#setupDrawer();
  }

  #setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });
    document.body.addEventListener('click', (event) => {
      if (
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this.#navigationDrawer.classList.remove('open');
      }
      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      });
    });
  }

  async #updateNav() {
    const navList = document.getElementById('nav-list');
    if (isLoggedIn()) {
      const user = getUser();
      const isSubscribed = await isPushSubscribed();
      navList.innerHTML = `
        <li><a href="#/">Beranda</a></li>
        <li><a href="#/add">Tambah Cerita</a></li>
        <li><a href="#/saved">Tersimpan</a></li>
        <li><a href="#/about">Tentang</a></li>
        <li>
          <button
            id="notif-toggle-btn"
            class="nav-notif-btn ${isSubscribed ? 'subscribed' : ''}"
            type="button"
            aria-label="${isSubscribed ? 'Matikan notifikasi push' : 'Aktifkan notifikasi push'}"
            aria-pressed="${isSubscribed}"
            title="${isSubscribed ? 'Notifikasi Aktif' : 'Aktifkan Notifikasi'}"
          >${isSubscribed ? '🔔' : '🔕'}</button>
        </li>
        <li>
          <button id="logout-btn" class="nav-logout-btn" type="button"
            aria-label="Keluar dari akun ${user?.name || ''}">Logout</button>
        </li>
      `;

      document.getElementById('logout-btn').addEventListener('click', () => {
        removeAuth();
        window.location.hash = '#/login';
      });

      document.getElementById('notif-toggle-btn').addEventListener('click', () => {
        this.#togglePushNotification();
      });
    } else {
      navList.innerHTML = `
        <li><a href="#/login">Masuk</a></li>
        <li><a href="#/register">Daftar</a></li>
        <li><a href="#/about">Tentang</a></li>
      `;
    }
  }

  async #togglePushNotification() {
    const btn = document.getElementById('notif-toggle-btn');
    if (!btn) return;
    btn.disabled = true;
    try {
      const isSubscribed = await isPushSubscribed();
      if (isSubscribed) {
        await unsubscribePush();
        btn.textContent = '🔕';
        btn.classList.remove('subscribed');
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Aktifkan notifikasi push');
        showToast('Notifikasi dinonaktifkan', 'success');
      } else {
        await subscribePush();
        btn.textContent = '🔔';
        btn.classList.add('subscribed');
        btn.setAttribute('aria-pressed', 'true');
        btn.setAttribute('aria-label', 'Matikan notifikasi push');
        showToast('Notifikasi diaktifkan! 🔔', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Gagal mengubah pengaturan notifikasi', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  async renderPage() {
    const url = getActiveRoute();
    const page = routes[url] || routes['/'];

    const protectedRoutes = ['/', '/add', '/saved', '/story/:id'];
    if (protectedRoutes.includes(url) && !isLoggedIn()) {
      window.location.hash = '#/login';
      return;
    }

    if (this.#currentPage && typeof this.#currentPage.destroy === 'function') {
      this.#currentPage.destroy();
    }

    await this.#updateNav();

    if (document.startViewTransition) {
      const transition = document.startViewTransition(async () => {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
      });
      await transition.finished;
    } else {
      this.#content.innerHTML = await page.render();
      await page.afterRender();
    }

    this.#currentPage = page;
  }
}

export default App;
