
document.addEventListener("DOMContentLoaded", function () {
   
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const formato = `${year}-${month}-${day}`;
    inputFecha.value = formato;
    inputFecha.setAttribute('min', formato);
    inputFecha.setAttribute('max', formato);
});


const btnBuscar = document.getElementById('btnBuscar');
const inputClienteNombre = document.getElementById('nombreCliente');
const inputMontoAbono = document.getElementById('Monto');
const tablaDetallesCredito = document.querySelector('table tbody');
const inputFecha = document.getElementById('fecha');
const btnAbono = document.getElementById('btnAgregar');

let idControlCredito = null;
let totalVenta = 0;

btnAbono.addEventListener('click', async () => await agregarAbono());


btnBuscar.addEventListener('click', async () => {
    const IdCredito = parseInt(document.getElementById('buscarcredito').value);
    if (isNaN(IdCredito)) {
        Swal.fire({
            icon: 'error',
            title: 'ID de Crédito inválido',
            text: 'Por favor ingrese un ID de crédito válido.',
            confirmButtonText: 'OK'
        });
        return;
    }

    const credito = await cargarCreditos(IdCredito);
    if (credito) {
        console.log(credito);
        if (credito.idVenta) {
            await cargarDetallesControlCredito(credito.idVenta);
        } else {
            console.warn('IdVenta no encontrado en el objeto crédito');
        }
    } else {
        console.warn('Crédito no encontrado o error en la función cargarCreditos');
    }
});

async function cargarCreditos(IdCredito) {
  


    try {
        const response = await fetch(`http://localhost:5121/api/Credito/Obtener/${IdCredito}`, {
            headers: {
               
            }
        });
        if (!response.ok) throw new Error('Error en la respuesta de la API de Créditos');

        const data = await response.json();
        if (data.mensaje === "OK" && data.response) {
            const credito = data.response;
            totalVenta = credito.totalVenta;
            const IdCliente = credito.idCliente;
            await cargarCliente(IdCliente);

            Swal.fire({
                icon: 'success',
                title: 'Crédito encontrado exitosamente',
                confirmButtonText: 'OK'
            });
            return credito;
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se encontró el crédito con el ID especificado.',
                confirmButtonText: 'OK'
            });
            return null;
        }
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Hubo un problema al comunicarse con la API.',
            confirmButtonText: 'OK'
        });
        return null;
    }
}


async function cargarCliente(IdCliente) {
    try {
        const response = await fetch(`http://localhost:5121/api/Clientes/Obtener/${IdCliente}`);
        if (!response.ok) throw new Error('Error en la respuesta de la API de Clientes');

        const data = await response.json();
        if (data.mensaje === "OK" && data.response) {
            inputClienteNombre.value = data.response.nombreCliente;
        } else {
            Swal.fire({
                title: 'Error',
                text: 'No se encontró el cliente.',
                icon: 'error',
                confirmButtonText: 'Aceptar'
            });
        }
    } catch (error) {
        Swal.fire({
            title: 'Error',
            text: 'Hubo un problema al obtener la información del cliente.',
            icon: 'error',
            confirmButtonText: 'Aceptar'
        });
    }
}

async function cargarDetallesControlCredito(IdVenta) {
    try {
        const response = await fetch('http://localhost:5121/api/ControlCredito/Lista');
        if (!response.ok) throw new Error('Error en la respuesta de la API de Control de Crédito');

        const data = await response.json();
        console.log(data);
        if (data.mensaje === "OK" && data.response) {
            const controlesCredito = data.response.filter(control => control.idVenta === IdVenta);
            
            if (controlesCredito.length > 0) {
                const control = controlesCredito[0];
                console.log(control.idControlCrédito)
                idControlCredito = control.idControlCrédito;  
                
                inputMontoAbono.value = control.montoAbono;
                llenarTablaDetallesCredito(controlesCredito);

                Swal.fire({
                    icon: 'success',
                    title: 'Detalles de Control de Crédito obtenidos',
                    confirmButtonText: 'OK'
                });
            } else {
                Swal.fire({
                    icon: 'info',
                    title: 'Sin detalles',
                    text: 'No se encontraron detalles de control de crédito para este IdVenta.',
                    confirmButtonText: 'OK'
                });
            }
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se encontraron detalles del control de crédito.',
                confirmButtonText: 'OK'
            });
        }
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Hubo un problema al comunicarse con la API.',
            confirmButtonText: 'OK'
        });
    }
}

function llenarTablaDetallesCredito(controlesCredito) {
    tablaDetallesCredito.innerHTML = '';
    controlesCredito.forEach(control => {
        const saldo = totalVenta - control.montoAbono;
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${control.numeroAbono}</td>
            <td>${control.montoAbono}</td>
            <td>${control.fechaAbono}</td>
            <td>${saldo.toFixed(2)}</td>
        `;
        tablaDetallesCredito.appendChild(fila);
    });
}

async function agregarAbono() {
    const montoAbono = parseFloat(inputMontoAbono.value);
    const fechaAbono = inputFecha.value;
    const abono = {
        IdControlCrédito: idControlCredito,
        MontoAbono: montoAbono,
        FechaAbono: fechaAbono,
        Estado: 'Pagado'
    };

    try {
        const response = await fetch('http://localhost:5121/api/ControlCredito/ActualizarAbono', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                       },
            body: JSON.stringify(abono)
        });

        if (response.ok) {
            const saldoRestante = totalVenta - montoAbono;
            Swal.fire({
                icon: 'success',
                title: 'Abono actualizado',
                text: `El abono y el estado han sido actualizados. Saldo restante: ${saldoRestante.toFixed(2)}`,
                confirmButtonText: 'Aceptar'
            }).then(() => {
                limpiarCampos();
            });
        } else {
            const data = await response.json();
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: data.mensaje || 'Ocurrió un error al actualizar el abono.',
                confirmButtonText: 'Aceptar'
            });
        }
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo conectar con el servidor.',
            confirmButtonText: 'Aceptar'
        });
    }
}

function limpiarCampos() {
    inputMontoAbono.value = '';
    inputClienteNombre.value = '';
    inputFecha.value = '';
    tablaDetallesCredito.innerHTML = '';
    idControlCredito = null;
    totalVenta = 0;
}
