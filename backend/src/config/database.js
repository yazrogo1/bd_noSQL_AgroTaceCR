
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let db;
let client;

export async function connectDB() {
    try {
        if (db) return db;

        client = new MongoClient(process.env.MONGODB_URI);

        await client.connect();

        db = client.db(process.env.DB_NAME);

        await db.command({ ping: 1 });

        console.log("Conexión exitosa a MongoDB");
        console.log(`Base de datos: ${db.databaseName}`);

        return db;

    } catch (error) {
        console.error("Error al conectar con MongoDB:", error);
        throw error;
    }
}

export function getDB() {
    if (!db) {
        throw new Error("La base de datos no está conectada");
    }

    return db;
}
