
import { getDB } from "../config/database.js";
import { ObjectId } from "mongodb";

export async function obtenerUsuarios() {
    return await getDB()
        .collection("users")
        .find({}, { projection: { passwordHash: 0 } })
        .toArray();
}

export async function obtenerUsuarioPorId(id) {
    return await getDB().collection("users").findOne(
        { _id: new ObjectId(id) },
        { projection: { passwordHash: 0 } }
    );
}

export async function crearUsuario(usuario) {
    return await getDB()
        .collection("users")
        .insertOne(usuario);
}

export async function actualizarUsuario(id, datos) {
    return await getDB().collection("users").updateOne(
        { _id: new ObjectId(id) },
        { $set: datos }
    );
}

export async function eliminarUsuario(id) {
    return await getDB().collection("users").deleteOne({
        _id: new ObjectId(id)
    });
}
