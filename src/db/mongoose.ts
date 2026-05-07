import { connect } from "mongoose";

/**
 * Conexión a la base de datos MongoDB usando Mongoose.
 */
try {
  await connect(process.env.MONGODB_URL!);
  console.log('Conexión al servidor de MongoDB establecida correctamente');
} catch (error) {
  console.log('No es posible conectarse al servidor de MongoDB', error);
}