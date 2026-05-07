import express from 'express';
import { createTrail, getTrails, getTrailById, updateTrailById, deleteTrailById } from '../functions/functions-prct12.js';

/**
 * Router para manejar las rutas relacionadas con las rutas de senderismo.
 * Define los endpoints para crear, obtener, actualizar y eliminar rutas.
 */
export const trailRouter = express.Router();

/**
 * Manejadores para las rutas de senderismo
 */
trailRouter.post('/trails', createTrail);

/**
 * Manejadores para obtener rutas, con filtrado opcional por dificultad y país.
 */
trailRouter.get('/trails', getTrails);

/**
 * Manejadores para obtener, actualizar y eliminar una ruta específica por su ID.
 */
trailRouter.get('/trails/:id', getTrailById);

/**
 * Manejador para actualizar una ruta específica por su ID. Permite modificar cualquier campo de la ruta excepto el de la fecha de creación (createdAt).
 */
trailRouter.patch('/trails/:id', updateTrailById);

/**
 * Manejador para eliminar una ruta específica por su ID.
 */
trailRouter.delete('/trails/:id', deleteTrailById);