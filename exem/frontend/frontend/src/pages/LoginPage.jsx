import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginUser(login, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Неверный логин или пароль');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900">
            ← На главную
          </Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950">Вход</h1>
          <p className="mt-2 text-sm text-zinc-500">Введите логин и пароль для доступа к кабинету</p>
        </div>

        <div className="section-card p-6 md:p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Логин</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="input-field"
                placeholder="Введите логин"
                required
              />
            </div>

            <div>
              <label className="label-field">Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="Введите пароль"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 border-t border-zinc-200 pt-4 text-center">
            <p className="text-sm text-zinc-500">
              Нет аккаунта?{' '}
              <Link to="/register" className="font-medium text-zinc-900 hover:underline">
                Зарегистрироваться
              </Link>
            </p>
            <p className="mt-3 text-xs text-zinc-400">Демо: Admin26 / Demo20</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;