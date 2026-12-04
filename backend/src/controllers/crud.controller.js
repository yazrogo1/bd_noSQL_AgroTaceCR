
import { ObjectId } from "mongodb";

export function errorValidacion(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    throw error;
}

export function crearControlador(
    modelo,
    nombre,
    campos,
    validar,
    antesEliminar = async () => {}
) {

    function seleccionar(body) {
        return Object.fromEntries(
            campos.filter(c => body[c] !== undefined)
                  .map(c => [c, body[c]])
        );
    }

    function validarId(id) {
        if (!ObjectId.isValid(id)) {
            errorValidacion("ID inválido");
        }
    }

    function responderError(res, error) {
        console.error(error);

        if (error.status) {
            return res.status(error.status).json({
                mensaje: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: "Ya existe un registro con esos datos"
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

    return {
        async listar(req, res) {
            try {
                res.status(200).json(await modelo.listar());
            } catch (error) {
                responderError(res, error);
            }
        },

        async buscar(req, res) {
            try {
                validarId(req.params.id);

                const registro = await modelo.buscar(req.params.id);

                if (!registro) {
                    errorValidacion("Registro no encontrado", 404);
                }

                res.status(200).json(registro);
            } catch (error) {
                responderError(res, error);
            }
        },

        async crear(req, res) {
            try {
                const datos = seleccionar(req.body ?? {});

                await validar(datos, true);

                datos.createdAt = new Date();
                datos.updatedAt = new Date();

                const resultado = await modelo.crear(datos);

                res.status(201).json({
                    mensaje: `${nombre}: registro creado correctamente`,
                    id: resultado.insertedId
                });
            } catch (error) {
                responderError(res, error);
            }
        },

        async actualizar(req, res) {
            try {
                validarId(req.params.id);

                const existente = await modelo.buscar(req.params.id);

                if (!existente) {
                    errorValidacion("Registro no encontrado", 404);
                }

                const datos = seleccionar(req.body ?? {});

                await validar(datos, false);

                datos.updatedAt = new Date();

                const resultado = await modelo.actualizar(
                    req.params.id, datos
                );

                if (!resultado.matchedCount) {
                    errorValidacion("Registro no encontrado", 404);
                }

                res.status(200).json({
                    mensaje: `${nombre}: registro actualizado correctamente`
                });
            } catch (error) {
                responderError(res, error);
            }
        },

        async eliminar(req, res) {
            try {
                validarId(req.params.id);

                await antesEliminar(req.params.id);

                const resultado = await modelo.eliminar(req.params.id);

                if (!resultado.deletedCount) {
                    errorValidacion("Registro no encontrado", 404);
                }

                res.status(200).json({
                    mensaje: `${nombre}: registro eliminado correctamente`
                });
            } catch (error) {
                responderError(res, error);
            }
        }
    };
}
