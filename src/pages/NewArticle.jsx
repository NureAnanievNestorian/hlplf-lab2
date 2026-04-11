import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createArticle, fetchCategories } from '../api';
import { useAuth } from '../context/AuthContext';

export default function NewArticle() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', categoryId: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories(cats);
      if (cats.length) setForm((f) => ({ ...f, categoryId: cats[0].id }));
    });
  }, []);

  if (!auth) return <div className="container py-4"><div className="alert alert-warning">Потрібна авторизація.</div></div>;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const result = await createArticle(form, auth.token);
    if (result.error) return setError(result.error);
    navigate(`/articles/${result.id}`);
  }

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      <h3 className="text-success mb-4">Нова стаття</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit} className="card border-success p-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label fw-bold">Заголовок</label>
          <input
            className="form-control border-success"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">Категорія</label>
          <select
            className="form-select border-success"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="form-label fw-bold">Текст статті</label>
          <textarea
            className="form-control border-success"
            rows={8}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
          />
        </div>
        <button className="btn btn-success">Опублікувати</button>
      </form>
    </div>
  );
}
