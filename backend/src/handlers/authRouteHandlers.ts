import type { Request, Response } from 'express';
import { registerUser, loginUser, getUserById } from './authHandlers.js';
import type { RegisterBody, LoginBody } from '../types/index.js';

export function handleRegister(req: Request, res: Response): void {
  const body = req.body as RegisterBody;

  if (!body.username || !body.email || !body.password) {
    res.status(400).json({ error: 'Заполните все обязательные поля' });
    return;
  }

  if (body.password.length < 6) {
    res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' });
    return;
  }

  try {
    const result = registerUser(body);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof Error && err.message === 'USER_EXISTS') {
      res.status(409).json({ error: 'Пользователь с таким email или именем уже существует' });
      return;
    }
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
}

export function handleLogin(req: Request, res: Response): void {
  const body = req.body as LoginBody;

  if (!body.email || !body.password) {
    res.status(400).json({ error: 'Укажите email и пароль' });
    return;
  }

  try {
    const result = loginUser(body);
    res.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_CREDENTIALS') {
      res.status(401).json({ error: 'Неверный email или пароль' });
      return;
    }
    res.status(500).json({ error: 'Ошибка входа' });
  }
}

export function handleMe(req: Request, res: Response): void {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }

  const user = getUserById(userId);
  if (!user) {
    res.status(404).json({ error: 'Пользователь не найден' });
    return;
  }

  res.json(user);
}
