
document.addEventListener("DOMContentLoaded", function () {
   
    cargarProductos();
    cargarCategorias();
    cargarMarcas();
});

const btnGuardar = document.getElementById('btnGuardar');
const btnEditar = document.getElementById('btneditar');
const btnEliminar = document.getElementById('btneliminar');

btnGuardar.addEventListener('click', guardarProducto);
btnEditar.addEventListener('click', cargarFormularioEditar);
btnEliminar.addEventListener('click', eliminarProducto);


let productoSeleccionado = null;
function validarProductoUnico(nombreProducto, idMarca) {
    return fetch('http://localhost:5121/api/Productos/Lista/Lista', {
        headers: {
            'Content-Type': 'application/json',
        },
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error al obtener la lista de productos');
            }
            return response.json();
        })
        .then(data => {
            const productos = data.response;

           
            return productos.some(producto =>
                producto.nombre.toLowerCase() === nombreProducto.toLowerCase() &&
                producto.idMarca === idMarca
            );
        })
        .catch(error => {
            console.error('Error en la petición:', error);
            return true;
        });
}
function guardarProducto() {
    const idProducto = parseInt(document.getElementById('id').value);
    const nombreProducto = document.getElementById('nombre').value.trim();
    const stock = parseInt(document.getElementById('stock').value);
    const idCategoria = parseInt(document.getElementById('categoria').value);
    const idMarca = parseInt(document.getElementById('marca').value);
    const precio = parseFloat(document.getElementById('precio').value);
    const descripcion = document.getElementById('descripcion').value.trim();

   
    if (!ValidarCampos()) return;

    
    validarProductoUnico(nombreProducto, idMarca)
        .then(existe => {
            if (existe) {
                Swal.fire({
                    icon: 'error',
                    title: 'Producto Duplicado',
                    text: 'Ya existe un producto con el mismo nombre y marca.',
                });
                return; 
            }

            const producto = {
                IdProducto: idProducto || 0,
                nombre: nombreProducto,
                Stock: stock,
                IdCategoria: idCategoria,
                IdMarca: idMarca,
                Precio: precio,
                Descripcion: descripcion
            };

          
            const url = idProducto ? 'http://localhost:5121/api/Productos/Editar/Editar' : 'http://localhost:5121/api/Productos/Guardar/Guardar';
            const method = idProducto ? 'PUT' : 'POST';

            fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(producto),
            })
                .then(response => response.json())
                .then(data => {
                    if ((idProducto && data.mensaje === "Editado") || (!idProducto && data.mensaje === "OK")) {
                        Swal.fire({
                            title: idProducto ? "Producto Editado" : "Producto Guardado",
                            text: "El producto ha sido guardado correctamente.",
                            icon: "success",
                        });
                        limpiarCampos();
                        $('#modalFormulario').modal('hide');
                        cargarProductos();
                    } else {
                        console.error(data.mensaje);
                    }
                })
                .catch(error => console.error('Error:', error));
        })
        .catch(error => {
            console.error('Error en la validación de duplicado:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Hubo un problema al validar el producto.',
            });
        });
}
function cargarProductos() {
    fetch('http://localhost:5121/api/Productos/Lista/Lista', {  
        headers: {
            "Content-Type": "application/json",
          
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.mensaje === "OK") {
                const productos = data.response;
                const tabla = document.getElementById('tablaProductos').getElementsByTagName('tbody')[0];
                tabla.innerHTML = '';

                productos.forEach(producto => {
                    const fila = tabla.insertRow();
                    fila.insertCell(0).innerHTML = producto.idProducto;
                    fila.insertCell(1).innerHTML = producto.nombre;
                    fila.insertCell(2).innerHTML = producto.stock;
                    fila.insertCell(3).innerHTML = producto.idCategoria;
                    fila.insertCell(4).innerHTML = producto.idMarca;
                    fila.insertCell(5).innerHTML = producto.precio;
                    fila.insertCell(6).innerHTML = producto.descripcion;
                    fila.onclick = function () {
                        seleccionarFila(fila, producto);
                    };
                });
            } else {
                console.error('Mensaje del servidor:', data.mensaje);
            }
        })
        .catch(error => console.error('Error en la petición:', error));
}


function cargarFormularioEditar() {
    if (!productoSeleccionado) {
        Swal.fire({
            icon: 'warning',
            title: 'Seleccione un producto',
            text: 'Por favor, seleccione un producto para continuar.',
        });
        return;
    }

    var modal = new bootstrap.Modal(document.getElementById('modalFormulario'));
    modal.show();

    document.getElementById('id').value = productoSeleccionado.idProducto;
    document.getElementById('nombre').value = productoSeleccionado.nombre;
    document.getElementById('stock').value = productoSeleccionado.stock;
    document.getElementById('categoria').value = productoSeleccionado.idCategoría;
    document.getElementById('marca').value = productoSeleccionado.idMarca;
    document.getElementById('precio').value = productoSeleccionado.precio;
    document.getElementById('descripcion').value = productoSeleccionado.descripcion;
}

function eliminarProducto() {
    const idProducto = productoSeleccionado ? productoSeleccionado.idProducto : null;

    if (!idProducto) {
        Swal.fire({
            icon: 'warning',
            title: 'Seleccione un producto',
            text: 'Por favor, seleccione un producto para eliminar.',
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
            fetch(`http://localhost:5121/api/Productos/Eliminar/Eliminar/${idProducto}`, {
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
                            text: "El producto ha sido eliminado correctamente.",
                            icon: "success"
                        });
                        cargarProductos();
                        limpiarCampos();
                        productoSeleccionado = null;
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
                        text: 'Hubo un error al eliminar el producto.',
                    });
                    console.error('Error en la petición:', error);
                });
        }
    });
}

function buscarProducto() {
    const nombreProducto = document.getElementById("txtbusqueda").value;

    if (nombreProducto.length === 0) {
        cargarProductos();
    } else {
        fetch(`http://localhost:5121/api/Productos/Obtener/Obtener/${nombreProducto}`, {
            headers: {
                'Content-Type': "application/json",
              
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.mensaje === "OK") {
                    mostrarBusqueda(data.response);
                } else {
                    document.getElementById("tbodyProductos").innerHTML = "<tr><td colspan='5'>Productos no encontrados</td></tr>";
                }
            })
            .catch(error => {
                console.error("Error al obtener los productos filtrados:", error);
            });
    }
}
function mostrarBusqueda(productos) {
    const tabla = document.getElementById("tablaProductos").getElementsByTagName("tbody")[0];
    tabla.innerHTML = "";

    productos.forEach(producto => {
        const fila = tabla.insertRow();
        fila.insertCell(0).innerHTML = producto.idProducto;
        fila.insertCell(1).innerHTML = producto.nombre;
        fila.insertCell(2).innerHTML = producto.stock;
        fila.insertCell(3).innerHTML = producto.idCategoria;
        fila.insertCell(4).innerHTML = producto.idMarca;
        fila.insertCell(5).innerHTML = producto.precio;
        fila.insertCell(6).innerHTML = producto.descripcion;
        fila.onclick = function () {
            seleccionarFila(fila, producto);
        };
    });
}

function cargarCategorias() {
    fetch(`http://localhost:5121/api/Categorias/Lista`)
        .then(response => response.json())
        .then(data => {
            if (data.mensaje === "OK" && data.response) {
                const comboBox = document.getElementById('categoria');
                comboBox.innerHTML = '<option>Seleccione una Categoría</option>';
                console.log(data);
                data.response.forEach(categoria => {
                    let option = document.createElement('option');
                    option.value = categoria.idCategoría;
                    option.text = categoria.nombreCategoría;
                    comboBox.appendChild(option);
                });
            } else {
                console.error('Error al cargar las categorías');
            }
        })
        .catch(error => {
            console.error('Error en la solicitud de categorías:', error);
        });
}

function cargarMarcas() {
    fetch(`http://localhost:5121/api/Marcas/Lista`)
        .then(response => response.json())
        .then(data => {
            if (data.mensaje === "OK" && data.response) {
                const comboBox = document.getElementById('marca');
                comboBox.innerHTML = '<option>Seleccione una Marca</option>';
                console.log(data);

                data.response.forEach(marca => {
                    let option = document.createElement('option');
                    option.value = marca.idMarca;
                    option.text = marca.nombreMarca;
                    comboBox.appendChild(option);
                });
            } else {
                console.error('Error al cargar las marcas');
            }
        })
        .catch(error => {
            console.error('Error en la solicitud de marcas:', error);
        });
}

function seleccionarFila(fila, producto) {
    productoSeleccionado = producto;
    document.querySelectorAll('#tablaProductos tbody tr').forEach(row => row.classList.remove('selected'));
    fila.classList.add('selected');
}

function limpiarCampos() {
    document.querySelectorAll('#formularioProducto input, #formularioProducto select').forEach(input => {
        input.value = '';
    });
}

function ValidarCampos() {
    const campos = ['nombre', 'stock', 'categoria', 'marca', 'descripcion', 'precio'];
    const camposVacios = campos.some(campo => !document.getElementById(campo).value.trim());

    if (camposVacios) {
        alert("Por favor rellene todos los campos.");
        return false;
    }
    return true;
}
