import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    const loginRegex = /^[a-zA-Z0-9]{6,}$/;

    if (!loginRegex.test(formData.login)) {
      newErrors.login = 'Логин: латинские буквы + цифры, мин 6 символов';
    }
    if (formData.password.length < 8) {
      newErrors.password = 'Пароль: минимум 8 символов';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }
    if (!formData.full_name.trim()) newErrors.full_name = 'Введите ФИО';
    if (!formData.phone.trim()) newErrors.phone = 'Введите телефон';
    if (!formData.email.trim()) newErrors.email = 'Введите email';
    if (formData.email && !formData.email.includes('@')) newErrors.email = 'Неверный email';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Ошибка регистрации' });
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
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950">Регистрация</h1>
          <p className="mt-2 text-sm text-zinc-500">Создайте аккаунт для бронирования помещений</p>
        </div>

        <div className="section-card p-6 md:p-8">
          {errors.general && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Логин *</label>
              <input
                type="text"
                name="login"
                value={formData.login}
                onChange={handleChange}
                className={`input-field ${errors.login ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="Логин латиницей"
              />
              {errors.login && <p className="mt-1.5 text-xs text-red-600">{errors.login}</p>}
            </div>

            <div>
              <label className="label-field">Пароль *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`input-field ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="Минимум 8 символов"
              />
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label className="label-field">Подтвердите пароль *</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`input-field ${errors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="Повторите пароль"
              />
              {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="label-field">ФИО *</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className={`input-field ${errors.full_name ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="Иванов Иван Иванович"
              />
              {errors.full_name && <p className="mt-1.5 text-xs text-red-600">{errors.full_name}</p>}
            </div>

            <div>
              <label className="label-field">Телефон *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`input-field ${errors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="+7 (999) 123-45-67"
              />
              {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label className="label-field">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                placeholder="name@example.com"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="mt-6 border-t border-zinc-200 pt-4 text-center">
            <p className="text-sm text-zinc-500">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="font-medium text-zinc-900 hover:underline">
                Войти
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;