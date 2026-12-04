
import { api } from "./api.js";
import { iniciarCRUD } from "./crud.js";

const campo = id => document.getElementById(id);
const valor = id => campo(id).value.trim();

let productores = [];

function nombreProductor(id) {

    const productor = productores.find(
        p => p._id === id
    );

    if (!productor) {
        return "Productor no disponible";
    }

    return `${productor.firstName} ${productor.firstSurname}`;
}

async function cargarProductores() {

    const usuarios = await api.listar("users");

    productores = usuarios.filter(
        usuario => usuario.role === "producer"
    );

    const select = campo("producerId");

    select.replaceChildren(
        new Option("Seleccione un productor", "")
    );

    productores.forEach(productor => {

        const opcion = new Option(
            nombreProductor(productor._id),
            productor._id
        );

        select.add(opcion);
    });
}

iniciarCRUD({

    modulo: "farms",

    tituloCrear: "Registrar finca",

    preparar: cargarProductores,

    columnas: [
        { valor: f => f.name },
        { valor: f => nombreProductor(f.producerId) },
        { valor: f => f.address?.province },
        { valor: f => f.areaHectares },
        { valor: f => f.altitudeMeters }
    ],

    obtenerDatos() {

        return {
            producerId: valor("producerId"),
            name: valor("name"),

            address: {
                province: valor("province"),
                canton: valor("canton"),
                district: valor("district"),
                addressLine: valor("addressLine"),
                postalCode: valor("postalCode")
            },

            location: {
                type: "Point",
                coordinates: [
                    Number(valor("longitude")),
                    Number(valor("latitude"))
                ]
            },

            areaHectares: Number(valor("areaHectares")),
            altitudeMeters: Number(valor("altitudeMeters"))
        };
    },

    cargarFormulario(finca) {

        campo("producerId").value = finca.producerId;
        campo("name").value = finca.name ?? "";

        campo("province").value = finca.address?.province ?? "";
        campo("canton").value = finca.address?.canton ?? "";
        campo("district").value = finca.address?.district ?? "";
        campo("addressLine").value = finca.address?.addressLine ?? "";
        campo("postalCode").value = finca.address?.postalCode ?? "";

        campo("longitude").value =
            finca.location?.coordinates?.[0] ?? "";

        campo("latitude").value =
            finca.location?.coordinates?.[1] ?? "";

        campo("areaHectares").value = finca.areaHectares ?? "";
        campo("altitudeMeters").value = finca.altitudeMeters ?? "";
    }
});
