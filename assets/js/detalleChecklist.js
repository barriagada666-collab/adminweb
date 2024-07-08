document.addEventListener("DOMContentLoaded", function() {
    const baseUrl = 'http://localhost:5000/api';
    const selectedChecklistId = localStorage.getItem('selectedChecklistId');

    if (!selectedChecklistId) {
        alert('No se ha seleccionado ningún checklist.');
        window.location.href = 'adminChecklist.html';
        return;
    }

    async function fetchChecklistDetails(id) {
        try {
            const response = await fetch(`${baseUrl}/checklists_realizados/${id}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('token')
                }
            });

            if (!response.ok) {
                throw new Error('Error al obtener los detalles del checklist');
            }

            const checklist = await response.json();
            displayChecklistDetails(checklist);
        } catch (error) {
            console.error('Error al cargar los detalles del checklist:', error);
            alert('Error al cargar los detalles del checklist');
        }
    }

    function displayChecklistDetails(checklist) {
        const detailsContainer = document.getElementById('checklist-details');
        detailsContainer.innerHTML = `
            <p><strong>Usuario:</strong> ${checklist.usuario}</p>
            <p><strong>Código Interno:</strong> ${checklist.codigo_interno}</p>
            <p><strong>Faena:</strong> ${checklist.faena}</p>
            <p><strong>Fecha:</strong> ${new Date(checklist.fecha_realizacion).toLocaleString()}</p>
            <p><strong>Comentarios:</strong> ${checklist.comentarios}</p>
            <h5>Componentes:</h5>
            ${checklist.tareas.map(tarea => `
                <div>
                    <p><strong>Componente:</strong> ${tarea.id_tarea}</p>
                    <p><strong>Estado:</strong> ${tarea.status}</p>
                    <p><strong>Comentarios:</strong> ${tarea.comment}</p>
                </div>
            `).join('')}
        `;
    }

    window.goBack = function() {
        window.location.href = 'adminChecklist.html';
    };

    fetchChecklistDetails(selectedChecklistId);
});
