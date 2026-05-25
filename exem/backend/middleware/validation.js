export const validateBooking = (req, res, next) => {
    const { room_id, conference_date, start_time, end_time, payment_method } = req.body;

    if (!room_id || !conference_date || !start_time || !end_time || !payment_method) {
        return res.status(400).json({ message: 'Все поля обязательны' });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(conference_date)) {
        return res.status(400).json({ message: 'Неверный формат даты. Используйте ГГГГ-ММ-ДД' });
    }

    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(start_time) || !timeRegex.test(end_time)) {
        return res.status(400).json({ message: 'Неверный формат времени. Используйте ЧЧ:ММ' });
    }

    const selectedDate = new Date(conference_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        return res.status(400).json({ message: 'Дата не может быть в прошлом' });
    }

    if (start_time >= end_time) {
        return res.status(400).json({ message: 'Время начала должно быть меньше времени окончания' });
    }

    const validPaymentMethods = ['card', 'cash', 'transfer'];
    if (!validPaymentMethods.includes(payment_method)) {
        return res.status(400).json({ message: 'Неверный способ оплаты' });
    }

    next();
};

export const validateReview = (req, res, next) => {
    const { booking_id, rating, comment } = req.body;

    if (!booking_id || !rating || !comment) {
        return res.status(400).json({ message: 'Все поля обязательны' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Оценка должна быть от 1 до 5' });
    }

    if (comment.length < 10) {
        return res.status(400).json({ message: 'Комментарий должен содержать минимум 10 символов' });
    }

    if (comment.length > 1000) {
        return res.status(400).json({ message: 'Комментарий не должен превышать 1000 символов' });
    }

    next();
};

export const validateRegister = (req, res, next) => {
    const { login, password, full_name, phone, email } = req.body;

    const loginRegex = /^[a-zA-Z0-9]{6,}$/;
    if (!loginRegex.test(login)) {
        return res.status(400).json({ message: 'Логин должен содержать латинские буквы и цифры, минимум 6 символов' });
    }

    if (password.length < 8) {
        return res.status(400).json({ message: 'Пароль должен быть не менее 8 символов' });
    }

    const phoneRegex = /^\+?[0-9\s\-\(\)]{10,20}$/;
    if (!phoneRegex.test(phone)) {
        return res.status(400).json({ message: 'Неверный формат номера телефона' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Неверный формат email' });
    }

    if (!full_name || full_name.length < 2) {
        return res.status(400).json({ message: 'ФИО должно содержать минимум 2 символа' });
    }

    next();
};