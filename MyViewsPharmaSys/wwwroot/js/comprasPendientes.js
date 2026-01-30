document.addEventListener("DOMContentLoaded", function () {
    cargarComprasPendientes();

    async function cargarComprasPendientes() {
        try {
            const response = await fetch("http://localhost:5121/api/Compras/ListaComprasPendientes");
            const data = await response.json();
            console.log(data);

            if (data.mensaje === "OK") {
                const compras = data.response;
                const tablaBody = document.getElementById("tablaBody");
                tablaBody.innerHTML = "";

                compras.forEach(compra => {
                    const fila = document.createElement("tr");
                    fila.innerHTML = `
                        <td>${compra.idCompra}</td>
                        <td>${compra.fechaCompra}</td>
                        <td>${compra.idProveedor}</td>
                        <td>${compra.totalCompra}</td>
                        <td>
                            <button class="btn-recibir" data-id="${compra.idCompra}">
                                <i class="fa-solid fa-check"></i>
                            </button>
                        </td>`;
                    tablaBody.appendChild(fila);
                });

                document.querySelectorAll(".btn-recibir").forEach(boton => {
                    boton.addEventListener("click", function () {
                        const idCompra = this.getAttribute("data-id");
                        recibirCompra(idCompra);
                    });
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error al cargar las compras pendientes.',
                });
            }
        } catch (error) {
            console.error("Error al cargar las compras pendientes:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'Error de conexión con el servidor.',
            });
        }
    }

    async function recibirCompra(idCompra) {
        try {
            const response = await fetch("http://localhost:5121/api/Compras/Editar", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    IdCompra: parseInt(idCompra),
                    Estado: "Recibido"
                }),
            });

            const data = await response.json();

            if (response.ok && data.mensaje === "Editado") {
                Swal.fire({
                    icon: 'success',
                    title: 'Compra recibida',
                    text: `La compra con ID ${idCompra} ha sido marcada como Recibida.`,
                });
                cargarComprasPendientes();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: `Error al actualizar el estado: ${data.mensaje}`,
                });
            }
        } catch (error) {
            console.error("Error al actualizar el estado:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'Error de conexión con el servidor.',
            });
        }
    }
});
