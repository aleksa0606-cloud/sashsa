import { query } from '../db.js';

export const getRooms = async (req, res) => {
    try {
        const result = await query('SELECT * FROM rooms WHERE is_active = true');
        res.json(result.rows);
    } catch (error) {
        console.error('getRooms error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const createBooking = async (req, res) => {
    try {
        const { room_id, conference_date, start_time, end_time, payment_method } = req.body;
        const user_id = req.user.id;

        console.log('Creating booking:', { user_id, room_id, conference_date, start_time, end_time, payment_method });

        if (!room_id || !conference_date || !start_time || !end_time || !payment_method) {
            return res.status(400).json({ message: 'Все поля обязательны' });
        }

        // Проверка на конфликт времени (исправленный запрос)
        const checkQuery = `
            SELECT * FROM bookings 
            WHERE room_id = $1 
            AND conference_date = $2 
            AND NOT (end_time <= $3 OR start_time >= $4)
        `;
        const conflict = await query(checkQuery, [room_id, conference_date, start_time, end_time]);

        if (conflict.rows.length > 0) {
            return res.status(409).json({ message: 'Это время уже занято' });
        }

        const result = await query(
            `INSERT INTO bookings (user_id, room_id, conference_date, start_time, end_time, payment_method, status) 
             VALUES ($1, $2, $3, $4, $5, $6, 'new') RETURNING *`,
            [user_id, room_id, conference_date, start_time, end_time, payment_method]
        );

        console.log('Booking created:', result.rows[0]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('createBooking error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const getUserBookings = async (req, res) => {
    try {
        const result = await query(`
            SELECT b.*, r.name as room_name, r.type as room_type 
            FROM bookings b
            JOIN rooms r ON b.room_id = r.id
            WHERE b.user_id = $1
            ORDER BY b.conference_date DESC, b.start_time DESC
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        console.error('getUserBookings error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const createReview = async (req, res) => {
    try {
        const { booking_id, rating, comment } = req.body;
        const user_id = req.user.id;

        const bookingCheck = await query(
            'SELECT status FROM bookings WHERE id = $1 AND user_id = $2',
            [booking_id, user_id]
        );

        if (bookingCheck.rows.length === 0) {
            return res.status(404).json({ message: 'Заявка не найдена' });
        }

        if (bookingCheck.rows[0].status !== 'Мероприятие завершено') {
            return res.status(403).json({ message: 'Отзыв можно оставить только после завершения мероприятия' });
        }

        const result = await query(
            'INSERT INTO reviews (booking_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
            [booking_id, user_id, rating, comment]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('createReview error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const getUserReviews = async (req, res) => {
    try {
        const result = await query(`
            SELECT r.*, b.room_id, rm.name as room_name
            FROM reviews r
            JOIN bookings b ON r.booking_id = b.id
            JOIN rooms rm ON b.room_id = rm.id
            WHERE r.user_id = $1
            ORDER BY r.created_at DESC
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        console.error('getUserReviews error:', error);
        res.status(500).json({ message: error.message });
    }
};