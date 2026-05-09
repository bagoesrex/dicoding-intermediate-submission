import { getPendingStories, deletePendingStory } from '../data/db';
import * as api from '../data/api';
import { showToast } from './index';

export async function syncPendingStories() {
  if (!navigator.onLine) return;

  const pending = await getPendingStories();
  if (!pending.length) return;

  let synced = 0;
  let failed = 0;

  for (const story of pending) {
    try {
      let photo = story.photo;

      if (typeof photo === 'string' && photo.startsWith('data:')) {
        photo = base64ToBlob(photo);
      }

      const result = await api.addStory({
        description: story.description,
        photo,
        lat: story.lat,
        lon: story.lon,
      });

      if (!result.error) {
        await deletePendingStory(story.id);
        synced++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  if (synced > 0) {
    showToast(`✅ ${synced} cerita offline berhasil disinkronkan!`, 'success');
  }
  if (failed > 0) {
    showToast(`⚠️ ${failed} cerita gagal disinkronkan`, 'error');
  }
}

export function initSyncListener() {
  window.addEventListener('online', async () => {
    showToast('🌐 Koneksi kembali! Menyinkronkan data...', 'success');
    await syncPendingStories();
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', async (event) => {
      if (event.data?.type === 'SYNC_PENDING_STORIES') {
        await syncPendingStories();
      }
    });
  }
}

function base64ToBlob(base64) {
  const [header, data] = base64.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const binary = atob(data);
  const array = Uint8Array.from([...binary].map((c) => c.charCodeAt(0)));
  return new Blob([array], { type: mime });
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
