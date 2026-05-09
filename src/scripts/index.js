import App from './pages/app';
import { registerServiceWorker } from './utils/notification';
import { initSyncListener } from './utils/sync';

document.addEventListener('DOMContentLoaded', async () => {
  await registerServiceWorker();

  initSyncListener();

  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });
  await app.renderPage();

  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });

  const skipLinkElem = document.querySelector('.skip-link');
  skipLinkElem.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector('#main-content').focus();
  });
});
