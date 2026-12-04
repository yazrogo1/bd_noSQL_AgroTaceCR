
import Organization from "../models/organizations.model.js";
import { getDB } from "../config/database.js";
import { ObjectId } from "mongodb";

import {
    crearControlador,
    errorValidacion
} from "./crud.controller.js";

const campos = [
    "type",
    "legalName",
    "tradeName",
    "legalId",
    "email",
    "phone",
    "address",
    "location"
];

async function validar(datos, creando) {

    const obligatorios = [
        "type",
        "legalName",
        "legalId",
        "email"
    ];

    for (const campo of obligatorios) {
        if (creando || datos[campo] !== undefined) {
            if (
                typeof datos[campo] !== "string" ||
                !datos[campo].trim()
            ) {
                errorValidacion(`Campo inválido: ${campo}`);
            }
        }
    }

    if (datos.email !== undefined) {
        datos.email = datos.email.trim().toLowerCase();
    }
}

async function antesEliminar(id) {
    const usuario = await getDB()
        .collection("users")
        .findOne({
            organizationId: new ObjectId(id)
        });

    if (usuario) {
        errorValidacion(
            "La organización tiene usuarios asociados",
            409
        );
    }
}

export const {
    listar,
    buscar,
    crear,
    actualizar,
    eliminar
} = crearControlador(
    Organization,
    "Organización",
    campos,
    validar,
    antesEliminar
);
