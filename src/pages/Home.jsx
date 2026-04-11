import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles, fetchCategories } from '../api';

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (categoryId) params.categoryId = categoryId;
    fetchArticles(params)
      .then(setArticles)
      .finally(() => setLoading(false));
  }, [search, categoryId]);

  function getCategoryName(id) {
    return categories.find((c) => c.id === id)?.name || '—';
  }

  return (
    <div className="container py-4">
      <div className="row g-3 mb-4 align-items-center">
        <div className="col-md-6">
          <input
            type="search"
            className="form-control border-success"
            placeholder="Пошук статей..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select border-success"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Всі категорії</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <button
            className="btn btn-outline-success w-100"
            onClick={() => { setSearch(''); setCategoryId(''); }}
          >
            Скинути
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
        </div>
      ) : articles.length === 0 ? (
        <div className="alert alert-warning">Статей не знайдено.</div>
      ) : (
        <div className="row g-4">
          {articles.map((a) => (
            <div key={a.id} className="col-md-6 col-lg-4">
              <div className="card h-100 border-success shadow-sm">
                <div className="card-body d-flex flex-column">
                  <span className="badge bg-success mb-2 align-self-start">
                    {getCategoryName(a.categoryId)}
                  </span>
                  <h5 className="card-title text-success">{a.title}</h5>
                  <p className="card-text text-muted flex-grow-1">
                    {a.content.length > 120 ? a.content.slice(0, 120) + '…' : a.content}
                  </p>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <small className="text-muted">@{a.authorName}</small>
                    <Link to={`/articles/${a.id}`} className="btn btn-success btn-sm">
                      Читати
                    </Link>
                  </div>
                </div>
                <div className="card-footer text-muted small">
                  {new Date(a.createdAt).toLocaleDateString('uk-UA')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
