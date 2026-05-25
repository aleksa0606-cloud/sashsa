import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';
import Slider from '../components/Slider';

const DashboardPage = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ booking_id: '', rating: 5, comment: '' });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, reviewsRes] = await Promise.all([
        axios.get('/api/bookings'),
        axios.get('/api/reviews')
      ]);
      setBookings(bookingsRes.data);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/reviews', reviewForm);
      setNotification({ message: 'Отзыв успешно добавлен!', type: 'success' });
      fetchData();
      setReviewForm({ booking_id: '', rating: 5, comment: '' });
    } catch (error) {
      setNotification({ message: error.response?.data?.message || 'Ошибка', type: 'error' });
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return 'bg-yellow-100 text-yellow-800';
      case 'Мероприятие назначено': return 'bg-blue-100 text-blue-800';
      case 'Мероприятие завершено': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const completedBookings = bookings.filter(b => b.status === 'Мероприятие завершено');
  const reviewedBookingIds = reviews.map(r => r.booking_id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Личный кабинет</h1>
        <p className="text-gray-600">Добро пожаловать, {user?.full_name}!</p>
      </div>

      <div className="mb-12">
        <Slider />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">История заявок</h2>
          {bookings.length === 0 ? (
            <p className="text-gray-500">У вас пока нет заявок</p>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="border-b pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{booking.room_name}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(booking.conference_date).toLocaleDateString()} с {booking.start_time} до {booking.end_time}
                      </p>
                      <p className="text-sm">Способ оплаты: {booking.payment_method}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Мои отзывы</h2>
          {reviews.length === 0 ? (
            <p className="text-gray-500">У вас пока нет отзывов</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b pb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex text-yellow-500">
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </div>
                    <span className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                  <p className="text-sm text-gray-500 mt-1">Помещение: {review.room_name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {completedBookings.length > 0 && (
        <div className="card mt-8">
          <h2 className="text-xl font-semibold mb-4">Оставить отзыв</h2>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Выберите заявку</label>
              <select
                value={reviewForm.booking_id}
                onChange={(e) => setReviewForm({ ...reviewForm, booking_id: parseInt(e.target.value) })}
                className="input-field"
                required
              >
                <option value="">Выберите заявку</option>
                {completedBookings
                  .filter(b => !reviewedBookingIds.includes(b.id))
                  .map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      {booking.room_name} - {new Date(booking.conference_date).toLocaleDateString()}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Оценка</label>
              <div className="flex gap-2 text-2xl">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className={star <= reviewForm.rating ? 'text-yellow-500' : 'text-gray-300'}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Комментарий</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="input-field"
                rows="3"
                required
              />
            </div>

            <button type="submit" className="btn-primary">
              Отправить отзыв
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;