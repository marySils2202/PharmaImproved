function loadSidebar() {
    fetch('sideBar.html', {
        headers: {
            'Content-Type': 'text/html'
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error de autenticación, sesión expirada o inválida.');
            }
            return response.text();
        })
        .then(data => {
            document.getElementById('menu-container').innerHTML = data;
            initializeSidebar();
            document.body.classList.add('page-transition-active');
        })
        .catch(error => {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message,
            });
            console.error('Error al cargar el sidebar:', error);
        });
}

document.addEventListener("DOMContentLoaded", function () {
    loadSidebar();
    
    const body = document.body;
    body.classList.add('page-transition-active');

    document.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', e => {
            const href = link.getAttribute('href');
            if (href && href[0] !== '#') {
                e.preventDefault();
                body.classList.remove('page-transition-active');
                setTimeout(() => {
                    window.location.href = href;
                }, 500);
            }
        });
    });
});

function initializeSidebar() {
    const sidebar = document.querySelector("#sidebar");
    const toggleButton = document.getElementById("open_btn");

    if (toggleButton && sidebar) {
       
        toggleButton.addEventListener("click", () => {
            sidebar.classList.toggle("open-sidebar");
            const icon = toggleButton.querySelector("i");
            icon.classList.toggle("fa-chevron-right");
            icon.classList.toggle("fa-chevron-left");
        });

      
        if (window.innerWidth < 768) {
            sidebar.classList.add("close");
        } else {
            sidebar.classList.remove("close");
        }
    }

    const cargoUsuario = localStorage.getItem('NombreCargo') || 'Rol';
    const nombreUsuario = localStorage.getItem('NombreEmpleado') || 'Usuario';

    console.log(nombreUsuario, cargoUsuario);

  
    if (nombreUsuario && cargoUsuario && cargoUsuario !== 'Rol') {
        document.getElementById('nombreUsuario').textContent = nombreUsuario;
        document.getElementById('rolUsuario').textContent = cargoUsuario;
        configurarMenu(cargoUsuario);
    } else {
      
        Swal.fire({
            icon: 'warning',
            title: 'Sesión inválida',
            text: 'Por favor, inicie sesión nuevamente.',
        }).then(() => {
            window.location.href = 'login.html';
        });
        return;
    }

   
    document.querySelectorAll('.submenu-toggle').forEach(item => {
        item.addEventListener('click', toggleSubmenu);
    });

  
    const cerrarSesionLink = document.getElementById('logout_btn');
    if (cerrarSesionLink) {
        cerrarSesionLink.addEventListener('click', function (event) {
            event.preventDefault(); 
            Swal.fire({
                title: '¿Estás seguro?',
                text: '¿Deseas cerrar sesión?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Sí, cerrar sesión',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                  
                    localStorage.clear();
                    Swal.fire({
                        icon: 'success',
                        title: 'Sesión cerrada',
                        text: 'Has cerrado sesión correctamente.',
                    }).then(() => {
                       
                        window.location.href = 'login.html';
                    });
                }
            });
        });
    } else {
        console.error("No se encontró el botón de cerrar sesión.");
    }

}

function configurarMenu(cargoUsuario) {
    console.log('Configurando menú para el cargo:', cargoUsuario);

    const permisosPorCargo = {
        "Administrador": ["inicio", "usuarios", "proveedores", "productos", "clientes", "ventas", "compras", "creditos", "abonos", "reportes"],
        "Vendedor": ["inicio", "clientes", "ventas", "creditos"],
        "Cajero": ["abonos"]
    };

    const permisosUsuario = permisosPorCargo[cargoUsuario];

    if (!permisosUsuario) {
        Swal.fire({
            icon: 'error',
            title: 'Sin permisos',
            text: 'No tienes permisos para acceder a este sistema.',
        }).then(() => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
        return;
    }

    const menusPermisos = {
        'inicio-option': 'inicio',
        'usuarios-option': 'usuarios',
        'proveedores-option': 'proveedores',
        'productos-option': 'productos',
        'clientes-option': 'clientes',
        'ventas-option': 'ventas',
        'compras-option': 'compras',
        'creditos-option': 'creditos',
        'abonos-option': 'abonos',
        'reportes-option': 'reportes'
    };

  
    for (const menuId in menusPermisos) {
        const permisoRequerido = menusPermisos[menuId];
        const menuElement = document.getElementById(menuId);

        if (menuElement) {
            if (!permisosUsuario.includes(permisoRequerido)) {
                menuElement.classList.add('disabled-link');
                menuElement.style.display = 'none';
            } else {
                menuElement.classList.remove('disabled-link');
                menuElement.style.display = '';
            }
        } else {
            console.warn('Elemento no encontrado:', menuId);
        }
    }
}

function toggleSubmenu(event) {
    const parentItem = event.target.closest('.side-item');
    if (parentItem) {
        parentItem.classList.toggle('submenu-open');
    }
}
