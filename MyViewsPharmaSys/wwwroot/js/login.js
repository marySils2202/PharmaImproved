document.querySelector('.btnIniciarSesion').addEventListener('click', function (e) {
    e.preventDefault();

    let usuario = document.getElementById('txtUser').value.trim();
    let contraseña = document.getElementById('txtContraseña').value.trim();

    if (!usuario) {
        Swal.fire({
            icon: 'warning',
            title: 'Advertencia',
            text: 'El usuario no puede estar vacío',
        });
        return;
    }

    if (!contraseña) {
        Swal.fire({
            icon: 'warning',
            title: 'Advertencia',
            text: 'La contraseña no puede estar vacía',
        });
        return;
    }

    fetch('http://localhost:5121/api/Employees/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            User: usuario,
            Password: contraseña
        })
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else {
                throw new Error('Credenciales incorrectas');
            }
        })
        .then(data => {
           
            console.log("Respuesta completa de la API:", data);

            if (data && data.idEmpleado && data.nombreEmpleado && data.nombreCargo) {
                console.log("Datos recibidos:", data);
                localStorage.setItem('IdEmpleado', data.idEmpleado);
                localStorage.setItem('NombreEmpleado', data.nombreEmpleado);
                localStorage.setItem('NombreCargo', data.nombreCargo);

                Swal.fire({
                    icon: 'success',
                    title: `Bienvenido ${data.nombreEmpleado}`,
                    showConfirmButton: true,
                }).then(() => {
                    window.location.href = 'Menu.html';
                });
            } else {
                throw new Error('La respuesta de la API no contiene los datos necesarios.');
            }
        })
        .catch(error => {
            console.error("Error en la autenticación:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message,
            });
        });
});
