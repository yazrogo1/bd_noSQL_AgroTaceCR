
import { api } from "./api.js";

async function cargarDashboard() {

    const estado = document.getElementById("estadoConexion");

    const modulos = [
        ["users", "totalUsuarios"],
        ["organizations", "totalOrganizaciones"],
        ["farms", "totalFincas"]
    ];

    try {

        await api.comprobarConexion();

        estado.textContent = "Servidor conectado";
        estado.className =
            "badge rounded-pill text-bg-success";

    } catch (error) {

        estado.textContent = "Servidor desconectado";
        estado.className =
            "badge rounded-pill text-bg-danger";

        console.error(error);
    }

    await Promise.all(
        modulos.map(async ([modulo, id]) => {

            const elemento = document.getElementById(id);

            try {

                const datos = await api.listar(modulo);

                elemento.textContent = datos.length;

            } catch (error) {

                elemento.textContent = "--";

                console.error(modulo, error);
            }
        })
    );
}

cargarDashboard();
