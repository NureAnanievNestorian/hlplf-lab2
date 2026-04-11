import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchArticle, addComment, deleteArticle } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Article() {
  const { id } = useParams();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchArticle(id)
        .then(setArticle)
        .finally(() => setLoading(false));
  }, [id]);

  async function handleComment(e) {
    e.preventDefault();
    setError('');
    const result = await addComment(id, commentText, auth.token);
    if (result.error) return setError(result.error);
    setArticle((a) => ({ ...a, comments: [...a.comments, result] }));
    setCommentText('');
  }

  async function handleDelete() {
    await deleteArticle(id, auth.token);
    navigate('/');
  }

  if (loading) {
    return (
        <div className="container py-5 text-center">
          <div className="spinner-border text-success" />
        </div>
    );
  }

  if (!article || article.error) {
    return (
        <div className="container py-4">
          <div className="alert alert-danger">Статтю не знайдено.</div>
        </div>
    );
  }

  const canDelete = auth && (auth.username === article.authorName || auth.role === 'admin');

  return (
      <div className="container py-4" style={{ maxWidth: 800 }}>
        <Link to="/" className="btn btn-outline-success btn-sm mb-3">← Назад</Link>

        <div className="card border-success shadow-sm mb-4">
          <div className="card-body">
            <h2 className="text-success mb-1">{article.title}</h2>
            <div className="mb-3">
              <small className="text-muted">
                @{article.authorName} · {new Date(article.createdAt).toLocaleDateString('uk-UA')}
              </small>
            </div>
            <p className="card-text" style={{ whiteSpace: 'pre-wrap' }}>{article.content}</p>

            {canDelete && (
                <div className="mt-2">
                  {!isDeleting ? (
                      <button className="btn btn-danger btn-sm" onClick={() => setIsDeleting(true)}>
                        Видалити
                      </button>
                  ) : (
                      <div className="d-flex align-items-center gap-2">
                        <span className="text-danger small fw-bold">Ви впевнені?</span>
                        <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                          Так, видалити
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setIsDeleting(false)}>
                          Скасувати
                        </button>
                      </div>
                  )}
                </div>
            )}
          </div>
        </div>

        <h5 className="text-success mb-3">Коментарі ({article.comments.length})</h5>

        {article.comments.map((c) => (
            <div key={c.id} className="card border-success mb-2">
              <div className="card-body py-2">
                <strong className="text-success">@{c.authorName}</strong>
                <span className="text-muted small ms-2">{new Date(c.createdAt).toLocaleDateString('uk-UA')}</span>
                <p className="mb-0 mt-1">{c.text}</p>
              </div>
            </div>
        ))}

        {auth ? (
            <form onSubmit={handleComment} className="mt-4">
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <textarea
                  className="form-control border-success mb-2"
                  rows={3}
                  placeholder="Ваш коментар..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
              />
              <button className="btn btn-success">Додати коментар</button>
            </form>
        ) : (
            <div className="alert alert-info mt-3">
              <Link to="/login" className="text-success fw-bold">Увійдіть</Link>, щоб залишити коментар.
            </div>
        )}
      </div>
  );
}