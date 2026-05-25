import React from 'react';
import { Link } from 'react-router-dom';
import Slider from '../components/Slider';

const HomePage = () => {
  return (
    <div className="page-shell">
      <section className="border-b border-zinc-200 bg-white">
        <div className="container-app py-16 md:py-24">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
              Бронирование помещений
            </p>
            <h1 className="title-main mb-6">
              Конференц-залы, аудитории и пространства для мероприятий
            </h1>
            <p className="max-w-2xl text-base md:text-lg text-zinc-600 mb-8">
              Подбирайте помещение под формат встречи, бронируйте онлайн и управляйте заявками в одном месте.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/booking" className="btn-primary">
                Забронировать
              </Link>
              <Link to="/register" className="btn-secondary">
                Создать аккаунт
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container-app py-10 md:py-14">
        <div className="mb-10">
          <Slider />
        </div>

        <div className="mb-8">
          <h2 className="title-section">Наши помещения</h2>
          <p className="mt-2 muted-text">Выберите зал под формат вашего мероприятия.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="card hover:shadow-md transition">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-2xl">
              🏛️
            </div>
            <h3 className="text-lg font-semibold text-zinc-950">Аудитории</h3>
            <p className="mt-2 text-sm text-zinc-600">До 200 мест, проектор, звук и удобная рассадка.</p>
            <p className="mt-4 text-sm font-medium text-zinc-950">от 5 000 ₽/час</p>
          </div>

          <div className="card hover:shadow-md transition">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-2xl">
              💻
            </div>
            <h3 className="text-lg font-semibold text-zinc-950">Коворкинги</h3>
            <p className="mt-2 text-sm text-zinc-600">Wi-Fi, розетки, зоны для командной работы и общения.</p>
            <p className="mt-4 text-sm font-medium text-zinc-950">от 2 000 ₽/час</p>
          </div>

          <div className="card hover:shadow-md transition">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-2xl">
              🎬
            </div>
            <h3 className="text-lg font-semibold text-zinc-950">Кинозалы</h3>
            <p className="mt-2 text-sm text-zinc-600">Большой экран, акустика и мультимедиа для презентаций.</p>
            <p className="mt-4 text-sm font-medium text-zinc-950">от 3 500 ₽/час</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;