import express from 'express';

/**
 * Router por defecto para manejar rutas no definidas en otros routers específicos.
 */
export const defaultRouter = express.Router();

/**
 * Manejador para cualquier ruta no definida en los routers específicos. Devuelve un código de estado 501 indicando que la funcionalidad no está implementada.
 */
defaultRouter.all('/{*splat}', (_, res) => {
  res.status(501).send();
})