
import { getDB } from "../config/database.js";
import { ObjectId } from "mongodb";

export function crearModelo(nombreColeccion) {

    const coleccion = () =>
        getDB().collection(nombreColeccion);

    return {
        async listar() {
            return await coleccion().find({}).toArray();
        },

        async buscar(id) {
            return await coleccion().findOne({
                _id: new ObjectId(id)
            });
        },

        async crear(datos) {
            return await coleccion().insertOne(datos);
        },

        async actualizar(id, datos) {
            return await coleccion().updateOne(
                { _id: new ObjectId(id) },
                { $set: datos }
            );
        },

        async eliminar(id) {
            return await coleccion().deleteOne({
                _id: new ObjectId(id)
            });
        }
    };
}
