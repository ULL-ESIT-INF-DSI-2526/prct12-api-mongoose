import { Trail } from "../models/trail.js";
import { Location } from "../models/location.js";
import { Request, Response } from 'express';
import mongoose from "mongoose";

/**
 * Crea una nueva ruta.
 * @param req - El cuerpo de la solicitud debe contener los campos necesarios para crear una ruta (name, difficulty, distanceKm, durationMinutes, location).
 * @param res - Devuelve la ruta creada con un código de estado 201, o un error si el nombre ya existe o si ocurre un error interno del servidor.
 * @returns El código 201 y la ruta creada, o un error con código 400 o 500.
 */
export async function createTrail(req: Request, res: Response) {
  try {
    const trail = new Trail(req.body);
    await trail.save();
    res.status(201).send(trail);
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).send({ error: 'Ya existe una ruta con ese nombre' });
    }
    res.status(500).send({ error: 'Error interno del servidor' });
  }
}

/**
 * Obtiene todas las rutas almacenadas, con filtrado opcional por dificultad y país.
 * @param req - La solicitud puede contener parámetros de consulta para filtrar por difficulty y country.
 * @param res - Devuelve la lista de rutas que cumplen con los criterios de filtrado, o un error si ocurre un problema interno.
 * @returns El código 200 y la lista de rutas, o un error con código 500.
 */
export async function getTrails(req: Request, res: Response) {
  try {
    const query: any = {};

    if (req.query.difficulty) {
      query.difficulty = req.query.difficulty;
    }

    if (req.query.country) {
      const country = req.query.country as string;
      const locations = await Location.find({ country: country }, '_id');
      const locationIds = locations.map(loc => loc._id);
      query.location = { $in: locationIds };
    }

    const trails = await Trail.find(query).populate('location');
    res.send(trails);
  } catch (error) {
    res.status(500).send({ error: 'Error interno del servidor' });
  }
}

/**
 * Obtiene una ruta específica por su ID.
 * @param req - La solicitud debe contener el ID de la ruta a obtener.
 * @param res - Devuelve la ruta encontrada con un código de estado 200, o un error si no se encuentra o si el formato del ID es incorrecto.
 * @returns El código 200 y la ruta encontrada, o un error con código 404 o 400.
 */
export async function getTrailById(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).send('Formato de ID incorrecto');
  }
  const trail = await Trail.findById(req.params.id).populate('location')
  if (!trail) {
    return res.status(404).send({ error: 'Ruta no encontrada' });
  }
  res.status(200).send(trail);
}

/**
 * Actualiza una ruta específica por su ID.
 * @param req - La solicitud debe contener el ID de la ruta a actualizar y los campos a modificar.
 * @param res - Devuelve la ruta actualizada con un código de estado 200, o un error si no se encuentra o si el formato del ID es incorrecto.
 * @returns El código 200 y la ruta actualizada, o un error con código 404 o 400.
 */
export async function updateTrailById(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).send('Formato de ID incorrecto');
  }

  if (Object.keys(req.body).includes('createdAt')) {
    return res.status(400).send('No está permitido modificar la fecha de creación (createdAt)');
  }

  const trail = await Trail.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

  if (!trail) {
    return res.status(404).send({ error: 'Ruta no encontrada' });
  }

  res.status(200).send(trail);
}

/**
 * Elimina una ruta específica por su ID.
 * @param req - La solicitud debe contener el ID de la ruta a eliminar.
 * @param res - Devuelve la ruta eliminada con un código de estado 200, o un error si no se encuentra o si el formato del ID es incorrecto.
 * @returns El código 200 y la ruta eliminada, o un error con código 404 o 400.
 */
export async function deleteTrailById(req: Request, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).send('Formato de ID incorrecto');
  }

  const trail = await Trail.findByIdAndDelete(req.params.id);

  if (!trail) {
    return res.status(404).send({ error: 'Ruta no encontrada' });
  }

  res.status(200).send(trail); 
}