$(document).ready(function () {
    const apiUrl = 'http://localhost:5000/api';
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + localStorage.getItem('token')
    };
    let currentPage = 1;

    function loadHistorial(page = 1) {
        $.ajax({
            url: `${apiUrl}/historial_cambios?page=${page}&size=10`,
            method: 'GET',
            headers: headers,
            success: function (response) {
                const { items: historial, totalPages } = response;
                const historialContainer = $('#historialContainer');
                historialContainer.empty();
                historial.forEach(cambio => {
                    const cambioHtml = `
                        <div class="card mb-3">
                            <div class="card-body">
                                <h5 class="card-title">Cambio realizado por: ${cambio.email_usuario}</h5>
                                <p class="card-text"><strong>Fecha:</strong> ${moment(cambio.fecha_cambio).tz('America/Santiago').format('D/M/YYYY, h:mm:ss a')}</p>
                                <p class="card-text"><strong>Descripción:</strong> ${cambio.descripcion_cambio}</p>
                                <p class="card-text"><strong>Código Máquina:</strong> ${cambio.codigo_maquina || 'Desconocido'}</p>
                                <p class="card-text"><strong>Datos Anteriores:</strong> ${formatearDatos(cambio.datos_anteriores)}</p>
                                <p class="card-text"><strong>Datos Nuevos:</strong> ${formatearDatos(cambio.datos_nuevos)}</p>
                            </div>
                        </div>`;
                    historialContainer.append(cambioHtml);
                });

                // Paginación
                const paginationContainer = $('#paginationContainer');
                paginationContainer.empty();
                for (let i = 1; i <= totalPages; i++) {
                    const pageButton = `<button class="btn btn-primary ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
                    paginationContainer.append(pageButton);
                }

                $('.btn[data-page]').on('click', function () {
                    const page = $(this).data('page');
                    loadHistorial(page);
                });
            },
            error: function () {
                alert('Error al cargar el historial de cambios');
            }
        });
    }

    function formatearDatos(datos) {
        if (typeof datos === 'string') {
            datos = JSON.parse(datos);
        }

        if (!Array.isArray(datos)) {
            datos = [datos];
        }

        let resultado = '';
        datos.forEach(dato => {
            if (dato && dato.id_componente && dato.tasks) {
                resultado += `<p>Componente: ${dato.nombre}</p>`;
                resultado += '<ul>';
                dato.tasks.forEach(tarea => {
                    resultado += `<li>Tarea: ${tarea.nombre}</li>`;
                });
                resultado += '</ul>';
            } else if (dato && dato.id_componente) {
                resultado += `<p>Componente: ${dato.nombre}</p>`;
            } else if (dato && dato.id_tarea) {
                resultado += `<p>Tarea: ${dato.nombre}</p>`;
            }
        });

        return resultado || 'Sin cambios detallados';
    }

    loadHistorial(currentPage);
});
