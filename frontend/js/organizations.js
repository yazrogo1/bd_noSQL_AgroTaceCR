
import { iniciarCRUD } from "./crud.js";

const campo = id => document.getElementById(id);
const valor = id => campo(id).value.trim();

iniciarCRUD({

    modulo: "organizations",

    tituloCrear: "Registrar organización",

    columnas: [
        { valor: o => o.tradeName || o.legalName },
        { valor: o => o.legalId },
        { valor: o => o.email },
        { valor: o => o.address?.province }
    ],

    obtenerDatos() {

        return {
            type: valor("type"),
            legalName: valor("legalName"),
            tradeName: valor("tradeName"),
            legalId: valor("legalId"),
            email: valor("email"),

            phone: {
                countryCode: valor("countryCode"),
                number: valor("phone")
            },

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
            }
        };
    },

    cargarFormulario(org) {

        campo("type").value = org.type ?? "";
        campo("legalName").value = org.legalName ?? "";
        campo("tradeName").value = org.tradeName ?? "";
        campo("legalId").value = org.legalId ?? "";
        campo("email").value = org.email ?? "";

        campo("countryCode").value =
            org.phone?.countryCode ?? "506";

        campo("phone").value = org.phone?.number ?? "";

        campo("province").value = org.address?.province ?? "";
        campo("canton").value = org.address?.canton ?? "";
        campo("district").value = org.address?.district ?? "";
        campo("addressLine").value = org.address?.addressLine ?? "";
        campo("postalCode").value = org.address?.postalCode ?? "";

        campo("longitude").value =
            org.location?.coordinates?.[0] ?? "";

        campo("latitude").value =
            org.location?.coordinates?.[1] ?? "";
    }
});
