import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BookingPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    room_id: '',
    conference_date: '',
    start_time: '',
    end_time: '',
    payment_method: 'card'
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await axios.get('/api/rooms');
      setRooms(res.data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Не удалось загрузить список помещений');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.room_id) {
      setError('Выберите помещение');
      return;
    }
    if (!formData.conference_date) {
      setError('Выберите дату');
      return;
    }
    if (!formData.start_time) {
      setError('Выберите время начала');
      return;
    }
    if (!formData.end_time) {
      setError('Выберите время окончания');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      console.log('Отправка данных:', formData);
      const response = await axios.post('/api/bookings', formData);
      console.log('Ответ сервера:', response.data);
      setSuccess('Заявка успешно создана!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error('Ошибка:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Ошибка при создании заявки');
    } finally {
      setSubmitting(false);
    }
  };

  const getRoomTypeIcon = (type) => {
    switch(type) {
      case 'Аудитория': return '🏛️';
      case 'Коворкинг': return '💻';
      case 'Кинозал': return '🎬';
      default: return '📌';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-2 rounded-lg mb-4">
          {success}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Бронирование помещения</h1>
        <p className="text-gray-500">Заполните форму для создания заявки</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <h2 className="text-lg font-semibold mb-3">Доступные помещения</h2>
          <div className="space-y-2">
            {rooms.map((room) => (
              <div
                key={room.id}
                className={`p-3 rounded-lg border cursor-pointer transition ${
                  formData.room_id === room.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setFormData({ ...formData, room_id: room.id })}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{getRoomTypeIcon(room.type)}</span>
                      <span className="font-medium">{room.name}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{room.type} • до {room.capacity} мест</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-blue-600">{room.price_per_hour} ₽</p>
                    <p className="text-xs text-gray-400">в час</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-5">
          <h2 className="text-lg font-semibold mb-3">Форма бронирования</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-gray-700 text-sm mb-1">Дата *</label>
              <input
                type="date"
                name="conference_date"
                value={formData.conference_date}
                onChange={handleChange}
                className="input-field"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 text-sm mb-1">Время начала *</label>
                <input
                  type="time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">Время окончания *</label>
                <input
                  type="time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 text-sm mb-1">Способ оплаты *</label>
              <select
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="card">Банковская карта</option>
                <option value="cash">Наличные</option>
                <option value="transfer">Безналичный перевод</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={submitting || !formData.room_id} 
              className="btn-primary w-full mt-3"
            >
              {submitting ? 'Отправка...' : 'Отправить заявку'}
            </button>
          </form>

          {!formData.room_id && (
            <p className="text-yellow-600 text-xs mt-3 text-center">
              ⚠️ Выберите помещение
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;