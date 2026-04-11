import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login: doLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const result = await login(form.username, form.password);
    if (result.error) return setError(result.error);
    doLogin(result);
    navigate('/');
  }

  return (
    <div className="container py-5 d-flex justify-content-center">
      <div className="card border-success shadow p-4" style={{ width: 400 }}>
        <h4 className="text-success text-center mb-4">Вхід</h4>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Логін</label>
            <input
              className="form-control border-success"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label">Пароль</label>
            <input
              type="password"
              className="form-control border-success"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button className="btn btn-success w-100">Увійти</button>
        </form>
        <p className="text-center mt-3 mb-0 text-muted small">
          Немає акаунту? <Link to="/register" className="text-success">Реєстрація</Link>
        </p>
      </div>
    </div>
  );
}
