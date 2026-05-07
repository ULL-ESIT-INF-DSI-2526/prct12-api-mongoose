import express from "express";
import "./db/mongoose.js";
import { defaultRouter } from "./routers/default.js";
import { trailRouter } from "./routers/trail.js";
import { locationRouter } from "./routers/location.js";

/**
 * Aplicación principal de Express que configura los routers para manejar las rutas relacionadas con las rutas de senderismo y las ubicaciones, así como una ruta por defecto para manejar solicitudes a rutas no definidas. La aplicación escucha en el puerto especificado por la variable de entorno PORT o en el puerto 3000 por defecto.
 */
const app = express();
app.use(express.json());
app.use(trailRouter);
app.use(locationRouter);
app.use(defaultRouter);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Servidor lanzado en el puerto ${port}`);
});