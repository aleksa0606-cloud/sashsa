import React, { useState, useEffect } from 'react';

const Slider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides = [
    { id: 1, title: 'Аудитории до 200 мест', desc: 'Просторные залы с проекторами и звуком', accent: 'bg-zinc-900' },
    { id: 2, title: 'Коворкинги', desc: 'Зоны для свободного общения и работы', accent: 'bg-zinc-700' },
    { id: 3, title: 'Кинозалы', desc: 'Профессиональное мультимедийное оборудование', accent: 'bg-zinc-800' },
    { id: 4, title: 'События по всей России', desc: 'Удобное бронирование и управление заявками', accent: 'bg-zinc-900' }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="relative h-72 md:h-80">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-500 ${
              idx === currentIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex h-full items-center justify-between gap-6 p-8 md:p-10">
              <div>
                <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl text-white ${slide.accent}`}>
                  {slide.id === 1 && '🏛️'}
                  {slide.id === 2 && '💻'}
                  {slide.id === 3 && '🎬'}
                  {slide.id === 4 && '🌟'}
                </div>
                <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-950">
                  {slide.title}
                </h3>
                <p className="mt-3 max-w-xl text-zinc-600">
                  {slide.desc}
                </p>
              </div>

              <div className={`hidden md:flex h-36 w-36 items-center justify-center rounded-full ${slide.accent} text-white text-5xl shadow-lg`}>
                {slide.id === 1 && '🏛️'}
                {slide.id === 2 && '💻'}
                {slide.id === 3 && '🎬'}
                {slide.id === 4 && '🌟'}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-zinc-200 bg-white/90 w-10 h-10 text-zinc-700 hover:bg-white shadow-sm"
      >
        ‹
      </button>
      <button
        onClick={() => setCurrentIndex((prev) => (prev + 1) % slides.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-zinc-200 bg-white/90 w-10 h-10 text-zinc-700 hover:bg-white shadow-sm"
      >
        ›
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              idx === currentIndex ? 'w-6 bg-zinc-900' : 'w-2 bg-zinc-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Slider;