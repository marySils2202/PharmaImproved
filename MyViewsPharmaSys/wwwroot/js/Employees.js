
console.log(localStorage.getItem('IdEmpleado'));
document.addEventListener("DOMContentLoaded", function () {
 
  
    const btnGuardar = document.getElementById("btnGuardar");
    const btnEditar = document.getElementById("btneditar");
    const btnEliminar = document.getElementById("btneliminar");

    btnGuardar.addEventListener("click", async () => {
        await guardarEmpleado();
    });
    btnEditar.addEventListener("click", cargarFormularioEditar);
    btnEliminar.addEventListener("click", eliminarEmpleado);

    cargarEmpleados();
    cargarCargos();
});

let empleadoSeleccionado = null;

async function guardarEmpleado() {
    const idEmpleado = document.getElementById("id").value;
    const nombreEmpleado = document.getElementById("nombre").value;
    const cedulaEmpleado = document.getElementById("cedula").value;
    const emailEmpleado = document.getElementById("email").value;
    const telefonoEmpleado = document.getElementById("telefono").value;
    const genero = document.getElementById("genero").value;
    const direccionEmpleado = document.getElementById("direccion").value;
    const usuario = document.getElementById("usuario").value;
    const contraseña = document.getElementById("contraseña").value;
    const idCargo = document.getElementById("cargo").value;
    if (!validarCampos(nombreEmpleado, cedulaEmpleado, emailEmpleado, telefonoEmpleado, genero, direccionEmpleado, idCargo, idEmpleado, usuario, contraseña)) return;

    if (!idEmpleado) {
        const esUnico = await validarEmpleadoUnicoLocal(cedulaEmpleado, telefonoEmpleado, usuario);
        if (!esUnico) {
            console.log("Cédula, Teléfono o Usuario duplicado detectado.");
            Swal.fire({
                icon: 'error',
                title: 'Cédula, Teléfono o Usuario duplicado',
                text: 'La cédula, el teléfono o el usuario ya están registrados. Por favor, ingrese datos únicos.',
            });
            return;
        }
    }

    const empleado = {
        IdEmpleado: idEmpleado ? parseInt(idEmpleado) : 0,
        NombreEmpleado: nombreEmpleado,
        CédulaEmpleado: cedulaEmpleado,
        Email: emailEmpleado,
        TeléfonoEmpleado: telefonoEmpleado,
        DirecciónEmpleado: direccionEmpleado,
        Genero: genero,
        Usuario: usuario,
        Contraseña: contraseña,
        IdCargo: idCargo
    };
   

    const url = idEmpleado ? "http://localhost:5121/api/Empleado/Editar" : "http://localhost:5121/api/Employees/Guardar";
    const method = idEmpleado ? "PUT" : "POST";

    //if (idEmpleado) {
    //    delete empleado.Usuario;
    //    delete empleado.Contraseña;
    //}

    fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json",
           
        },
        body: JSON.stringify(empleado)
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("Error en la solicitud")))
        .then(data => {
            if (data.mensaje === "Editado" || data.mensaje === "Empleado guardado correctamente") {
                Swal.fire({
                    title: idEmpleado ? "Empleado Editado" : "Empleado Guardado",
                    text: "El empleado ha sido guardado correctamente",
                    icon: "success"
                });
                $('#modalFormulario').modal('hide');
                limpiarCampos();
                cargarEmpleados();
                if (idEmpleado) $('#modalFormulario').modal('hide');
            } else {
                console.error("Mensaje del servidor:", data.mensaje);
            }
        })
        .catch(error => console.error("Error en la solicitud:", error.message));
}
function validarCampos(nombreEmpleado, cedulaEmpleado, emailEmpleado, telefonoEmpleado, genero, direccionEmpleado, idCargo, idEmpleado, usuario, contraseña) {

    if (!nombreEmpleado || !cedulaEmpleado || !emailEmpleado || !telefonoEmpleado || !genero || !direccionEmpleado || !idCargo) {
        Swal.fire({
            title: "Error",
            text: "Todos los campos son obligatorios excepto Usuario y Contraseña al editar.",
            icon: "error"
        });
        return false;
    }

    if (!idEmpleado && (!usuario || !contraseña)) {
        Swal.fire({
            title: "Error",
            text: "Usuario y Contraseña son obligatorios para crear un nuevo empleado.",
            icon: "error"
        });
        return false;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|com\.ni)$/;
    if (!emailRegex.test(emailEmpleado)) {
        Swal.fire({
            icon: 'error',
            title: 'Correo inválido',
            text: 'Por favor, ingrese un correo electrónico válido que incluya "@" y termine en ".com" o ".com.ni".',
        });
        return false;
    }

    const cedulaRegex = /^[0-9]{13}[a-zA-Z]$/;
    if (!cedulaRegex.test(cedulaEmpleado)) {
        Swal.fire({
            icon: 'error',
            title: 'Cédula inválida',
            text: 'La cédula debe tener el formato 0000000000000A (13 números y una letra al final).',
        });
        return false;
    }

    const telefonoRegex = /^[0-9]{8}$/;
    if (!telefonoRegex.test(telefonoEmpleado)) {
        Swal.fire({
            icon: 'error',
            title: 'Teléfono inválido',
            text: 'El teléfono debe contener exactamente 8 números.',
        });
        return false;
    }

    return true;
}
function cargarFormularioEditar() {
    if (!empleadoSeleccionado) {
        Swal.fire("Seleccione un empleado", "Por favor, seleccione un empleado de la tabla.", "warning");
        return;
    }
    const modal = new bootstrap.Modal(document.getElementById("modalFormulario"));
    modal.show();

    document.getElementById("id").value = empleadoSeleccionado.idEmpleado;
    document.getElementById("nombre").value = empleadoSeleccionado.nombreEmpleado;
    document.getElementById("email").value = empleadoSeleccionado.email;
    document.getElementById("telefono").value = empleadoSeleccionado.teléfonoEmpleado;
    document.getElementById("cedula").value = empleadoSeleccionado.cédulaEmpleado;
    document.getElementById("direccion").value = empleadoSeleccionado.direcciónEmpleado;
    document.getElementById("genero").value = empleadoSeleccionado.genero;
    document.getElementById("cargo").value = empleadoSeleccionado.idCargo;
    document.getElementById("usuario").style.display = 'none';
    document.getElementById("contraseña").style.display = 'none';
    document.getElementById("usuario").value = empleadoSeleccionado.usuario;
    document.getElementById("usuario").readOnly = true;
    document.getElementById("contraseña").value = "";
    document.getElementById("contraseña").style.display = 'none';  
    document.getElementById("lblUsuario").style.display = 'none';
    document.getElementById("lblContraseña").style.display = 'none';
}


function eliminarEmpleado() {
    const idEmpleado = empleadoSeleccionado ? empleadoSeleccionado.idEmpleado : null;

    if (!idEmpleado) {
        Swal.fire({
            icon: "warning",
            title: "Seleccione un empleado",
            text: "Por favor, seleccione un empleado para eliminar."
        });
        return;
    }

    Swal.fire({
        title: "¿Desea eliminar el registro?",
        text: "¡No podrás revertir esto!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Aceptar",
        cancelButtonText: "Cancelar"
    }).then(result => {
        if (result.isConfirmed) {
            fetch(`http://localhost:5121/api/Employees/Eliminar/${idEmpleado}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                }
            })
                .then(response => response.ok ? response.json() : Promise.reject(new Error("Error en la solicitud")))
                .then(data => {
                    console.log(data.mensaje);
                    if (data.mensaje === "Empleado eliminado correctamente") {
                        Swal.fire("¡Eliminado!", "El empleado ha sido eliminado correctamente.", "success");
                        limpiarCampos();
                        empleadoSeleccionado = null; 
                    } else {
                        console.error("Mensaje del servidor:", data.mensaje);
                    }
                })
                .catch(error => console.error("Error en la solicitud:", error.message))
                .finally(() => {
                    cargarEmpleados(); 
                });
        }
    });
}


function cargarEmpleados() {
    fetch("http://localhost:5121/api/Employees/Lista", {
        headers: {
            "Content-Type": "application/json",
            
        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data.mensaje === "OK") {
                const empleados = data.response;
                const tabla = document.getElementById("tablaEmpleados").getElementsByTagName("tbody")[0];
                tabla.innerHTML = "";

                empleados.forEach(empleado => {
                    const fila = tabla.insertRow();
                    fila.insertCell(0).innerHTML = empleado.idEmpleado;
                    fila.insertCell(1).innerHTML = empleado.nombreEmpleado;
                    fila.insertCell(2).innerHTML = empleado.cédulaEmpleado;
                    fila.insertCell(3).innerHTML = empleado.teléfonoEmpleado;
                    fila.insertCell(4).innerHTML = empleado.direcciónEmpleado;
                    fila.insertCell(5).innerHTML = empleado.email;
                    fila.insertCell(6).innerHTML = empleado.genero;
                    fila.insertCell(7).innerHTML = empleado.usuario;
                    fila.insertCell(8).innerHTML = empleado.idCargo;

                    fila.onclick = function () {
                        seleccionarFila(fila, empleado);
                    };
                });
            } else {
                console.error("Mensaje del servidor:", data.mensaje);
            }
        })
        .catch(error => console.error("Error en la solicitud de empleados:", error.message));
}

function limpiarCampos() {
    document.getElementById("id").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("email").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("cedula").value = "";
    document.getElementById("direccion").value = "";
    document.getElementById("usuario").value = "";
    document.getElementById("contraseña").value = "";
    document.getElementById("genero").value = "";
    document.getElementById("cargo").value = "";
    document.getElementById("usuario").style.display = '';
    document.getElementById("contraseña").style.display = '';
    document.getElementById("lblUsuario").style.display = '';
    document.getElementById("lblContraseña").style.display = '';
}

function cargarCargos() {
    fetch('http://localhost:5121/api/Cargo/Lista', {
        headers: {
            "Content-Type": "application/json",
          
        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data.mensaje === "OK" && data.response) {
                let comboBox = document.getElementById('cargo');
                comboBox.innerHTML = '<option>Seleccione un Cargo</option>';
                data.response.forEach(cargo => {
                    let option = document.createElement('option');
                    option.value = cargo.idCargo;
                    option.text = cargo.nombreCargo;
                    comboBox.appendChild(option);
                });
            } else {
                console.error("Mensaje del servidor:", data.mensaje);
            }
        })
        .catch(error => console.error("Error en la solicitud de cargos:", error.message));
}
function seleccionarFila(fila, empleado) {
    empleadoSeleccionado = empleado;
    const filas = fila.parentElement.getElementsByTagName("tr");
    for (let i = 0; i < filas.length; i++) {
        filas[i].classList.remove("seleccionado");
    }
    fila.classList.add("seleccionado");
}
function mostrarBusqueda(empleados) {
    const tabla = document.getElementById('tablaEmpleados').getElementsByTagName('tbody')[0];
    tabla.innerHTML = '';

    empleados.forEach(empleado => {
        const fila = tabla.insertRow();

        fila.insertCell(0).innerHTML = empleado.idEmpleado;
        fila.insertCell(1).innerHTML = empleado.nombreEmpleado;
        fila.insertCell(2).innerHTML = empleado.cédulaEmpleado;
        fila.insertCell(3).innerHTML = empleado.teléfonoEmpleado;
        fila.insertCell(4).innerHTML = empleado.direcciónEmpleado;
        fila.insertCell(5).innerHTML = empleado.email;
        fila.insertCell(6).innerHTML = empleado.genero;
        fila.insertCell(7).innerHTML = empleado.usuario;
        fila.insertCell(8).innerHTML = empleado.idCargo;

        fila.onclick = function () {
            seleccionarFila(fila, empleado);
        };
    });
}
function buscarEmpleado() {
    const nombreEmpleado = document.getElementById("txtbusqueda").value;

    if (nombreEmpleado.length === 0) {
        cargarEmpleados();
    } else {
        fetch(`http://localhost:5121/api/Employees/Obtener/${nombreEmpleado}`, {
            headers: {
                "Content-Type": "application/json",
                
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.mensaje === "OK") {
                    mostrarBusqueda(data.response);
                } else {
                    document.getElementById("tbodyEmpleados").innerHTML = "<tr><td colspan='5'>Empleado no encontrado</td></tr>";
                }
            })
            .catch(error => {
                console.error("Error al obtener los empleados filtrados:", error);
            });
    }
}
async function validarEmpleadoUnicoLocal(cedula, telefono, usuario) {
    try {
        const response = await fetch('http://localhost:5121/api/Employees/Lista', {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const data = await response.json();
            const empleados = data.response;

            console.log(empleados);
            const existeEmpleado = empleados.some(empleado =>
                empleado.cedulaEmpleado.trim() === cedula.trim() ||
                empleado.telefonoEmpleado.toString().trim() === telefono.trim() ||
                empleado.usuarioEmpleado.toString().trim() === usuario.trim()
            );

            return !existeEmpleado;
        }
        console.error("Error al obtener la lista de empleados");
        return false;
    } catch (error) {
        console.error("Error al validar empleado único:", error);
        return false;
    }
}