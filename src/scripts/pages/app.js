import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import { isLoggedIn, removeAuth, getUser } from '../utils/auth';
import { isPushSubscribed, subscribePush, unsubscribePush } from '../utils/notification';
import { showToast } from '../utils/index';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #overlay = null;
  #currentPage = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this.#overlay = document.getElementById('drawer-overlay');
    this.#setupDrawer();
  }

  #openDrawer() {
    this.#navigationDrawer.classList.add('open');
    this.#overlay?.classList.add('visible');
    this.#drawerButton.setAttribute('aria-expanded', 'true');
    this.#drawerButton.setAttribute('aria-label', 'Tutup menu navigasi');
    document.body.style.overflow = 'hidden';
  }

  #closeDrawer() {
    this.#navigationDrawer.classList.remove('open');
    this.#overlay?.classList.remove('visible');
    this.#drawerButton.setAttribute('aria-expanded', 'false');
    this.#drawerButton.setAttribute('aria-label', 'Buka menu navigasi');
    document.body.style.overflow = '';
  }

  #setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.contains('open')
        ? this.#closeDrawer()
        : this.#openDrawer();
    });

    this.#overlay?.addEventListener('click', () => this.#closeDrawer());

    document.getElementById('drawer-close-btn')?.addEventListener('click', () =>
      this.#closeDrawer(),
    );

    this.#navigationDrawer.addEventListener('click', (event) => {
      if (event.target.closest('a')) this.#closeDrawer();
    });
  }

  async #updateNav() {
    const navList = document.getElementById('nav-list');
    const desktopNav = document.getElementById('desktop-nav');
    const mobileNotifBtn = document.getElementById('mobile-notif-btn');

    if (isLoggedIn()) {
      const user = getUser();
      const isSubscribed = await isPushSubscribed();
      const logoutLabel = `Keluar dari akun ${user?.name || ''}`;

      navList.innerHTML = `
        <li><a href="#/">Beranda</a></li>
        <li><a href="#/add">Tambah Cerita</a></li>
        <li><a href="#/saved">Tersimpan</a></li>
        <li><a href="#/about">Tentang</a></li>
        <li>
          <button id="mobile-drawer-logout" class="nav-logout-btn" type="button"
            aria-label="${logoutLabel}">Logout</button>
        </li>
      `;
      document.getElementById('mobile-drawer-logout').addEventListener('click', () => {
        removeAuth();
        this.#closeDrawer();
        window.location.hash = '#/login';
      });

      desktopNav.innerHTML = `
        <ul class="nav-list" role="list">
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
            <button id="desktop-logout-btn" class="nav-logout-btn" type="button"
              aria-label="${logoutLabel}">Logout</button>
          </li>
        </ul>
      `;
      document.getElementById('desktop-logout-btn').addEventListener('click', () => {
        removeAuth();
        window.location.hash = '#/login';
      });
      document.getElementById('notif-toggle-btn').addEventListener('click', () =>
        this.#togglePushNotification(),
      );

      if (mobileNotifBtn) {
        mobileNotifBtn.style.display = 'flex';
        this.#syncMobileNotifBtn(mobileNotifBtn, isSubscribed);

        const freshBtn = mobileNotifBtn.cloneNode(true);
        mobileNotifBtn.replaceWith(freshBtn);
        freshBtn.addEventListener('click', () => this.#togglePushNotification());
      }
    } else {
      navList.innerHTML = `
        <li><a href="#/login">Masuk</a></li>
        <li><a href="#/register">Daftar</a></li>
        <li><a href="#/about">Tentang</a></li>
      `;
      desktopNav.innerHTML = `
        <ul class="nav-list" role="list">
          <li><a href="#/login">Masuk</a></li>
          <li><a href="#/register">Daftar</a></li>
          <li><a href="#/about">Tentang</a></li>
        </ul>
      `;
      if (mobileNotifBtn) mobileNotifBtn.style.display = 'none';
    }
  }

  #syncMobileNotifBtn(btn, isSubscribed) {
    btn.textContent = isSubscribed ? '🔔' : '🔕';
    btn.setAttribute('aria-pressed', String(isSubscribed));
    btn.setAttribute('aria-label', isSubscribed ? 'Matikan notifikasi' : 'Aktifkan notifikasi');
    btn.title = isSubscribed ? 'Notifikasi Aktif' : 'Aktifkan Notifikasi';
    btn.classList.toggle('subscribed', isSubscribed);
  }

  async #togglePushNotification() {
    const desktopBtn = document.getElementById('notif-toggle-btn');
    const mobileBtn = document.getElementById('mobile-notif-btn');

    if (desktopBtn) desktopBtn.disabled = true;
    if (mobileBtn) mobileBtn.disabled = true;

    try {
      const isSubscribed = await isPushSubscribed();
      if (isSubscribed) {
        await unsubscribePush();
        if (desktopBtn) {
          desktopBtn.textContent = '🔕';
          desktopBtn.classList.remove('subscribed');
          desktopBtn.setAttribute('aria-pressed', 'false');
          desktopBtn.setAttribute('aria-label', 'Aktifkan notifikasi push');
        }
        if (mobileBtn) this.#syncMobileNotifBtn(mobileBtn, false);
        showToast('Notifikasi dinonaktifkan', 'success');
      } else {
        await subscribePush();
        if (desktopBtn) {
          desktopBtn.textContent = '🔔';
          desktopBtn.classList.add('subscribed');
          desktopBtn.setAttribute('aria-pressed', 'true');
          desktopBtn.setAttribute('aria-label', 'Matikan notifikasi push');
        }
        if (mobileBtn) this.#syncMobileNotifBtn(mobileBtn, true);
        showToast('Notifikasi diaktifkan! 🔔', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Gagal mengubah pengaturan notifikasi', 'error');
    } finally {
      if (desktopBtn) desktopBtn.disabled = false;
      if (mobileBtn) mobileBtn.disabled = false;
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

    this.#closeDrawer();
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
