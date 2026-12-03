
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/database.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        mensaje: "Bienvenido a la API de AgroTraceCR"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        estado: "Servidor funcionando correctamente",
        proyecto: "AgroTraceCR"
    });
});

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error);
        process.exit(1);
    }
}

iniciarServidor();
