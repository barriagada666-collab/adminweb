document.addEventListener("DOMContentLoaded", function() {
    const baseUrl = 'http://localhost:5000/api';
    const token = localStorage.getItem('token'); // Obtener el token del localStorage

    let componentsToDelete = [];  // Arreglo para componentes a eliminar
    let tasksToDelete = [];  // Arreglo para tareas a eliminar

    function showSpinner() {
        document.getElementById("spinner").style.display = "block";
    }

    function hideSpinner() {
        document.getElementById("spinner").style.display = "none";
    }

    async function searchMachine() {
        const codigoInterno = document.getElementById("codigoInterno").value.trim();
        if (!codigoInterno) {
            showError("Por favor, ingresa un código interno.");
            return;
        }
        showSpinner();
        try {
            const response = await fetch(`${baseUrl}/maquinas?codigo_interno=${codigoInterno}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Error en la respuesta del servidor');
            }

            const maquinas = await response.json();
            if (maquinas.length === 0) {
                showError("No se encontró la máquina.");
                return;
            }
            const maquina = maquinas[0];
            const checklistResponse = await fetch(`${baseUrl}/checklists?codigo_interno=${maquina.codigo_interno}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!checklistResponse.ok) {
                throw new Error('Error en la respuesta del servidor');
            }

            const checklists = await checklistResponse.json();
            if (checklists.length === 0) {
                showError("No se encontró el checklist.");
                return;
            }
            const checklist = checklists[0];

            // Log the checklist to verify tasks are included
            console.log('Checklist:', checklist);
            displayChecklist(checklist);
        } catch (error) {
            showError("Error al buscar la máquina.");
            console.error(error);
        } finally {
            hideSpinner();
        }
    }

    function displayChecklist(checklist) {
        document.getElementById("checklistForm").style.display = "block";
        document.getElementById("machineType").value = checklist.id_tipo_maquina || '';
        const componentsContainer = document.getElementById("components");
        componentsContainer.innerHTML = '';

        checklist.componentes.forEach((componente, index) => {
            const componentDiv = document.createElement("div");
            componentDiv.classList.add('mb-3');
            componentDiv.innerHTML = `
                <label for="component${index}" class="form-label">Componente:</label>
                <div class="input-group mb-2">
                    <input type="text" class="form-control" id="component${index}" data-id="${componente.id_componente}" value="${componente.nombre || ''}">
                    <button class="btn btn-danger" type="button" onclick="removeComponent(${index})"><i class="fas fa-trash-alt"></i></button>
                </div>
                <div id="tasks${index}">
                    ${componente.tasks.map((task, taskIndex) => `
                        <div class="input-group mb-2">
                            <input type="text" class="form-control" id="task${index}-${taskIndex}" data-id="${task.id_tarea}" value="${task.nombre || ''}">
                            <button class="btn btn-danger" type="button" onclick="removeTask(${index}, ${taskIndex})"><i class="fas fa-trash-alt"></i></button>
                        </div>
                    `).join('')}
                </div>
                <button type="button" class="btn btn-primary add-task-btn" onclick="addTask(${index})">Agregar Tarea</button>
            `;
            componentsContainer.appendChild(componentDiv);
        });
    }

    async function getChecklistId(codigoInterno) {
        try {
            const response = await fetch(`${baseUrl}/checklists?codigo_interno=${codigoInterno}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Error obteniendo el ID del checklist');
            }

            const data = await response.json();
            if (data.length === 0) {
                throw new Error('Checklist no encontrado');
            }

            return data[0].id_checklist;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function saveChanges() {
        const codigoInterno = document.getElementById("codigoInterno").value.trim();
        const machineType = document.getElementById("machineType").value;
        const components = [];
        const componentsContainer = document.getElementById("components");

        for (let i = 0; i < componentsContainer.children.length; i++) {
            const componentInput = document.getElementById(`component${i}`);
            if (!componentInput) continue;  // Si no hay un input para el componente, salta al siguiente

            const componentName = componentInput.value;
            const componentId = componentInput.getAttribute('data-id');  // Obtén el ID del componente
            if (!componentId) continue;  // Si no hay un ID, salta al siguiente

            const tasks = [];
            const tasksContainer = document.getElementById(`tasks${i}`);

            for (let j = 0; j < tasksContainer.children.length; j++) {
                const taskInput = tasksContainer.children[j].querySelector('input');
                if (!taskInput) continue;  // Si no hay un input para la tarea, salta al siguiente

                const taskId = taskInput.getAttribute('data-id');  // Obtén el ID de la tarea
                if (!taskId) continue;  // Si no hay un ID, salta al siguiente

                const taskName = taskInput.value;
                tasks.push({ nombre: taskName, id_tarea: parseInt(taskId, 10) || 0, id_componente: parseInt(componentId, 10) || 0 });
            }

            components.push({ nombre: componentName, id_componente: parseInt(componentId, 10) || 0, tasks: tasks });
        }

        const updatedChecklist = {
            id_tipo_maquina: machineType,
            componentes: components,
            components_to_delete: componentsToDelete,
            tasks_to_delete: tasksToDelete
        };

        showSpinner();
        try {
            const checklistId = await getChecklistId(codigoInterno);

            const response = await fetch(`${baseUrl}/edit_checklist/${checklistId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedChecklist)
            });

            if (!response.ok) {
                throw new Error('Error en la respuesta del servidor');
            }

            const result = await response.json();
            if (response.ok) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Checklist actualizado exitosamente.',
                    showConfirmButton: false,
                    timer: 1500
                }).then(() => {
                    window.location.href = '../pages/home.html';
                });
            } else {
                showError(result.error || "Error al actualizar el checklist.");
            }
        } catch (error) {
            showError("Error al actualizar el checklist.");
            console.error(error);
        } finally {
            hideSpinner();
        }
    }

    function addComponent() {
        const componentsContainer = document.getElementById("components");
        const index = componentsContainer.children.length;
        const componentDiv = document.createElement("div");
        componentDiv.classList.add('mb-3');
        componentDiv.innerHTML = `
            <label for="component${index}" class="form-label">Componente:</label>
            <div class="input-group mb-2">
                <input type="text" class="form-control" id="component${index}" value="" data-id="0">
                <button class="btn btn-danger" type="button" onclick="removeComponent(${index})"><i class="fas fa-trash-alt"></i></button>
            </div>
            <div id="tasks${index}"></div>
            <button type="button" class="btn btn-primary add-task-btn" onclick="addTask(${index})">Agregar Tarea</button>
        `;
        componentsContainer.appendChild(componentDiv);
    }

    function addTask(componentIndex) {
        const tasksContainer = document.getElementById(`tasks${componentIndex}`);
        const taskIndex = tasksContainer.children.length;
        const taskDiv = document.createElement("div");
        taskDiv.classList.add('input-group', 'mb-2');
        taskDiv.innerHTML = `
            <input type="text" class="form-control" id="task${componentIndex}-${taskIndex}" value="" data-id="0">
            <button class="btn btn-danger" type="button" onclick="removeTask(${componentIndex}, ${taskIndex})"><i class="fas fa-trash-alt"></i></button>
        `;
        tasksContainer.appendChild(taskDiv);
    }

    function removeComponent(componentIndex) {
        const componentInput = document.getElementById(`component${componentIndex}`);
        const componentId = componentInput ? componentInput.getAttribute('data-id') : null;

        // Agregar el ID del componente a la lista de componentes a eliminar
        if (componentId && parseInt(componentId) !== 0) {
            componentsToDelete.push(parseInt(componentId));
        }

        const componentsContainer = document.getElementById("components");
        const componentDiv = componentInput.closest('.mb-3');
        if (componentDiv) {
            componentsContainer.removeChild(componentDiv);
        }

        updateIndexes();
    }

    function removeTask(componentIndex, taskIndex) {
        const tasksContainer = document.getElementById(`tasks${componentIndex}`);
        const taskInput = document.getElementById(`task${componentIndex}-${taskIndex}`);
        const taskId = taskInput ? taskInput.getAttribute('data-id') : null;

        // Agregar el ID de la tarea a la lista de tareas a eliminar
        if (taskId && parseInt(taskId) !== 0) {
            tasksToDelete.push(parseInt(taskId));
        }

        const taskDiv = taskInput.closest('.input-group');
        if (taskDiv) {
            tasksContainer.removeChild(taskDiv);
        }

        updateTaskIndexes(componentIndex);
    }

    function updateIndexes() {
        const componentsContainer = document.getElementById("components");
        for (let i = 0; i < componentsContainer.children.length; i++) {
            const componentDiv = componentsContainer.children[i];
            const componentLabel = componentDiv.querySelector('.form-label');
            const componentInput = componentDiv.querySelector('.form-control');
            const removeButton = componentDiv.querySelector('.btn-danger');
            const tasksContainer = componentDiv.querySelector('.add-task-btn').parentElement.querySelector('div');

            if (componentLabel) componentLabel.setAttribute('for', `component${i}`);
            if (componentInput) {
                componentInput.setAttribute('id', `component${i}`);
                componentInput.setAttribute('data-index', i);
            }
            if (removeButton) removeButton.setAttribute('onclick', `removeComponent(${i})`);

            if (tasksContainer) {
                tasksContainer.setAttribute('id', `tasks${i}`);
                updateTaskIndexes(i);
            }
        }
    }

    function updateTaskIndexes(componentIndex) {
        const tasksContainer = document.getElementById(`tasks${componentIndex}`);
        for (let i = 0; i < tasksContainer.children.length; i++) {
            const taskDiv = tasksContainer.children[i];
            const taskInput = taskDiv.querySelector('input');
            const removeButton = taskDiv.querySelector('.btn-danger');

            if (taskInput) taskInput.setAttribute('id', `task${componentIndex}-${i}`);
            if (removeButton) removeButton.setAttribute('onclick', `removeTask(${componentIndex}, ${i})`);
        }
    }

    function showError(message) {
        const errorDiv = document.getElementById("error");
        errorDiv.style.display = "block";
        errorDiv.textContent = message;
        setTimeout(() => {
            errorDiv.style.display = "none";
        }, 5000); // Oculta el mensaje de error después de 5 segundos
    }

    // Expose functions to global scope
    window.searchMachine = searchMachine;
    window.addComponent = addComponent;
    window.addTask = addTask;
    window.removeComponent = removeComponent;
    window.removeTask = removeTask;
    window.saveChanges = saveChanges;
});
