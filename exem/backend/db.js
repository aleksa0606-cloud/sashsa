import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
});

export const query = (text, params) => pool.query(text, params);

export const initDB = async () => {
    try {
        // Таблица пользователей
        await query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                login VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                full_name VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                email VARCHAR(100) NOT NULL,
                role VARCHAR(20) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Users table ready');

        // Таблица помещений
        await query(`
            CREATE TABLE IF NOT EXISTS rooms (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                type VARCHAR(50) NOT NULL,
                capacity INTEGER NOT NULL,
                price_per_hour INTEGER NOT NULL,
                description TEXT,
                is_active BOOLEAN DEFAULT TRUE
            )
        `);
        console.log('✓ Rooms table ready');

        // Таблица бронирований
        await query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
                conference_date DATE NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                payment_method VARCHAR(50) NOT NULL,
                status VARCHAR(100) DEFAULT 'new',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Bookings table ready');

        // Таблица отзывов
        await query(`
            CREATE TABLE IF NOT EXISTS reviews (
                id SERIAL PRIMARY KEY,
                booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                rating INTEGER CHECK (rating >= 1 AND rating <= 5),
                comment TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Reviews table ready');

        // Увеличиваем размер поля status если оно уже существует
        await query(`
            DO $$
            BEGIN
                ALTER TABLE bookings ALTER COLUMN status TYPE VARCHAR(100);
            EXCEPTION
                WHEN OTHERS THEN NULL;
            END $$;
        `);
        console.log('✓ Status column size updated');

        // Добавляем помещения если их нет
        const roomsCheck = await query('SELECT COUNT(*) FROM rooms');
        if (parseInt(roomsCheck.rows[0].count) === 0) {
            await query(`
                INSERT INTO rooms (name, type, capacity, price_per_hour, description) VALUES
                ('Зал "Пленарный"', 'Аудитория', 200, 5000, 'Большой зал для пленарных заседаний'),
                ('Коворкинг "Атриум"', 'Коворкинг', 50, 2000, 'Пространство для свободного общения'),
                ('Кинозал "Медиа"', 'Кинозал', 80, 3500, 'Оборудован современной техникой'),
                ('Зал "Секционный А"', 'Аудитория', 60, 2500, 'Для секционных заседаний')
            `);
            console.log('✓ Rooms added');
        }

        // Создаем админа если нет
        const adminCheck = await query("SELECT * FROM users WHERE login = 'Admin26'");
        if (adminCheck.rows.length === 0) {
            const hashedPassword = bcrypt.hashSync('Demo20', 10);
            await query(
                "INSERT INTO users (login, password, full_name, phone, email, role) VALUES ($1, $2, $3, $4, $5, 'admin')",
                ['Admin26', hashedPassword, 'Администратор', '+7(999)999-99-99', 'admin@conference.ru']
            );
            console.log('✓ Admin user created (Admin26 / Demo20)');
        }

        console.log('✅ Database initialized successfully');
    } catch (error) {
        console.error('❌ Database init error:', error.message);
        throw error;
    }
};

export default pool;