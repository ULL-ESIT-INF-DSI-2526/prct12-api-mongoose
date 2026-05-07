import express from 'express';
import { Location } from '../models/location.js';

/**
 * Router para manejar las rutas relacionadas con las ubicaciones.
 */
export const locationRouter = express.Router();

/**
 * Manejador para crear una nueva ubicación.
 */
locationRouter.post('/locations', async (req, res) => {
  try {
    const location = new Location(req.body);
    await location.save();
    res.status(201).send(location);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).send({ error: error.message });
    }
    res.status(500).send({ error: 'Error interno del servidor' });
  }
})