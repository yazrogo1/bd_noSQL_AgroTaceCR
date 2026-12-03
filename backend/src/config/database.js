
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;

if (!uri) {
    throw new Error("No se encontró MONGODB_URI en el archivo .env");
}

const client = new MongoClient(uri);

let database;

export async function connectDB() {
    try {
        await client.connect();

        database = client.db("AgroTraceCR");

        console.log("Conexión con MongoDB exitosa");
        console.log("Base de datos: AgroTraceCR");

        return database;

    } catch (error) {
        console.error("Error al conectar con MongoDB:", error);
        throw error;
    }
}

export function getDB() {
    if (!database) {
        throw new Error("La base de datos no está conectada");
    }

    return database;
}

