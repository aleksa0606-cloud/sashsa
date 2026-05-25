import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '../components/Notification';

const AdminPanel = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, new: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [notification, setNotification] = useState(null);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, statsRes] = await Promise.all([
        axios.get('/api/admin/bookings'),
        axios.get('/api/admin/stats')
      ]);
      setBookings(bookingsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/bookings/${id}`, { status });
      setNotification({ message: 'Статус обновлен', type: 'success' });
      fetchData();
    } catch (error) {
      setNotification({ message: 'Ошибка обновления', type: 'error' });
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'new': 'bg-yellow-100 text-yellow-800',
      'Мероприятие назначено': 'bg-blue-100 text-blue-800',
      'Мероприятие завершено': 'bg-green-100 text-green-800'
    };
    return `px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100'}`;
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-800">Панель администратора</h1>
        <p className="text-gray-600">Управление заявками на бронирование</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl mb-2">📋</div>
          <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
          <p className="text-gray-600">Всего заявок</p>
        </div>
        <div className="card text-center">
          <div className="text-3xl mb-2">🆕</div>
          <div className="text-2xl font-bold text-yellow-600">{stats.new}</div>
          <p className="text-gray-600">Новых заявок</p>
        </div>
        <div className="card text-center">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <p className="text-gray-600">Завершенных</p>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Все
            </button>
            <button
              onClick={() => setFilter('new')}
              className={`px-4 py-2 rounded-lg transition ${filter === 'new' ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Новые
            </button>
            <button
              onClick={() => setFilter('Мероприятие назначено')}
              className={`px-4 py-2 rounded-lg transition ${filter === 'Мероприятие назначено' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Назначены
            </button>
            <button
              onClick={() => setFilter('Мероприятие завершено')}
              className={`px-4 py-2 rounded-lg transition ${filter === 'Мероприятие завершено' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Завершены
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Клиент</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Помещение</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Дата</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Время</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Статус</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.map((booking) => (
                <tr key={booking.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">#{booking.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{booking.full_name}</div>
                    <div className="text-xs text-gray-500">{booking.email}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">{booking.room_name}</td>
                  <td className="px-4 py-3 text-sm">{new Date(booking.conference_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm">{booking.start_time} - {booking.end_time}</td>
                  <td className="px-4 py-3">
                    <span className={getStatusBadge(booking.status)}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {booking.status === 'new' && (
                      <button
                        onClick={() => updateStatus(booking.id, 'Мероприятие назначено')}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 mr-2"
                      >
                        Назначить
                      </button>
                    )}
                    {booking.status === 'Мероприятие назначено' && (
                      <button
                        onClick={() => updateStatus(booking.id, 'Мероприятие завершено')}
                        className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                      >
                        Завершить
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded border disabled:opacity-50"
            >
              ←
            </button>
            <span className="px-4 py-1">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded border disabled:opacity-50"
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;