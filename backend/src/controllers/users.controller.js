
import { getDB } from "../config/database.js";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

const campos = [
    "role",
    "firstName",
    "middleName",
    "firstSurname",
    "secondSurname",
    "idType",
    "idNumber",
    "email",
    "phone",
    "status"
];

function seleccionarCampos(body) {
    return Object.fromEntries(
        campos.filter(c => body[c] !== undefined)
              .map(c => [c, body[c]])
    );
}

function responderError(res, error) {
    console.error(error);

    if (error.code === 11000) {
        return res.status(409).json({
            mensaje: "Correo o identificación duplicada"
        });
    }

    if (error.code === 121) {
        return res.status(400).json({
            mensaje: "Los datos no cumplen las validaciones"
        });
    }

    return res.status(500).json({
        mensaje: "Error interno del servidor"
    });
}

// GET - Listar usuarios
export async function listar(req, res) {
    try {
        const usuarios = await getDB()
            .collection("users")
            .find({}, {
                projection: { passwordHash: 0 }
            })
            .toArray();

        res.status(200).json(usuarios);

    } catch (error) {
        responderError(res, error);
    }
}

// GET - Buscar usuario por ID
export async function buscar(req, res) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID inválido"
            });
        }

        const usuario = await getDB()
            .collection("users")
            .findOne(
                { _id: new ObjectId(req.params.id) },
                { projection: { passwordHash: 0 } }
            );

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json(usuario);

    } catch (error) {
        responderError(res, error);
    }
}

// POST - Crear usuario
export async function crear(req, res) {
    try {
        const body = req.body ?? {};
        const datos = seleccionarCampos(body);
        const password = body.password;

        const obligatorios = [
            "firstName",
            "firstSurname",
            "email",
            "idType",
            "idNumber",
            "role"
        ];

        if (obligatorios.some(c =>
            typeof datos[c] !== "string" ||
            !datos[c].trim()
        )) {
            return res.status(400).json({
                mensaje: "Faltan campos obligatorios"
            });
        }

        if (
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                mensaje: "Contraseña inválida"
            });
        }

        datos.email = datos.email.trim().toLowerCase();
        datos.passwordHash = await bcrypt.hash(password, 12);
        datos.status = datos.status ?? "active";
        datos.createdAt = new Date();
        datos.updatedAt = new Date();

        const resultado = await getDB()
            .collection("users")
            .insertOne(datos);

        res.status(201).json({
            mensaje: "Usuario creado correctamente",
            id: resultado.insertedId
        });

    } catch (error) {
        responderError(res, error);
    }
}

// PUT - Actualizar usuario
export async function actualizar(req, res) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID inválido"
            });
        }

        const id = new ObjectId(req.params.id);
        const body = req.body ?? {};
        const datos = seleccionarCampos(body);

        if (datos.email !== undefined) {
            if (typeof datos.email !== "string") {
                return res.status(400).json({
                    mensaje: "Correo inválido"
                });
            }

            datos.email = datos.email.trim().toLowerCase();
        }

        if (body.password !== undefined) {
            if (
                typeof body.password !== "string" ||
                body.password.length < 8 ||
                Buffer.byteLength(body.password, "utf8") > 72
            ) {
                return res.status(400).json({
                    mensaje: "Contraseña inválida"
                });
            }

            datos.passwordHash = await bcrypt.hash(
                body.password, 12
            );
        }

        if (
            datos.role !== undefined &&
            datos.role !== "producer"
        ) {
            const finca = await getDB()
                .collection("farms")
                .findOne({ producerId: id });

            if (finca) {
                return res.status(409).json({
                    mensaje: "El usuario tiene fincas asociadas"
                });
            }
        }

        datos.updatedAt = new Date();

        const resultado = await getDB()
            .collection("users")
            .updateOne(
                { _id: id },
                { $set: datos }
            );

        if (resultado.matchedCount === 0) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Usuario actualizado correctamente"
        });

    } catch (error) {
        responderError(res, error);
    }
}

// DELETE - Eliminar usuario
export async function eliminar(req, res) {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID inválido"
            });
        }

        const id = new ObjectId(req.params.id);

        const finca = await getDB()
            .collection("farms")
            .findOne({ producerId: id });

        if (finca) {
            return res.status(409).json({
                mensaje: "El usuario tiene fincas asociadas"
            });
        }

        const resultado = await getDB()
            .collection("users")
            .deleteOne({ _id: id });

        if (resultado.deletedCount === 0) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json({
            mensaje: "Usuario eliminado correctamente"
        });

    } catch (error) {
        responderError(res, error);
    }
}
