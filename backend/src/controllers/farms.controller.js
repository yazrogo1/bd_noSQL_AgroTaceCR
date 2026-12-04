
import Farm from "../models/farms.model.js";
import { getDB } from "../config/database.js";
import { ObjectId } from "mongodb";

import {
    crearControlador,
    errorValidacion
} from "./crud.controller.js";

const campos = [
    "producerId",
    "name",
    "address",
    "location",
    "areaHectares",
    "altitudeMeters"
];

async function validar(datos, creando) {

    if (creando || datos.producerId !== undefined) {

        if (
            typeof datos.producerId !== "string" ||
            !ObjectId.isValid(datos.producerId)
        ) {
            errorValidacion("producerId inválido");
        }

        const productor = await getDB()
            .collection("users")
            .findOne({
                _id: new ObjectId(datos.producerId),
                role: "producer"
            });

        if (!productor) {
            errorValidacion(
                "El productor no existe o no tiene el rol producer"
            );
        }

        datos.producerId = new ObjectId(datos.producerId);
    }

    if (creando || datos.name !== undefined) {
        if (
            typeof datos.name !== "string" ||
            !datos.name.trim()
        ) {
            errorValidacion("El nombre es obligatorio");
        }
    }

    if (creando || datos.areaHectares !== undefined) {
        if (
            typeof datos.areaHectares !== "number" ||
            !Number.isFinite(datos.areaHectares) ||
            datos.areaHectares <= 0
        ) {
            errorValidacion("El área debe ser mayor que cero");
        }
    }

    if (datos.altitudeMeters !== undefined) {
        if (
            typeof datos.altitudeMeters !== "number" ||
            !Number.isFinite(datos.altitudeMeters)
        ) {
            errorValidacion("Altitud inválida");
        }
    }
}

export const {
    listar,
    buscar,
    crear,
    actualizar,
    eliminar
} = crearControlador(
    Farm,
    "Finca",
    campos,
    validar
);
