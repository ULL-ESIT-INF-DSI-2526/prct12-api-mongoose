import request from 'supertest';
import mongoose from 'mongoose';
import { describe, it, expect, beforeEach, afterAll, beforeAll, vi } from 'vitest';
import { app } from '../src/app.js';
import { Trail } from '../src/models/trail.js';
import { Location } from '../src/models/location.js';

let testLocationId: string;
let testTrailId: string;

beforeEach(async () => {
  await Trail.deleteMany();
  await Location.deleteMany();

  const location = await new Location({
    country: 'España',
    region: 'Canarias',
    coordinates: { lat: 28.272, lon: -16.642 }
  }).save();
  testLocationId = location._id.toString();

  const trail = await new Trail({
    name: 'Prueba Trail',
    difficulty: 'Expert',
    distanceKm: 9.3,
    durationMinutes: 300,
    location: testLocationId
  }).save();
  testTrailId = trail._id.toString();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('API REST de Rutas de Senderismo', () => {

  // MANEJADOR: POST /trails
  describe('POST /trails', () => {
    it('Debe crear una nueva ruta y devolver 201', async () => {
      const response = await request(app).post('/trails').send({
        name: 'Otra Prueba',
        difficulty: 'Easy',
        distanceKm: 3.0,
        durationMinutes: 90,
        location: testLocationId
      }).expect(201);

      expect(response.body.name).toBe('Otra Prueba');
      expect(response.body._id).toBeDefined();
    });

    it('Debe devolver 400 si ya existe una ruta con el mismo nombre', async () => {
      await request(app).post('/trails').send({
        name: 'Prueba Trail',
        distanceKm: 10,
        durationMinutes: 120,
        location: testLocationId
      }).expect(400);
    });

    it('Debe devolver 500 si ocurre un error interno al guardar', async () => {
      const mockSave = vi.spyOn(Trail.prototype, 'save').mockRejectedValueOnce(new Error('Fallo interno'));
      
      await request(app).post('/trails').send({
        name: 'Ruta de Prueba Error',
        distanceKm: 10,
        durationMinutes: 60,
        location: testLocationId
      }).expect(500);
      
      mockSave.mockRestore();
    });
  });

  
  // MANEJADOR: GET /trails
  describe('GET /trails', () => {
    it('Debe obtener todas las rutas almacenadas', async () => {
      const response = await request(app).get('/trails').expect(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Prueba Trail');
    });

    it('Debe permitir filtrar opcionalmente por difficulty', async () => {
      await new Trail({
        name: 'Ruta Extra',
        difficulty: 'Easy',
        distanceKm: 5,
        durationMinutes: 60,
        location: testLocationId
      }).save();

      const response = await request(app).get('/trails?difficulty=Easy').expect(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Ruta Extra');
    });

    it('Debe permitir filtrar opcionalmente por country', async () => {
      const response = await request(app).get(`/trails?country=España`).expect(200);
      expect(response.body.length).toBe(1);
      expect(response.body[0].name).toBe('Prueba Trail');
    });

    it('Debe devolver 500 si ocurre un error interno en la base de datos', async () => {
      const mockFind = vi.spyOn(Trail, 'find').mockImplementationOnce(() => {
        throw new Error('Fallo simulado en la base de datos');
      });

      const response = await request(app).get('/trails').expect(500);

      expect(response.body).toEqual({ error: 'Error interno del servidor' });

      mockFind.mockRestore();
    });
  });

  // MANEJADOR: GET /trails/:id
  describe('GET /trails/:id', () => {
    it('Debe obtener una ruta concreta según su ID', async () => {
      const response = await request(app).get(`/trails/${testTrailId}`).expect(200);
      expect(response.body.name).toBe('Prueba Trail');
      expect(response.body.location.country).toBe('España');
    });

    it('Debe devolver 404 si el ID es válido pero no existe en BD', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await request(app).get(`/trails/${fakeId}`).expect(404);
    });

    it('Debe devolver 400 si el formato del ID es incorrecto', async () => {
      await request(app).get('/trails/id-invalido').expect(400);
    });

    it('Debe devolver 500 si ocurre un error interno al buscar por ID', async () => {
      const mockFindById = vi.spyOn(Trail, 'findById').mockRejectedValueOnce(new Error('Fallo interno'));
      
      await request(app).get(`/trails/${testTrailId}`).expect(500);
      
      mockFindById.mockRestore();
    });
  });

  
  // MANEJADOR: PATCH /trails/:id
  describe('PATCH /trails/:id', () => {
    it('Debe actualizar los datos de una ruta según su ID', async () => {
      const response = await request(app).patch(`/trails/${testTrailId}`).send({
        distanceKm: 10.5
      }).expect(200);

      expect(response.body.distanceKm).toBe(10.5);
      expect(response.body.name).toBe('Prueba Trail');
    });

    it('Debe devolver 400 al intentar modificar createdAt', async () => {
      await request(app).patch(`/trails/${testTrailId}`).send({
        createdAt: new Date()
      }).expect(400);
    });

    it('Debe devolver 404 si se intenta actualizar un ID inexistente', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await request(app).patch(`/trails/${fakeId}`).send({
        distanceKm: 10
      }).expect(404);
    });

    it('Debe devolver 400 si se intenta actualizar un ID inválido', async () => {
      await request(app).patch(`/trails/id-invalido`).send({
        distanceKm: 10
      }).expect(400);
    });

    it('Debe devolver 500 si ocurre un error interno al actualizar', async () => {
      const mockUpdate = vi.spyOn(Trail, 'findByIdAndUpdate').mockRejectedValueOnce(new Error('Fallo interno'));
      
      await request(app).patch(`/trails/${testTrailId}`).send({ distanceKm: 20 }).expect(500);
      
      mockUpdate.mockRestore();
    });
  });

  // MANEJADOR: DELETE /trails/:id
  describe('DELETE /trails/:id', () => {
    it('Debe eliminar una ruta según su ID', async () => {
      await request(app).delete(`/trails/${testTrailId}`).expect(200);

      const trailInDb = await Trail.findById(testTrailId);
      expect(trailInDb).toBeNull();
    });

    it('Debe devolver 404 si se intenta eliminar un ID inexistente', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      await request(app).delete(`/trails/${fakeId}`).expect(404);
    });

    it('Debe devolver 400 si se intenta eliminar un ID incorrecto', async () => {
      await request(app).delete('/trails/id-incorrecto').expect(400);
    });

    it('Debe devolver 500 si ocurre un error interno al eliminar', async () => {
      const mockDelete = vi.spyOn(Trail, 'findByIdAndDelete').mockRejectedValueOnce(new Error('Fallo interno'));
      
      await request(app).delete(`/trails/${testTrailId}`).expect(500);
      
      mockDelete.mockRestore();
    });
  });

  // MANEJADOR POR DEFECTO
  describe('Rutas Desconocidas (Default Router)', () => {
    it('Debe devolver 404 al intentar acceder a un endpoint que no existe', async () => {
      await request(app).get('/esta-ruta-no-existe-en-la-api').expect(501);
    });

    it('Debe devolver 404 al intentar hacer POST en una ruta equivocada', async () => {
      await request(app).post('/trails/inventado/subruta').send({
        name: 'Ruta inexistente'
      }).expect(501);
    });
  });
});