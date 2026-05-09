import CONFIG from '../config';
import { getToken } from '../utils/auth';

const ENDPOINTS = {
  REGISTER: `${CONFIG.BASE_URL}/register`,
  LOGIN: `${CONFIG.BASE_URL}/login`,
  STORIES: `${CONFIG.BASE_URL}/stories`,
  STORIES_GUEST: `${CONFIG.BASE_URL}/stories/guest`,
  NOTIFICATIONS_SUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

export async function register({ name, email, password }) {
  const response = await fetch(ENDPOINTS.REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return response.json();
}

export async function login({ email, password }) {
  const response = await fetch(ENDPOINTS.LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return response.json();
}

export async function getStories({ location = 1 } = {}) {
  const token = getToken();
  const response = await fetch(`${ENDPOINTS.STORIES}?location=${location}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.json();
}

export async function addStory({ description, photo, lat, lon }) {
  const token = getToken();
  const formData = new FormData();
  formData.append('description', description);
  formData.append('photo', photo);

  if (lat !== undefined && lat !== null) formData.append('lat', lat);
  if (lon !== undefined && lon !== null) formData.append('lon', lon);

  const response = await fetch(ENDPOINTS.STORIES, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  return response.json();
}

export async function getStoryById(id) {
  const token = getToken();
  const response = await fetch(`${ENDPOINTS.STORIES}/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function subscribePush({ endpoint, keys }) {
  const token = getToken();
  const response = await fetch(ENDPOINTS.NOTIFICATIONS_SUBSCRIBE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ endpoint, keys }),
  });
  return response.json();
}

export async function unsubscribePush({ endpoint }) {
  const token = getToken();
  const response = await fetch(ENDPOINTS.NOTIFICATIONS_SUBSCRIBE, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ endpoint }),
  });
  return response.json();
}