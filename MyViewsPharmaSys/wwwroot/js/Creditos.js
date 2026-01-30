
let subtotalGeneral = 0;
document.addEventListener("DOMContentLoaded", async function () {

    try {
        const employeeId = localStorage.getItem('IdEmpleado');
        document.getElementById('nvendedor').value = employeeId;
        await cargarProductos();
        await cargarUltimoIdVenta();
    } catch (error) {
        console.error('Error al inicializar el módulo:', error);
    }

 
    const today = new Date().toISOString().split("T")[0];
    const fechaInput = document.getElementById('fecha');
    fechaInput.value = today;
    fechaInput.min = today;
    fechaInput.max = today;


    document.getElementById('numeroCredito').disabled = true;
    fechaInput.disabled = true;
});

const btnAgregar = document.getElementById('btnAgregar');
btnAgregar.addEventListener('click', (e) => {
    e.preventDefault();
    agregarProductoATabla();
});
const btnGuardar = document.getElementById('btnGuardar');
btnGuardar.addEventListener('click', (e) => {
    e.preventDefault();
    guardarVenta();
});
async function cargarUltimoIdVenta() {
    try {
        const response = await fetch('http://localhost:5121/api/Ventas/ObtenerUltimoIdVenta', {
            headers: {
                "Content-Type": "application/json",
                
            }
        });
        if (!response.ok) throw new Error("No autorizado o problema de conexión");

        const data = await response.json();
        console.log(data);
        if (data && data.idVenta) {
            document.getElementById('numeroCredito').value = data.idVenta + 1;
        } else {
            console.error('No se pudo obtener el número de compra.');
        }
    } catch (error) {
        console.error('Error al obtener el IdCompra:', error);
    }
}


function validarFormulario() {
    const numeroVenta = document.getElementById('numeroCredito').value.trim();
    const idCliente = document.getElementById('cliente').getAttribute('data-id');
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


async function cargarProductos() {
    try {
        const response = await fetch('http://localhost:5121/api/Productos/Lista/Lista', {
            headers: {
               
            }
        });
        if (!response.ok) throw new Error('Error en la respuesta de la API de productos');

        const data = await response.json();
        if (data.mensaje === "OK" && data.response) {
            let productos = data.response;
            let comboBox = document.getElementById('inputProducto');
            comboBox.innerHTML = '<option value="">Seleccione un producto</option>';

            productos.forEach(producto => {
                let option = document.createElement('option');
                option.value = producto.idProducto;
                option.text = producto.nombre;
                option.setAttribute('data-precio', producto.precio);
                option.setAttribute('data-descripcion', producto.descripcion);
                comboBox.appendChild(option);
            });
        } else {
            console.error('Error al cargar los productos.');
        }
    } catch (error) {
        console.error('Error en la solicitud de productos:', error);
    }
}


document.getElementById('inputProducto').addEventListener('change', function () {
    const selectedOption = this.options[this.selectedIndex];
    document.getElementById('precio').value = selectedOption.getAttribute('data-precio') || '';
    document.getElementById('descripcion').value = selectedOption.getAttribute('data-descripcion') || '';
});


function agregarProductoATabla() {
    const productoSelect = document.getElementById('inputProducto');
    const idProducto = productoSelect.value;
    const nombreProducto = productoSelect.options[productoSelect.selectedIndex].text;
    const cantidadCredito = parseInt(document.getElementById('cantidad').value, 10);
    const precioCredito = parseFloat(document.getElementById('precio').value);
    const subtotalCredito = (cantidadCredito > 0 && !isNaN(precioCredito)) ? (cantidadCredito * precioCredito) : 0;

    if (!idProducto || !nombreProducto || isNaN(cantidadCredito) || isNaN(precioCredito) || cantidadCredito <= 0 || precioCredito <= 0) {
        Swal.fire("Error", "Debe seleccionar un producto y completar la cantidad y precio válidos.", "error");
        return;
    }

    const tabla = document.querySelector('table tbody');
    const fila = document.createElement('tr');
    fila.setAttribute('data-id-producto', idProducto);
    fila.innerHTML = `
        <td>${nombreProducto}</td>   
        <td>${cantidadCredito}</td>
        <td>C$ ${precioCredito.toFixed(2)}</td>
        <td>C$ ${subtotalCredito.toFixed(2)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="eliminarFila(this)">Eliminar</button></td>
    `;
    tabla.appendChild(fila);

    subtotalGeneral += subtotalCredito;
    actualizarTotales();
}


function actualizarTotales() {
    const subtotalInput = document.getElementById('subtotal');
    const ivaInput = document.getElementById('iva');
    const totalInput = document.getElementById('total');
    const cuotaInput = document.getElementById('cuota');
    const plazoSeleccionado = parseInt(document.querySelector('input[name="plazoCredito"]:checked').value);

    const iva = subtotalGeneral * 0.15;
    const totalFactura = subtotalGeneral + iva;

 
    const cuota = calcularCuota(totalFactura, plazoSeleccionado);

   
    cuotaInput.value = cuota && !isNaN(cuota) ? cuota.toFixed(2) : "0.00";
    subtotalInput.value = subtotalGeneral.toFixed(2);
    ivaInput.value = iva.toFixed(2);
    totalInput.value = totalFactura.toFixed(2);
}



function eliminarFila(btn) {
    const fila = btn.closest('tr');
    fila.remove();

    const subtotalFila = parseFloat(fila.cells[3].textContent.replace('C$', '').trim());
    subtotalGeneral -= subtotalFila;
    actualizarTotales();
}


async function guardarVenta() {
    const idEmpleado = parseInt(document.getElementById('nvendedor').value);
    const idCliente = parseInt(document.getElementById('cliente').getAttribute('data-id'));
    const fechaVenta = document.getElementById('fecha').value;
    const totalVenta = parseFloat(document.getElementById('total').value);
    const iva = parseFloat(document.getElementById('iva').value);
    const plazoSeleccionado = parseInt(document.querySelector('input[name="plazoCredito"]:checked').value);

    if (!idCliente || !fechaVenta || !totalVenta || !idEmpleado || !iva) {
        Swal.fire("Error", "Debe completar todos los campos antes de guardar la venta.", "error");
        return;
    }

    const venta = {
        tipoFactura: "Crédito",
        fechaVenta: fechaVenta,
        idCliente: idCliente,
        idEmpleado: idEmpleado,
        totalVenta: totalVenta,
        tipoPago: "Efectivo",
        iva: iva,
        plazo: plazoSeleccionado,
        estado: "Pendiente"
    };

    try {
        const response = await fetch('http://localhost:5121/api/Ventas/Guardar', {
            method: 'POST',
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(venta)
        });

        const data = await response.json();
        if (data && data.mensaje === "OK") {
            Swal.fire("Éxito", "La venta ha sido guardada exitosamente.", "success");

           
            const cuota = calcularCuota(totalVenta, plazoSeleccionado);
            await guardarControlCredito(plazoSeleccionado, data.idVenta, fechaVenta, cuota);
            limpiarFormularioYTabla();
        }
    } catch (error) {
        console.error("Error al guardar la venta:", error);
        Swal.fire("Error", "Hubo un problema al guardar la venta.", "error");
    }
}


function calcularCuota(totalVenta, plazo) {
    if (isNaN(totalVenta) || totalVenta <= 0 || isNaN(plazo) || plazo < 1) {
        console.warn("Parámetros inválidos para calcular la cuota:", { totalVenta, plazo });
        return 0;
    }
    return plazo === 1 ? totalVenta : totalVenta / 2;
}

async function guardarControlCredito(plazo, idVenta, fechaVenta, cuota) {
    let abonos = [];

    const fechaInicial = new Date(fechaVenta);

    if (plazo === 1) {
      
        fechaInicial.setMonth(fechaInicial.getMonth() + 1);
        abonos.push({
            montoAbono: cuota,
            fechaAbono: fechaInicial.toISOString(),
            numeroAbono: 1,
            idVenta: idVenta,
            estado: "Pendiente"
        });
    } else if (plazo === 2) {
       
        const fechaAbono1 = new Date(fechaInicial);
        fechaAbono1.setDate(fechaInicial.getDate() + 15);
        abonos.push({
            montoAbono: cuota,
            fechaAbono: fechaAbono1.toISOString(),
            numeroAbono: 1,
            idVenta: idVenta,
            estado: "Pendiente"
        });

        const fechaAbono2 = new Date(fechaInicial);
        fechaAbono2.setDate(fechaInicial.getDate() + 30);
        abonos.push({
            montoAbono: cuota,
            fechaAbono: fechaAbono2.toISOString(),
            numeroAbono: 2,
            idVenta: idVenta,
            estado: "Pendiente"
        });
    }

   
    for (let abono of abonos) {
        try {
            const response = await fetch('http://localhost:5121/api/ControlCredito/Guardar', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(abono)
            });
            const data = await response.json();
            if (!(data && data.mensaje === "OK")) {
                console.error("Error al guardar el control de crédito:", data);
            }
        } catch (error) {
            console.error("Error al enviar el control de crédito:", error);
        }
    }
}

function limpiarFormularioYTabla() {
    document.getElementById('cliente').value = '';
    document.getElementById('inputProducto').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('cantidad').value = '';
    document.getElementById('descripcion').value = '';
    document.getElementById('telefono').value = '';
    document.getElementById('fecha').value = '';
    document.getElementById('subtotal').value = '';
    document.getElementById('iva').value = '';
    document.getElementById('total').value = '';
    document.querySelector('table tbody').innerHTML = '';
    subtotalGeneral = 0;
    actualizarTotales();
}
