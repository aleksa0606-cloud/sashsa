import { query } from '../db.js';

export const getAllBookings = async (req, res) => {
    try {
        const result = await query(`
            SELECT b.*, u.full_name, u.email, u.phone, r.name as room_name, r.type as room_type
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN rooms r ON b.room_id = r.id
            ORDER BY b.created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('getAllBookings error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        let { status } = req.body;

        console.log('=== UPDATE BOOKING STATUS ===');
        console.log('ID:', id);
        console.log('New status:', status);

        const result = await query(
            'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Заявка не найдена' });
        }

        console.log('Updated booking:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error('updateBookingStatus error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const getStats = async (req, res) => {
    try {
        const totalBookings = await query('SELECT COUNT(*) FROM bookings');
        const newBookings = await query("SELECT COUNT(*) FROM bookings WHERE status = 'new'");
        const completedEvents = await query("SELECT COUNT(*) FROM bookings WHERE status = 'Мероприятие завершено'");

        res.json({
            total: parseInt(totalBookings.rows[0].count),
            new: parseInt(newBookings.rows[0].count),
            completed: parseInt(completedEvents.rows[0].count)
        });
    } catch (error) {
        console.error('getStats error:', error);
        res.status(500).json({ message: error.message });
    }
};