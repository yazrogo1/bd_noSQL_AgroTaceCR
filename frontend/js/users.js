
import { iniciarCRUD } from "./crud.js";

const campo = id => document.getElementById(id);
const valor = id => campo(id).value.trim();

const roles = {
    producer: "Productor",
    buyer: "Comprador",
    carrier: "Transportista",
    certifier: "Certificador",
    admin: "Administrador"
};

const estados = {
    active: "Activo",
    inactive: "Inactivo",
    suspended: "Suspendido"
};

iniciarCRUD({

    modulo: "users",

    tituloCrear: "Registrar usuario",

    columnas: [
        {
            valor: u => [
                u.firstName,
                u.middleName,
                u.firstSurname,
                u.secondSurname
            ].filter(Boolean).join(" ")
        },
        { valor: u => u.idNumber },
        { valor: u => u.email },
        { valor: u => roles[u.role] || u.role },
        { valor: u => estados[u.status] || u.status }
    ],

    obtenerDatos(editando) {

        const datos = {
            firstName: valor("firstName"),
            middleName: valor("middleName"),
            firstSurname: valor("firstSurname"),
            secondSurname: valor("secondSurname"),
            idType: valor("idType"),
            idNumber: valor("idNumber"),
            email: valor("email"),

            phone: {
                countryCode: valor("countryCode"),
                number: valor("phone")
            },

            role: valor("role"),
            status: valor("status")
        };

        const password = campo("password").value;

        if (!editando || password !== "") {

            if (password.length < 8) {
                throw new Error(
                    "La contraseña debe tener al menos 8 caracteres"
                );
            }

            datos.password = password;
        }

        return datos;
    },

    cargarFormulario(usuario) {

        campo("firstName").value = usuario.firstName ?? "";
        campo("middleName").value = usuario.middleName ?? "";
        campo("firstSurname").value = usuario.firstSurname ?? "";
        campo("secondSurname").value = usuario.secondSurname ?? "";
        campo("idType").value = usuario.idType ?? "";
        campo("idNumber").value = usuario.idNumber ?? "";
        campo("email").value = usuario.email ?? "";
        campo("countryCode").value = usuario.phone?.countryCode ?? "506";
        campo("phone").value = usuario.phone?.number ?? "";
        campo("role").value = usuario.role;
        campo("status").value = usuario.status;
        campo("password").value = "";
    }
});
