document.addEventListener('DOMContentLoaded', () => {
   
    cargarClientes();
});

const btnGuardar = document.getElementById('btnGuardar');
const btnEditar = document.getElementById('btneditar');
const btnEliminar = document.getElementById('btneliminar');


btnGuardar.addEventListener("click", async () => {
    await guardarCliente();
});


btnEditar.addEventListener('click', cargarFormularioEditar);
btnEliminar.addEventListener('click', eliminarCliente);

let ClienteSeleccionado = null;
function seleccionarFila(fila, cliente) {
    ClienteSeleccionado = cliente;
    document.querySelectorAll('#tablaClientes tbody tr').forEach(row => row.classList.remove('selected'));
    fila.classList.add('selected');
}

async function guardarCliente() {
    const idCliente = document.getElementById('id').value;
    const nombreCliente = document.getElementById('nombre').value;
    const cedulaCliente = document.getElementById('cedula').value.trim();
    const telefonoCliente = document.getElementById('telefono').value.trim();
    const direccionCliente = document.getElementById('direccion').value;
    const tipoCliente = document.getElementById('cbcliente').value;

   
    if (!ValidarCampos()) return;
    if (!idCliente) {
        const esUnico = await validarClienteUnicoLocal(cedulaCliente, telefonoCliente);
        if (!esUnico) {
            console.log("Cédula o Teléfono duplicado detectado.");
            Swal.fire({
                icon: 'error',
                title: 'Cédula o Teléfono duplicado',
                text: 'La cédula o el teléfono ya están registrados. Por favor, ingrese datos únicos.',
            });
            return;
        }
    }

    const cliente = {
        IdCliente: idCliente ? parseInt(idCliente) : 0,
        NombreCliente: nombreCliente,
        CedulaCliente: cedulaCliente,
        TelefonoCliente: parseInt(telefonoCliente),
        DireccionCliente: direccionCliente,
        TipoCliente: tipoCliente
    };

    const url = idCliente ? 'http://localhost:5121/api/Clientes/Editar' : 'http://localhost:5121/api/Clientes/Guardar';
    const method = idCliente ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(cliente),
    })
        .then(response => response.json())
        .then(data => {
            if ((idCliente && data.mensaje === "Editado") || (!idCliente && data.mensaje === "Cliente guardado exitosamente.")) {
                Swal.fire({
                    title: idCliente ? "Cliente Editado" : "Cliente Guardado",
                    text: idCliente ? "El cliente ha sido editado correctamente" : "El cliente ha sido guardado correctamente",
                    icon: "success",
                });
                limpiarCampos();
                $('#modalFormulario').modal('hide');
                cargarClientes();
            } else {
                console.error(data.mensaje);
            }
        })
        .catch(error => console.error('Error:', error));
}

async function validarClienteUnicoLocal(cedula, telefono) {
    try {
        const response = await fetch('http://localhost:5121/api/Clientes/Lista', {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const data = await response.json();
            const clientes = data.response;

           
            const existeCliente = clientes.some(cliente =>
                cliente.cedulaCliente.trim() === cedula.trim() ||
                cliente.telefonoCliente.toString().trim() === telefono.trim()
            );

            return !existeCliente;
        }
        console.error("Error al obtener la lista de clientes");
        return false;
    } catch (error) {
        console.error("Error al validar cliente único:", error);
        return false;
    }
}
function eliminarCliente() {
    if (!ClienteSeleccionado) {
        Swal.fire({
            icon: 'warning',
            title: 'Seleccione un cliente',
            text: 'Por favor, seleccione un cliente para eliminar.',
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
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`http://localhost:5121/api/Clientes/Eliminar/${ClienteSeleccionado.idCliente}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                   
                }
            })
                .then(response => response.json())
                .then(data => {
                    if (data.mensaje === "Eliminado") {
                        Swal.fire({
                            title: "¡Eliminado!",
                            text: "El cliente ha sido eliminado correctamente.",
                            icon: "success"
                        });
                        cargarClientes();
                        limpiarCampos();
                        ClienteSeleccionado = null;
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: data.mensaje,
                        });
                    }
                })
                .catch(error => {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error en la petición',
                        text: 'Hubo un error al eliminar el cliente.',
                    });
                    console.error('Error en la petición:', error);
                });
        }
    });
}

function cargarClientes() {
    fetch('http://localhost:5121/api/Clientes/Lista', {
        headers: {
            "Content-Type": "application/json",
          
        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data.mensaje === "OK") {
                const clientes = data.response;
                const tabla = document.getElementById('tablaClientes').getElementsByTagName('tbody')[0];

                tabla.innerHTML = '';

                clientes.forEach(cliente => {
                    const fila = tabla.insertRow();

                    fila.insertCell(0).innerHTML = cliente.idCliente;
                    fila.insertCell(1).innerHTML = cliente.nombreCliente;
                    fila.insertCell(2).innerHTML = cliente.cedulaCliente;
                    fila.insertCell(3).innerHTML = cliente.telefonoCliente;
                    fila.insertCell(4).innerHTML = cliente.direccionCliente;
                    fila.insertCell(5).innerHTML = cliente.tipoCliente;

                    fila.onclick = function () {
                        seleccionarFila(fila, cliente);
                    };
                });
            } else {
                console.error('Mensaje del servidor:', data.mensaje);
            }
        })
        .catch(error => console.error('Error en la petición:', error));
}

function buscarCliente() {
    const nombreCliente = document.getElementById("txtbusqueda").value;

    if (nombreCliente.length === 0) {
        cargarClientes();
    } else {
        fetch(`http://localhost:5121/api/Clientes/Obtener/${nombreCliente}`, {
            headers: {
                "Content-Type": "application/json",
               
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.mensaje === "OK") {
                    mostrarBusqueda(data.response);
                } else {
                    document.getElementById("tbodyClientes").innerHTML = "<tr><td colspan='5'>Cliente no encontrado</td></tr>";
                }
            })
            .catch(error => {
                console.error("Error al obtener los clientes filtrados:", error);
            });
    }
}
function cargarFormularioEditar() {
    if (!ClienteSeleccionado) {
        Swal.fire({
            icon: 'warning',
            title: 'Seleccione un cliente',
            text: 'Por favor, seleccione un cliente para editar.',
        });
        return;
    }

    document.getElementById('id').value = ClienteSeleccionado.idCliente;
    document.getElementById('nombre').value = ClienteSeleccionado.nombreCliente;
    document.getElementById('cedula').value = ClienteSeleccionado.cedulaCliente;
    document.getElementById('telefono').value = ClienteSeleccionado.telefonoCliente;
    document.getElementById('direccion').value = ClienteSeleccionado.direccionCliente;
    document.getElementById('cbcliente').value = ClienteSeleccionado.tipoCliente;

    $('#modalFormulario').modal('show');
}
function mostrarBusqueda(clientes) {
    const tabla = document.getElementById('tablaClientes').getElementsByTagName('tbody')[0];
    tabla.innerHTML = ''; 

    clientes.forEach(cliente => {
        const fila = tabla.insertRow();

        fila.insertCell(0).innerHTML = cliente.idCliente;
        fila.insertCell(1).innerHTML = cliente.nombreCliente;
        fila.insertCell(2).innerHTML = cliente.cedulaCliente;
        fila.insertCell(3).innerHTML = cliente.telefonoCliente;
        fila.insertCell(4).innerHTML = cliente.direccionCliente;
        fila.insertCell(5).innerHTML = cliente.tipoCliente;

        fila.onclick = function () {
            seleccionarFila(fila, cliente);
        };
    });
}
function ValidarCampos() {
    const campos = ['nombre', 'cedula', 'telefono', 'cbcliente', 'direccion'];
    const camposVacios = campos.some(campo => {
       
        const value = document.getElementById(campo).value;
        return !value || !value.trim();  
    });

    if (camposVacios) {
        Swal.fire({
            icon: 'error',
            title: 'Campos vacíos',
            text: 'Por favor, rellene todos los campos.',
        });
        return false;
    }

 
    const cedula = document.getElementById('cedula').value.trim();
    const cedulaRegex = /^[0-9]{13}[a-zA-Z]$/;
    if (!cedulaRegex.test(cedula)) {
        Swal.fire({
            icon: 'error',
            title: 'Cédula inválida',
            text: 'La cédula debe tener el formato 0000000000000A (13 números y una letra al final).',
        });
        return false;
    }

    const telefono = document.getElementById('telefono').value;
    if (telefono && telefono.trim) {
        const telefonoTrimmed = telefono.trim();
        const telefonoRegex = /^[0-9]{8}$/;
        if (!telefonoRegex.test(telefonoTrimmed)) {
            Swal.fire({
                icon: 'error',
                title: 'Teléfono inválido',
                text: 'El teléfono debe contener exactamente 8 números.',
            });
            return false;
        }
    } else {

        Swal.fire({
            icon: 'error',
            title: 'Teléfono inválido',
            text: 'El teléfono no es válido.',
        });
        return false;
    }

    return true;
}

function limpiarCampos() {
    document.getElementById('id').value = '';
    document.getElementById('nombre').value = '';
    document.getElementById('cedula').value = '';
    document.getElementById('telefono').value = '';
    document.getElementById('cbcliente').value = '';
    document.getElementById('direccion').value = '';
}
