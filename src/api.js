const BASE = 'http://localhost:3001/api';

function headers(token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

export async function fetchArticles(params = {}) {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE}/articles${q ? '?' + q : ''}`);
  return res.json();
}

export async function fetchArticle(id) {
  const res = await fetch(`${BASE}/articles/${id}`);
  return res.json();
}

export async function createArticle(data, token) {
  const res = await fetch(`${BASE}/articles`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteArticle(id, token) {
  const res = await fetch(`${BASE}/articles/${id}`, {
    method: 'DELETE',
    headers: headers(token),
  });
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE}/categories`);
  return res.json();
}

export async function addComment(articleId, text, token) {
  const res = await fetch(`${BASE}/articles/${articleId}/comments`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ text }),
  });
  return res.json();
}

export async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}

export async function register(username, password) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}
