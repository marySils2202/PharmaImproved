

document.addEventListener("DOMContentLoaded", function () {
   

    const btnGuardar = document.getElementById('btnGuardar');
    const btnEditar = document.getElementById('btneditar');
    const btnEliminar = document.getElementById('btneliminar');

    if (btnGuardar) btnGuardar.addEventListener('click', guardarProveedor);
    if (btnEditar) btnEditar.addEventListener('click', cargarFormularioEditar);
    if (btnEliminar) btnEliminar.addEventListener('click', eliminarProveedor);

    cargarProveedores();
});


let proveedorSeleccionado = null;

function guardarProveedor() {
    const idProveedor = document.getElementById('id').value;
    const nombreProveedor = document.getElementById('empresa').value;
    const emailProveedor = document.getElementById('email').value;
    const telefonoProveedor = document.getElementById('telefono').value;
    const ruc = document.getElementById('ruc').value;
    const direccionProveedor = document.getElementById('direccion').value;

    const proveedor = {
        IdProveedor: idProveedor ? parseInt(idProveedor) : 0,
        NombreProveedor: nombreProveedor,
        EmailProveedor: emailProveedor,
        TelefonoProveedor: telefonoProveedor,
        RUC: ruc,
        DireccionProveedor: direccionProveedor
    };

    if (!ValidarCampos()) return;  
    validarDuplicados(proveedor).then(duplicado => {
        if (duplicado) {
            Swal.fire({
                title: "Datos duplicados",
                text: "Ya existe un proveedor con el mismo nombre, teléfono, email o RUC.",
                icon: "warning"
            });
        } else {
           
            const url = idProveedor
                ? 'http://localhost:5121/api/Proveedores/Editar'
                : 'http://localhost:5121/api/Proveedores/Guardar';
            const method = idProveedor ? 'PUT' : 'POST';

            fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(proveedor)
            })
                .then(response => response.json())
                .then(data => {
                    if (data.mensaje === "OK" || data.mensaje === "Editado") {
                        Swal.fire({
                            title: idProveedor ? "Proveedor Editado" : "Proveedor Guardado",
                            text: `El proveedor ha sido ${idProveedor ? 'editado' : 'guardado'} correctamente`,
                            icon: "success"
                        });
                        limpiarCampos();
                        $('#modalFormulario').modal('hide');
                        cargarProveedores();
                    } else {
                        console.error(data.mensaje);
                    }
                })
                .catch(error => console.error('Error:', error));
        }
    });
}
function buscarProveedor() {
    const nombreProveedor = document.getElementById("txtbusqueda").value;

    if (nombreProveedor.length === 0) {
        cargarProveedores();
    } else {
        fetch(`http://localhost:5121/api/Proveedores/Obtener/${nombreProveedor}`)
            .then(response => response.json())
                .then(data => {
                    if (data.mensaje === "OK") {
                        mostrarBusqueda(data.response);
                        const proveedor = data.response;
                        console.log(data.response)
                        const tabla = document.getElementById('tablaProveedores').getElementsByTagName('tbody')[0];

                        tabla.innerHTML = '';

                        proveedor.forEach(proveedor => {
                            const fila = tabla.insertRow();

                            fila.insertCell(0).innerHTML = proveedor.idProveedor;
                            fila.insertCell(1).innerHTML = proveedor.nombreProveedor;
                            fila.insertCell(2).innerHTML = proveedor.emailProveedor
                            fila.insertCell(3).innerHTML = proveedor.telefonoProveedor;
                            fila.insertCell(4).innerHTML = proveedor.ruc;
                            fila.insertCell(5).innerHTML = proveedor.direccionProveedor;
                            fila.onclick = function () {
                                seleccionarFila(fila, proveedor);
                            };
                        });

                    } else {
                        document.getElementById("tbodyProveedores").innerHTML = "<tr><td colspan='5'>Proveedores no encontrados</td></tr>";
                    }
                })
                .catch(error => {
                    console.error("Error al obtener los proveedores filtrados:", error);
                });
    }
}

function mostrarBusqueda(proveedores) {
    let tableBody = document.getElementById("tbodyProveedores");
    tableBody.innerHTML = "";

    proveedores.forEach(proveedor => {
        let row = `<tr>
            <td>${proveedor.idProveedor}</td>
            <td>${proveedor.nombreProveedor}</td>
            <td>${proveedor.emailProveedor}</td>
            <td>${proveedor.telefonoProveedor}</td>
            <td>${proveedor.ruc}</td>
            <td>${proveedor.direccionProveedor}</td>
        </tr>`;
        tableBody.innerHTML += row;
    });
}
function validarDuplicados(proveedor) {
    const url = `http://localhost:5121/api/Proveedores/ValidarDuplicados`;
    return fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proveedor)
    })
        .then(response => response.json())
        .then(data => data.existe) 
        .catch(error => {
            console.error('Error al validar duplicados:', error);
            return false;
        });
}

function cargarFormularioEditar() {
    if (!proveedorSeleccionado) {
        alert('Por favor, seleccione un proveedor de la tabla.');
        return;
    }

    var modal = new bootstrap.Modal(document.getElementById('modalFormulario'));
    modal.show();

    document.getElementById('id').value = proveedorSeleccionado.idProveedor;
    document.getElementById('empresa').value = proveedorSeleccionado.nombreProveedor;
    document.getElementById('email').value = proveedorSeleccionado.emailProveedor;
    document.getElementById('telefono').value = proveedorSeleccionado.telefonoProveedor;
    document.getElementById('ruc').value = proveedorSeleccionado.ruc;
    document.getElementById('direccion').value = proveedorSeleccionado.direccionProveedor;
}

function eliminarProveedor() {
    const idProveedor = proveedorSeleccionado ? proveedorSeleccionado.idProveedor : null;

    if (!idProveedor) {
        Swal.fire({
            icon: 'warning',
            title: 'Seleccione un proveedor',
            text: 'Por favor, seleccione un proveedor para eliminar.',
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
            fetch(`http://localhost:5121/api/Proveedores/Eliminar/${idProveedor}`, {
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
                            text: "El proveedor ha sido eliminado correctamente.",
                            icon: "success"
                        });
                        cargarProveedores();
                        limpiarCampos();
                        proveedorSeleccionado = null;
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
                        text: 'Hubo un error al eliminar el proveedor.',
                    });
                    console.error('Error en la petición:', error);
                });
        }
    });
}

function cargarProveedores() {
    fetch('http://localhost:5121/api/Proveedores/Lista', {
        headers: {
            "Content-Type": "application/json",
          
        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data.mensaje === "OK") {
                const tabla = document.getElementById('tablaProveedores').getElementsByTagName('tbody')[0];
                tabla.innerHTML = '';

                data.response.forEach(proveedor => {
                    const fila = tabla.insertRow();
                    fila.insertCell(0).innerHTML = proveedor.idProveedor;
                    fila.insertCell(1).innerHTML = proveedor.nombreProveedor;
                    fila.insertCell(2).innerHTML = proveedor.emailProveedor;
                    fila.insertCell(3).innerHTML = proveedor.telefonoProveedor;
                    fila.insertCell(4).innerHTML = proveedor.ruc;
                    fila.insertCell(5).innerHTML = proveedor.direccionProveedor;
                    fila.onclick = () => seleccionarFila(fila, proveedor);
                });
            } else {
                console.error('Mensaje del servidor:', data.mensaje);
            }
        })
        .catch(error => console.error('Error en la petición:', error));
}

function seleccionarFila(fila, proveedor) {
    document.querySelectorAll('#tablaProveedores tbody tr').forEach(f => f.classList.remove('seleccionada'));
    fila.classList.add('seleccionada');
    proveedorSeleccionado = proveedor;
}

function ValidarCampos() {
    const nombre = document.getElementById('empresa').value.trim();
    const email = document.getElementById('email').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const ruc = document.getElementById('ruc').value.trim();
    const direccion = document.getElementById('direccion').value.trim();

    if (!nombre || !email || !telefono || !direccion || !ruc) {
        Swal.fire({
            icon: 'error',
            title: 'Campos incompletos',
            text: 'Por favor, rellene todos los campos.',
        });
        return false;
    }

    const rucRegex = /^[0-9]{14}$/;
    if (!rucRegex.test(ruc)) {
        Swal.fire({
            icon: 'error',
            title: 'RUC inválido',
            text: 'El RUC debe contener exactamente 14 dígitos.',
        });
        return false;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|com\.ni)$/;
    if (!emailRegex.test(email)) {
        Swal.fire({
            icon: 'error',
            title: 'Correo inválido',
            text: 'Por favor, ingrese un correo electrónico válido que incluya "@" y termine en ".com" o ".com.ni".',
        });
        return false;
    }
   
    const telefonoRegex = /^[0-9]{8}$/;
    if (!telefonoRegex.test(telefono)) {
        Swal.fire({
            icon: 'error',
            title: 'Teléfono inválido',
            text: 'El teléfono debe contener exactamente 8 números.',
        });
        return false;
    }

    return true;
}

function limpiarCampos() {
    document.getElementById('id').value = '';
    document.getElementById('empresa').value = '';
    document.getElementById('email').value = '';
    document.getElementById('telefono').value = '';
    document.getElementById('ruc').value = '';
    document.getElementById('direccion').value = '';
}
