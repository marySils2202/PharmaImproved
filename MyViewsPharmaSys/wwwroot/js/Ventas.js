let subtotalGeneral = 0;
document.addEventListener("DOMContentLoaded", function () {
    const fecha = document.getElementById('fecha');
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const formato = `${year}-${month}-${day}`; 
    fecha.value = formato;
    fecha.setAttribute('min', formato);
    fecha.setAttribute('max', formato);

    cargarClientes();
    cargarUltimoIdVenta();
});
const btnAgregar = document.getElementById('btnAgregar');
btnAgregar.addEventListener('click', (e) => {
    e.preventDefault();
    agregarProductoATabla();
});

let employeeId = localStorage.getItem('IdEmpleado');
console.log(employeeId);

if (employeeId) {
    document.getElementById('nvendedor').value = employeeId;
} else {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se encontró el ID del empleado, por favor inicie sesión.'
    }).then(() => {
        window.location.href = 'login.html';
    });
}


let clientesData = [];

function cargarClientes() {
    fetch('http://localhost:5121/api/Clientes/Lista', {
        headers: {
            "Content-Type": "application/json",

        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data.mensaje === "OK" && data.response) {
                clientesData = data.response;
                const comboBox = document.getElementById('ncliente');
                comboBox.innerHTML = '<option>Seleccione un Cliente</option>';
                clientesData.forEach(cliente => {
                    const option = document.createElement('option');
                    option.value = cliente.idCliente;
                    option.text = cliente.nombreCliente;
                    comboBox.appendChild(option);
                });
                comboBox.addEventListener('change', mostrarTelefonoCliente);
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se encontró la lista de clientes en la respuesta.'
                });
            }
        })
        .catch(error => Swal.fire({
            icon: 'error',
            title: 'Error en la solicitud',
            text: 'Error al obtener los clientes: ' + error.message
        }));
}

function mostrarTelefonoCliente() {
    const clienteId = document.getElementById('ncliente').value;
    const telefonoInput = document.getElementById('telefono');
    const clienteSeleccionado = clientesData.find(cliente => cliente.idCliente == clienteId);

    if (clienteSeleccionado) {
        telefonoInput.value = clienteSeleccionado.telefonoCliente;
        telefonoInput.disabled = true;
    } else {
        telefonoInput.value = '';
    }
}

function cargarUltimoIdVenta() {
    fetch('http://localhost:5121/api/Ventas/ObtenerUltimoIdVenta', {
        headers: {
            "Content-Type": "application/json",

        }
    })
        .then(response => response.ok ? response.json() : Promise.reject(new Error("No autorizado o problema de conexión")))
        .then(data => {
            if (data && data.idVenta) {
                document.getElementById('numeroVenta').value = data.idVenta + 1;
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo obtener el número de venta.'
                });
            }
        })
        .catch(error => Swal.fire({
            icon: 'error',
            title: 'Error en la solicitud',
            text: 'Error al obtener el IdVenta: ' + error.message
        }));
}

function cargarProductos() {
    fetch('http://localhost:5121/api/Productos/Lista/Lista', {
        headers: {
            "Content-Type": "application/json",

        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("No autorizado o problema de conexión");
            }
            return response.json();
        })
        .then(data => mostrarData(data))
        .catch(error => Swal.fire({
            icon: 'error',
            title: 'Error en la solicitud',
            text: 'Error al obtener los productos: ' + error.message
        }));
}

document.getElementById('btnbuscarproducto').addEventListener('click', cargarProductos);


const mostrarData = (data) => {
    let body = '';
    try {
        data.response.forEach(producto => {
            body += `
    <tr data-id="${producto.idProducto}" data-nombre="${producto.nombre}" data-precio="${producto.precio}" data-descripcion="${producto.descripcion}">
        <td>${producto.idProducto}</td>
        <td>${producto.nombre}</td>
        <td>${producto.stock}</td>
        <td>${producto.precio.toFixed(2)}</td>
        <td>${producto.descripcion}</td>
    </tr>`;
        });
        document.getElementById('data').innerHTML = body;
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error al mostrar productos',
            text: 'Error al mostrar los productos: ' + error.message
        });
    }
};

document.getElementById('data').addEventListener('click', function (e) {
    const fila = e.target.closest('tr');
    if (fila) {
        const id = fila.getAttribute('data-id');
        const nombre = fila.getAttribute('data-nombre');
        const precio = fila.getAttribute('data-precio');
        const descripcion = fila.getAttribute('data-descripcion');

        document.getElementById('producto').value = nombre;
        document.getElementById('producto').setAttribute('data-id-producto', id);
        document.getElementById('precio').value = precio;
        document.getElementById('descripcion').value = descripcion;

        $('#modalFormulario').modal('hide');
    }
});

const btnGuardar = document.getElementById('btnGuardar');
btnGuardar.addEventListener('click', (e) => {
    e.preventDefault();
    if (!validarFormulario()) {
        return;
    }
    guardarVenta();
});
function agregarProductoATabla() {
    const idProducto = document.getElementById('producto').getAttribute('data-id-producto');
    const nombreProducto = document.getElementById('producto').value;
    const cantidadVenta = parseInt(document.getElementById('cantidad').value, 10);
    const precioVenta = parseFloat(document.getElementById('precio').value);

   
    if (cantidadVenta <= 0) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'La cantidad no puede ser negativa o cero.',
        });
        return;
    }

    if (!idProducto || isNaN(cantidadVenta) || isNaN(precioVenta)) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Debe seleccionar un producto y completar la cantidad y precio.',
        });
        return;
    }

    const tabla = document.querySelector('#tablaProductos tbody');
    const productoExistente = Array.from(tabla.querySelectorAll('tr')).find(fila =>
        fila.getAttribute('data-id-producto') === idProducto
    );

    if (productoExistente) {
        Swal.fire({
            icon: 'warning',
            title: 'Producto Duplicado',
            text: 'El producto ya está en la lista. Puede editarlo si necesita cambiar la cantidad.',
        });
        return;
    }

    fetch(`http://localhost:5121/api/Productos/Obtener/Obtener/${idProducto}`, {
        headers: {
            "Content-Type": "application/json",
        },
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Error al obtener el detalle del producto.");
            }
            return response.json();
        })
        .then(data => {
            const producto = data.response;

            if (!producto) {
                Swal.fire({
                    icon: 'error',
                    title: 'Producto no encontrado',
                    text: `No se encontró el producto con ID: ${idProducto}.`,
                });
                return;
            }

            if (cantidadVenta > producto.stock) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Stock insuficiente',
                    text: `Solo hay ${producto.stock} unidades disponibles del producto "${producto.nombre}".`,
                });
                return;
            }

            const subtotalVenta = cantidadVenta * precioVenta;
            const fila = document.createElement('tr');
            fila.setAttribute('data-id-producto', idProducto);
            fila.innerHTML = `
                <td>${nombreProducto}</td>
                <td>${cantidadVenta}</td>
                <td>C$ ${precioVenta.toFixed(2)}</td>
                <td>C$ ${subtotalVenta.toFixed(2)}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarFila(this)">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarFila(this)">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tabla.appendChild(fila);

            subtotalGeneral += subtotalVenta;
            actualizarTotales();

            limpiarCamposProducto();

           
            document.getElementById('ncliente').disabled = true;
            document.getElementById('telefono').disabled = true;
            document.getElementById('descripcion').disabled = true;
            document.getElementById('precio').disabled = true;
        })
        .catch(error => {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo verificar el stock: ' + error.message,
            });
        });
}

function editarFila(boton) {
    const fila = boton.parentNode.parentNode;
    const nombreProducto = fila.children[0].textContent;
    const cantidadVenta = fila.children[1].textContent;
    const precioVenta = fila.children[2].textContent.replace('C$ ', '');

    document.getElementById('producto').value = nombreProducto;
    document.getElementById('cantidad').value = cantidadVenta;
    document.getElementById('precio').value = precioVenta;

    subtotalGeneral -= parseFloat(fila.children[3].textContent.replace('C$ ', ''));
    fila.remove();
    actualizarTotales();
}


function limpiarCamposProducto() {
    document.getElementById('producto').value = '';
    document.getElementById('cantidad').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('descripcion').value = '';
}

function actualizarTotales() {
    const subtotalInput = document.getElementById('subtotal');
    const ivaInput = document.getElementById('ivaVenta');
    const totalInput = document.getElementById('totalVenta');

    const iva = subtotalGeneral * 0.15;
    const totalFactura = subtotalGeneral + iva;

    subtotalInput.value = subtotalGeneral.toFixed(2);
    ivaInput.value = iva.toFixed(2);
    totalInput.value = totalFactura.toFixed(2);
}

function eliminarFila(boton) {
    const fila = boton.parentNode.parentNode;
    const subtotalFila = parseFloat(fila.children[3].textContent.replace('C$ ', ''));
    subtotalGeneral -= subtotalFila;
    fila.remove();
    actualizarTotales();
}
function guardarDetalles(idVenta) {
    const filas = document.querySelectorAll('#tablaProd tr');
    const detallesCompra = [];

    filas.forEach((fila, index) => {
        console.log(`Procesando fila ${index + 1}:`, fila);
        const idProducto = fila.getAttribute('data-id-producto');
        if (!idProducto) {
            console.error(`No se encontró el ID del producto en la fila ${index + 1}:`, fila);
            return;
        }
        const columnas = fila.children;
        console.log('Columnas:', columnas);
        console.log(idProducto);
        const cantidadVendida = parseInt(columnas[1].innerText, 10);
        const precioVenta = parseFloat(columnas[2].innerText.replace('C$', '').trim());
        const subtotalVenta = parseFloat(cantidadVendida * precioVenta);

        if (isNaN(cantidadVendida) || isNaN(precioVenta) || isNaN(subtotalVenta) || cantidadVendida <= 0 || precioVenta <= 0) {
            console.error('Datos inválidos en la fila:', fila);
            return;
        }

        const detalle = {
            "IdVenta": idVenta,
            "IdProducto": idProducto,
            "CantidadVendida": cantidadVendida,
            "PrecioVenta": precioVenta,
            "SubtotalFactura": subtotalVenta
        };
        console.log(detalle);
        fetch('http://localhost:5121/api/DetalleVenta/Guardar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(detalle)
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error en la respuesta de la API al guardar detalles');
                }
                return response.json();
            })
            .then(data => {
                console.log('Detalles guardados exitosamente:', data);
                limpiarCamposProducto();
                Swal.fire({
                    icon: 'success',
                    title: 'Éxito',
                    text: 'La venta se guardó correctamente.',
                })
            })
            .catch(error => {
                console.error('Error al guardar el detalle:', detalle, error); 
            });
    });
}


function guardarVenta() {
    const tipo = "Contado";
    const idEmpleado = parseInt(document.getElementById('nvendedor').value);
    const idCliente = parseInt(document.getElementById('ncliente').value);
    const tipopago = document.getElementById('tipoPago').value;
    const fechaVenta = document.getElementById('fecha').value;
    const totalVenta = parseFloat(document.getElementById('totalVenta').value);
    const iva = parseFloat(document.getElementById('ivaVenta').value);
    const estado = "Activa";
    const idVenta = parseInt(document.getElementById('numeroVenta').value);

    if (!idCliente || !fechaVenta || !totalVenta || !tipo || !idEmpleado || !tipopago || !iva || !estado) {
        alert("Debe completar todos los campos antes de guardar la venta.");
        return;
    }
    console.log(idVenta);
    const venta = {
        tipoFactura: tipo,
        fechaVenta: fechaVenta,
        idCliente: idCliente,
        idEmpleado: idEmpleado,
        totalVenta: totalVenta,
        tipoPago: tipopago,
        iva: iva,
        estado: estado
    };
    console.log(venta);

    fetch('http://localhost:5121/api/Ventas/Guardar', {
        method: 'POST',
        body: JSON.stringify(venta),
        headers: {
            'Content-Type': 'application/json',
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error en la API: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            if (data && data.idVenta) {
                console.log('Venta guardada con ID:', data.idVenta);
                guardarDetalles(data.idVenta);
                imprimirVenta(data.idVenta);

                Swal.fire({
                    icon: 'success',
                    title: 'Éxito',
                    text: 'La venta se guardó correctamente.',
                }).then(() => {
                    limpiarFormularioYTabla();
                });
            }
        })
        .catch(error => {
            console.error('Error al guardar la venta:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo guardar la venta: ' + error.message,
            });
        });

    function imprimirVenta(idVenta) {
        fetch(`http://localhost:5121/api/Ventas/Facturas/Imprimir?IdVenta=${idVenta}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/pdf', 
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('No se pudo generar la factura');
                }
                return response.blob();
            })
            .then(blob => {
                const url = window.URL.createObjectURL(blob); 
                const a = document.createElement('a'); 
                a.style.display = 'none';
                a.href = url;
                a.download = `Factura_${idVenta}.pdf`; 
                document.body.appendChild(a);
                a.click(); 
                window.URL.revokeObjectURL(url); 
            })
            .catch(error => {
                console.error('Error al obtener la factura:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo generar la factura.',
                });
            });
    }

} function validarFormulario() {
    const numeroVenta = document.getElementById('numeroVenta').value.trim();
    const idCliente = document.getElementById('ncliente').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const fechaCompra = document.getElementById('fecha').value.trim();

    if (!numeroVenta || !idCliente || !fechaCompra) {
        Swal.fire("Error", "Todos los campos obligatorios deben estar completos.", "error");
        return false;
    }
    const telefonoRegex = /^[0-9]{8}$/;
    if (!telefonoRegex.test(telefono)) {
        Swal.fire("Error", "El número de teléfono debe tener 8 dígitos.", "error");
        return false;
    }
    if (document.querySelector('table tbody').children.length === 0) {
        Swal.fire("Error", "Debe agregar al menos un producto.", "error");
        return false;
    }
    return true;
}
function limpiarFormularioYTabla() {
    document.getElementById('numeroVenta').value = '';
    document.getElementById('ncliente').value = '';
    document.getElementById('telefono').value = '';
    document.getElementById('fecha').value = '';
    document.getElementById('subtotal').value = '';
    document.getElementById('ivaVenta').value = '';
    document.getElementById('totalVenta').value = '';
    document.querySelector('table tbody').innerHTML = '';
    document.getElementById('nvendedor').value = '';
    subtotalGeneral = 0;
    actualizarTotales();
}