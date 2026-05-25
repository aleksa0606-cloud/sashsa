import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="container-app">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-zinc-950">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-white text-sm font-semibold">
              К
            </span>
            Конференции.РФ
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link to="/dashboard" className="text-sm text-zinc-600 hover:text-zinc-950">Кабинет</Link>
                <Link to="/booking" className="text-sm text-zinc-600 hover:text-zinc-950">Бронирование</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-sm text-zinc-600 hover:text-zinc-950">Админка</Link>
                )}
                <div className="hidden sm:block h-6 w-px bg-zinc-200" />
                <span className="hidden md:block text-sm text-zinc-700">{user.full_name}</span>
                <button onClick={handleLogout} className="btn-outline">
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-zinc-600 hover:text-zinc-950">Вход</Link>
                <Link to="/register" className="btn-primary">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;