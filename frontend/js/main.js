
import { api } from "./api.js";

console.log("AgroTrace CR: interfaz cargada correctamente");

async function cargarDashboard() {

    const estado = document.getElementById("estadoConexion");

    const modulos = [
        {
            ruta: "users",
            elemento: "totalUsuarios"
        },
        {
            ruta: "organizations",
            elemento: "totalOrganizaciones"
        },
        {
            ruta: "farms",
            elemento: "totalFincas"
        }
    ];

    // Comprobar conexión con el backend
    try {

        await api.comprobarConexion();

        estado.textContent = "Servidor conectado";
        estado.className =
            "badge rounded-pill text-bg-success";

        console.log("Conexión con el backend exitosa");

    } catch (error) {

        estado.textContent = "Servidor desconectado";
        estado.className =
            "badge rounded-pill text-bg-danger";

        console.error("Error de conexión:", error);
    }

    // Consultar los registros de cada colección
    await Promise.all(
        modulos.map(async modulo => {

            const elemento = document.getElementById(
                modulo.elemento
            );

            try {

                const registros = await api.listar(
                    modulo.ruta
                );

                elemento.textContent = registros.length;

                console.log(
                    modulo.ruta,
                    registros.length,
                    "registros encontrados"
                );

            } catch (error) {

                elemento.textContent = "--";

                console.error(
                    `Error al consultar ${modulo.ruta}:`,
                    error
                );
            }
        })
    );
}

document.addEventListener(
    "DOMContentLoaded",
    cargarDashboard
);
