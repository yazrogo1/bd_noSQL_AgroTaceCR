
import { api } from "./api.js";

export async function iniciarCRUD(config) {

    const formulario = document.getElementById("formulario");
    const tabla = document.getElementById("tablaRegistros");
    const mensaje = document.getElementById("mensaje");
    const buscador = document.getElementById("buscador");
    const titulo = document.getElementById("tituloFormulario");
    const botonGuardar = document.getElementById("btnGuardar");

    let registros = [];
    let idEdicion = null;

    function mostrarMensaje(texto, tipo = "success") {
        mensaje.className = `alert alert-${tipo}`;
        mensaje.textContent = texto;
    }

    function limpiarFormulario() {
        formulario.reset();
        idEdicion = null;
        titulo.textContent = config.tituloCrear;
        botonGuardar.textContent = "Guardar registro";
    }

    function crearBoton(texto, clase, accion) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = clase;
        boton.textContent = texto;
        boton.addEventListener("click", accion);
        return boton;
    }

    function mostrarTabla() {

        tabla.replaceChildren();

        const filtro = buscador.value.toLowerCase();

        const filtrados = registros.filter(registro =>
            config.columnas.some(columna =>
                String(columna.valor(registro) ?? "")
                    .toLowerCase()
                    .includes(filtro)
            )
        );

        if (filtrados.length === 0) {

            const fila = tabla.insertRow();
            const celda = fila.insertCell();

            celda.colSpan = config.columnas.length + 1;
            celda.className = "text-center text-muted py-4";
            celda.textContent = "No hay registros disponibles";

            return;
        }

        filtrados.forEach(registro => {

            const fila = tabla.insertRow();

            config.columnas.forEach(columna => {
                const celda = fila.insertCell();
                celda.textContent =
                    columna.valor(registro) ?? "";
            });

            const acciones = fila.insertCell();
            const contenedor = document.createElement("div");

            contenedor.className = "acciones-crud";

            contenedor.append(
                crearBoton(
                    "Editar",
                    "btn btn-warning btn-sm",
                    () => editarRegistro(registro._id)
                ),
                crearBoton(
                    "Eliminar",
                    "btn btn-danger btn-sm",
                    () => eliminarRegistro(registro._id)
                )
            );

            acciones.appendChild(contenedor);
        });
    }

    async function cargarRegistros() {
        registros = await api.listar(config.modulo);
        mostrarTabla();
    }

    async function editarRegistro(id) {

        try {

            const registro = await api.buscar(config.modulo, id);

            limpiarFormulario();

            config.cargarFormulario(registro);

            idEdicion = id;

            titulo.textContent = "Editar registro";
            botonGuardar.textContent = "Actualizar registro";

            formulario.scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {
            mostrarMensaje(error.message, "danger");
        }
    }

    async function eliminarRegistro(id) {

        if (!confirm("¿Deseas eliminar este registro?")) {
            return;
        }

        try {

            await api.eliminar(config.modulo, id);

            if (idEdicion === id) {
                limpiarFormulario();
            }

            await cargarRegistros();

            mostrarMensaje("Registro eliminado correctamente");

        } catch (error) {
            mostrarMensaje(error.message, "danger");
        }
    }

    formulario.addEventListener("submit", async evento => {

        evento.preventDefault();

        botonGuardar.disabled = true;

        try {

            const datos = config.obtenerDatos(
                idEdicion !== null
            );

            if (idEdicion) {

                await api.actualizar(
                    config.modulo,
                    idEdicion,
                    datos
                );

            } else {

                await api.crear(
                    config.modulo,
                    datos
                );
            }

            const texto = idEdicion
                ? "Registro actualizado correctamente"
                : "Registro creado correctamente";

            limpiarFormulario();

            await cargarRegistros();

            mostrarMensaje(texto);

        } catch (error) {
            mostrarMensaje(error.message, "danger");
        } finally {
            botonGuardar.disabled = false;
        }
    });

    document.getElementById("btnLimpiar")
        .addEventListener("click", limpiarFormulario);

    buscador.addEventListener("input", mostrarTabla);

    try {

        if (config.preparar) {
            await config.preparar();
        }

        await cargarRegistros();

    } catch (error) {
        mostrarMensaje(error.message, "danger");
    }
}
