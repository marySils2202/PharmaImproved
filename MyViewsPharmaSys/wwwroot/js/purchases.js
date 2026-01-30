document.addEventListener("DOMContentLoaded", async function () {
    try {
        const fecha = document.getElementById('fecha');
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const formato = `${year}-${month}-${day}`;
        fecha.value = formato;
        fecha.setAttribute('min', formato);
        fecha.setAttribute('max', formato);
        await cargarUltimoIdCompra();
        await cargarProductos();
    } catch (error) {
        console.error('Error al inicializar el módulo:', error);
    }
});

fetch('sideBar.html', {
    headers: {
        "Content-Type": "application/json",
    }
})
    .then(response => response.ok ? response.text() : Promise.reject(new Error("No autorizado o problema de conexión")))
    .then(data => {
        document.getElementById('sidebarContainer').innerHTML = data;
        initializeSidebar();
    })
    .catch(error => console.error('Error al cargar la barra lateral:', error));

const btnGuardar = document.getElementById('btnGuardar');
btnGuardar.addEventListener('click', (e) => {
    e.preventDefault();
    if (!validarFormulario()) {
        return;
    }
    guardarCompra();
});

function validarFormulario() {
    const numeroVenta = document.getElementById('numeroVenta').value.trim();
    const idProveedor = document.getElementById('inputproveedor').getAttribute('data-id');
    const telefono = document.getElementById('telefono').value.trim();
    const fechaCompra = document.getElementById('fecha').value.trim();

    if (!numeroVenta) {
        Swal.fire('Error', 'El número de compra es obligatorio.', 'error');
        return false;
    }
    if (!idProveedor) {
        Swal.fire('Error', 'Debe seleccionar un proveedor.', 'error');
        return false;
    }
    const telefonoRegex = /^[0-9]{8}$/;
    if (!telefonoRegex.test(telefono)) {
        Swal.fire('Error', 'El número de teléfono debe tener 8 dígitos.', 'error');
        return false;
    }
    if (!fechaCompra) {
        Swal.fire('Error', 'Debe seleccionar una fecha.', 'error');
        return false;
    }
    if (document.querySelector('table tbody').children.length === 0) {
        Swal.fire('Error', 'Debe agregar al menos un producto.', 'error');
        return false;
    }

    return true;
}

function guardarCompra() {
    const idProveedor = parseInt(document.getElementById('inputproveedor').getAttribute('data-id'));
    const fechaCompra = document.getElementById('fecha').value;
    const TotalCompra = parseFloat(document.getElementById('total').value);
    const idCompra = parseInt(document.getElementById('numeroVenta').value);

    if (!idProveedor) {
        Swal.fire('Error', 'Debe seleccionar un proveedor válido.', 'error');
        return;
    }

    const compra = {
        idProveedor: idProveedor,
        fechaCompra: fechaCompra,
        totalCompra: TotalCompra,
        Estado: "Pendiente"
    };

    fetch('http://localhost:5121/api/Compras/Guardar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(compra),
    })
        .then(response => response.json())
        .then(data => {
            if (data && idCompra) {
                guardarDetalles(idCompra);
                Swal.fire({
                    icon: 'success',
                    title: 'Éxito',
                    text: 'La venta se guardó correctamente.',
                }).then(() => limpiarTablaYCampos());
            } else {
                Swal.fire('Error', 'No se pudo guardar la compra.', 'error');
            }
        })
        .catch(error => Swal.fire('Error', 'Error al guardar la compra.', 'error'));
}

function limpiarTablaYCampos() {
    
    const tabla = document.querySelector('table tbody');
    while (tabla.firstChild) {
        tabla.removeChild(tabla.firstChild);
    }

    
    document.querySelectorAll('#formularioCompra input, #formularioCompra select').forEach(input => {
        input.value = '';
    });

  
    document.getElementById('subtotal').value = 'C$ 0.00';
    document.getElementById('iva').value = 'C$ 0.00';
    document.getElementById('total').value = '0.00';
}

async function cargarUltimoIdCompra() {
    try {
        const response = await fetch('http://localhost:5121/api/Compras/ObtenerUltimoIdCompra');
        const data = await response.json();
        if (response.ok && data.idCompra) {
            const nuevoIdCompra = data.idCompra + 1;
            document.getElementById('numeroVenta').value = nuevoIdCompra;
        } else {
            console.error('No se pudo obtener el número de compra.');
        }
    } catch (error) {
        console.error('Error al obtener el IdCompra:', error);
    }
}

async function cargarProductos() {
    try {
        const response = await fetch('http://localhost:5121/api/Productos/ListaTodos/ListaTodos');
        if (!response.ok) throw new Error('Error en la respuesta de la API de productos');

        const data = await response.json();
        if (data.mensaje === "OK" && data.response) {
            let productos = data.response;
            let comboBox = document.getElementById('producto');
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



document.getElementById('producto').addEventListener('change', function () {
    const selectedOption = this.options[this.selectedIndex];
    const precio = selectedOption.getAttribute('data-precio');
    const descripcion = selectedOption.getAttribute('data-descripcion');

    document.getElementById('precio').value = precio || '';
    document.getElementById('descripcion').value = descripcion || '';
});

const btnAgregar = document.getElementById('btnAgregar');
btnAgregar.addEventListener('click', (e) => {
    e.preventDefault();
    agregarProductoATabla();
});

function agregarProductoATabla() {
    const productoSelect = document.getElementById('producto');
    const idProducto = productoSelect.value;
    const nombreProducto = productoSelect.options[productoSelect.selectedIndex].text;
    const cantidadCompra = parseInt(document.getElementById('cantidad').value, 10);
    const precioCompra = parseFloat(document.getElementById('precio').value);

    const subtotalCompra = (cantidadCompra > 0 && !isNaN(precioCompra)) ? (cantidadCompra * precioCompra) : 0;

    
    if (!idProducto || !nombreProducto || isNaN(cantidadCompra) || isNaN(precioCompra) || cantidadCompra <= 0 || precioCompra <= 0) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Debe seleccionar un producto y completar la cantidad y precio válidos.',
        });
        return;
    }

    const tabla = document.querySelector('table tbody');
    const fila = document.createElement('tr');
    fila.setAttribute('data-id-producto', idProducto);
    fila.innerHTML = `
        <td>${nombreProducto}</td>   
        <td>${cantidadCompra}</td>
        <td>C$ ${precioCompra.toFixed(2)}</td>
        <td>C$ ${subtotalCompra.toFixed(2)}</td>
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

   
    document.getElementById('cantidad').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('producto').selectedIndex = 0;

   
    actualizarTotales();

   
    Swal.fire({
        icon: 'success',
        title: 'Producto agregado',
        text: `El producto "${nombreProducto}" se ha agregado correctamente.`,
    });
}

function editarFila(btn) {
    const fila = btn.closest('tr');
    const columnas = fila.children;

    const nombreProducto = columnas[0].innerText;
    const cantidadCompra = columnas[1].innerText;
    const precioCompra = columnas[2].innerText.replace('C$', '').trim();

    document.getElementById('producto').value = fila.getAttribute('data-id-producto');
    document.getElementById('cantidad').value = cantidadCompra;
    document.getElementById('precio').value = precioCompra;

    fila.remove(); 
    actualizarTotales();
}
function actualizarTotales() {
    const filas = document.querySelectorAll('#tablaProductos tr');
    let subtotalGeneral = 0;

    
    filas.forEach(fila => {
        const subtotalCompra = parseFloat(fila.children[3].innerText.replace('C$', '').trim());
        subtotalGeneral += subtotalCompra;
    });

   
    const iva = subtotalGeneral * 0.15;
    const totalGeneral = subtotalGeneral + iva;

    
    document.getElementById('subtotal').value = `C$ ${subtotalGeneral.toFixed(2)}`;
    document.getElementById('iva').value = `C$ ${iva.toFixed(2)}`;
    document.getElementById('total').value = totalGeneral.toFixed(2);
}

function eliminarFila(btn) {
    const fila = btn.closest('tr');
    fila.remove();
    actualizarTotales(); 
}

function guardarDetalles(idCompra)
{
    const filas = document.querySelectorAll('#tablaProductos tr');
    const detallesCompra = [];

    filas.forEach(fila => {
        const idProducto = parseInt(fila.getAttribute('data-id-producto'));
        if (!idProducto) {
            console.error('No se encontró el ID del producto en la fila:', fila);
            return;
        }

        const columnas = fila.children;
        const cantidadCompra = parseInt(columnas[1].innerText, 10);
        const precioCompra = parseFloat(columnas[2].innerText.replace('C$', '').trim());
        const subtotalCompra = parseFloat(columnas[3].innerText.replace('C$', '').trim());

        if (isNaN(cantidadCompra) || isNaN(precioCompra) || isNaN(subtotalCompra) || cantidadCompra <= 0 || precioCompra <= 0) {
            console.error('Datos inválidos en la fila:', fila);
            return;
        }
        
        const detalle = {
            "IdCompra": idCompra, 
            "IdProducto": idProducto,
            "CantidadCompra": cantidadCompra,
            "PrecioCompra": precioCompra,
            "SubtotalCompra": subtotalCompra
        };
        console.log(detalle);
        fetch('http://localhost:5121/api/CompraDetalle/Guardar', {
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
                limpiarCampos();
                Swal.fire({
                    icon: 'success',
                    title: 'Éxito',
                    text: 'La venta se guardó correctamente.',
                })
               
            })
            .catch(error => {
                console.error('Error al guardar los detalles:', error);
            });
    });     

};
function limpiarCampos() {
    document.querySelectorAll('#formularioCompra input, #formularioCompra select').forEach(input => {
        input.value = '';
    });
}