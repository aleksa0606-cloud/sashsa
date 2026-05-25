import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

export const register = async (req, res) => {
    try {
        const { login, password, full_name, phone, email } = req.body;

        if (!login || !password || !full_name || !phone || !email) {
            return res.status(400).json({ message: 'Все поля обязательны' });
        }

        const loginRegex = /^[a-zA-Z0-9]{6,}$/;
        if (!loginRegex.test(login)) {
            return res.status(400).json({ message: 'Логин должен содержать латинские буквы и цифры, минимум 6 символов' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'Пароль должен быть не менее 8 символов' });
        }

        const existingUser = await query('SELECT id FROM users WHERE login = $1', [login]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'Пользователь с таким логином уже существует' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const result = await query(
            'INSERT INTO users (login, password, full_name, phone, email, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, login, full_name, email, role',
            [login, hashedPassword, full_name, phone, email, 'user']
        );

        const token = generateToken(result.rows[0].id);
        res.status(201).json({ user: result.rows[0], token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { login, password } = req.body;

        // Проверка на Admin26 / Demo20
        if (login === 'Admin26' && password === 'Demo20') {
            // Проверяем существует ли админ в базе
            const adminCheck = await query("SELECT * FROM users WHERE login = 'Admin26'");
            
            if (adminCheck.rows.length === 0) {
                // Создаем админа если нет
                const hashedPassword = bcrypt.hashSync('Demo20', 10);
                const newAdmin = await query(
                    "INSERT INTO users (login, password, full_name, phone, email, role) VALUES ($1, $2, $3, $4, $5, 'admin') RETURNING id, login, full_name, email, role",
                    ['Admin26', hashedPassword, 'Администратор', '+7(999)999-99-99', 'admin@conference.ru']
                );
                const token = generateToken(newAdmin.rows[0].id);
                return res.json({ user: newAdmin.rows[0], token });
            } else {
                // Админ существует
                const user = adminCheck.rows[0];
                const token = generateToken(user.id);
                const { password: _, ...userWithoutPassword } = user;
                return res.json({ user: userWithoutPassword, token });
            }
        }

        // Обычная проверка для остальных пользователей
        const result = await query('SELECT * FROM users WHERE login = $1', [login]);
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Неверный логин или пароль' });
        }

        const user = result.rows[0];
        const isValidPassword = bcrypt.compareSync(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ message: 'Неверный логин или пароль' });
        }

        const token = generateToken(user.id);
        const { password: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword, token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMe = async (req, res) => {
    try {
        const result = await query('SELECT id, login, full_name, phone, email, role FROM users WHERE id = $1', [req.user.id]);
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};