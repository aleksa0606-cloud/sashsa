import { query } from '../db.js';

export const updateProfile = async (req, res) => {
    try {
        const { full_name, phone, email } = req.body;
        const result = await query(
            'UPDATE users SET full_name = $1, phone = $2, email = $3 WHERE id = $4 RETURNING id, login, full_name, phone, email, role',
            [full_name, phone, email, req.user.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};