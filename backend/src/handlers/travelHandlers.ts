import type { Request, Response } from 'express';
import {
  listAllTravels,
  listTravelsByUser,
  getTravelById,
  createTravel,
  updateTravel,
  deleteTravel,
} from '../db/travelRepository.js';
import type { CreateTravelBody, UpdateTravelBody } from '../types/index.js';

function validateRatings(body: CreateTravelBody | UpdateTravelBody): string | null {
  const ratings = ['mobility_rating', 'safety_rating', 'population_rating', 'vegetation_rating'] as const;
  for (const key of ratings) {
    const value = body[key];
    if (value !== undefined && (value < 1 || value > 5 || !Number.isInteger(value))) {
      return `Поле ${key} должно быть целым числом от 1 до 5`;
    }
  }
  return null;
}

function validateCreateBody(body: CreateTravelBody): string | null {
  if (!body.title?.trim()) return 'Укажите название путешествия';
  if (!body.location_name?.trim()) return 'Укажите местоположение';
  if (body.latitude === undefined || body.longitude === undefined) return 'Укажите координаты';
  if (body.mobility_rating === undefined) return 'Укажите оценку удобства передвижения';
  if (body.safety_rating === undefined) return 'Укажите оценку безопасности';
  if (body.population_rating === undefined) return 'Укажите оценку населённости';
  if (body.vegetation_rating === undefined) return 'Укажите оценку растительности';
  return validateRatings(body);
}

export function handleListTravels(_req: Request, res: Response): void {
  const travels = listAllTravels();
  res.json(travels);
}

export function handleListMyTravels(req: Request, res: Response): void {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }
  const travels = listTravelsByUser(userId);
  res.json(travels);
}

export function handleGetTravel(req: Request, res: Response): void {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Некорректный ID' });
    return;
  }

  const travel = getTravelById(id);
  if (!travel) {
    res.status(404).json({ error: 'Путешествие не найдено' });
    return;
  }

  res.json(travel);
}

export function handleCreateTravel(req: Request, res: Response): void {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }

  const body = req.body as CreateTravelBody;
  const validationError = validateCreateBody(body);
  if (validationError) {
    res.status(400).json({ error: validationError });
    return;
  }

  const travel = createTravel(userId, body);
  res.status(201).json(travel);
}

export function handleUpdateTravel(req: Request, res: Response): void {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }

  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Некорректный ID' });
    return;
  }

  const body = req.body as UpdateTravelBody;
  const ratingError = validateRatings(body);
  if (ratingError) {
    res.status(400).json({ error: ratingError });
    return;
  }

  const travel = updateTravel(id, userId, body);
  if (!travel) {
    res.status(404).json({ error: 'Путешествие не найдено или нет доступа' });
    return;
  }

  res.json(travel);
}

export function handleDeleteTravel(req: Request, res: Response): void {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }

  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: 'Некорректный ID' });
    return;
  }

  const deleted = deleteTravel(id, userId);
  if (!deleted) {
    res.status(404).json({ error: 'Путешествие не найдено или нет доступа' });
    return;
  }

  res.status(204).send();
}
