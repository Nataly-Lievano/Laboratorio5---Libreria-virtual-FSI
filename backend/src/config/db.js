const mongoose = require("mongoose");
const env = require("./env");

async function connectDB() {
  if (!env.mongodbUri) {
    console.warn(
      "[MongoDB] MONGODB_URI no está configurada. Configura backend/.env antes de operar con la base de datos."
    );
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri);
    console.log(`[MongoDB] Conectado a ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error("[MongoDB] Error de conexión:", error.message);
    throw error;
  }
}

module.exports = connectDB;
