document.addEventListener('DOMContentLoaded', () => {
    // State
    let tasks = JSON.parse(localStorage.getItem('todo-tasks')) || [];
    let currentFilter = 'all'; // 'all', 'active', 'completed'

    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const list = document.getElementById('todo-list');
    const countDisplay = document.getElementById('todo-count');
    const clearBtn = document.getElementById('clear-completed');
    const filters = document.querySelectorAll('.filter-btn');

    // Announcer for accessibility
    const announcer = document.getElementById('aria-live-announcer');

    // Initialization
    function init() {
        render();
        setupEventListeners();
    }

    // Save to LocalStorage
    function saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(tasks));
    }

    // Announce to Screen Readers
    function announce(message) {
        if (announcer) {
            announcer.textContent = message;
        }
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Form Submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (text) {
                addTask(text);
                input.value = '';
            }
        });

        // List Event Delegation
        list.addEventListener('click', (e) => {
            const item = e.target.closest('.todo-item');
            if (!item) return;

            const id = Number(item.dataset.id);

            // Toggle Complete
            if (e.target.closest('.checkbox-container')) {
                toggleTask(id);
            }
            // Delete
            else if (e.target.closest('.btn-delete')) {
                deleteTask(id, item);
            }
            // Edit
            else if (e.target.closest('.btn-edit')) {
                startEdit(id, item);
            }
        });

        // Clear Completed
        clearBtn.addEventListener('click', () => {
            const completedCount = tasks.filter(t => t.completed).length;
            if(completedCount > 0) {
                tasks = tasks.filter(t => !t.completed);
                saveTasks();
                render();
                announce(`Cleared ${completedCount} completed tasks`);
            }
        });

        // Filters
        filters.forEach(btn => {
            btn.addEventListener('click', () => {
                filters.forEach(f => f.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                render();
            });
        });
    }

    // Add Task
    function addTask(text) {
        const newTask = {
            id: Date.now(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
        saveTasks();
        
        // If viewing 'completed', switch to 'all' so the new task is visible
        if (currentFilter === 'completed') {
            document.querySelector('[data-filter="all"]').click();
        } else {
            render();
        }
        
        announce('Task added: ' + text);
    }

    // Toggle Task
    function toggleTask(id) {
        tasks = tasks.map(t => {
            if (t.id === id) {
                const status = !t.completed;
                announce(`Task marked as ${status ? 'completed' : 'active'}`);
                return { ...t, completed: status };
            }
            return t;
        });
        saveTasks();
        render();
    }

    // Delete Task
    function deleteTask(id, element) {
        // Add removing class for animation
        element.classList.add('removing');
        announce('Task deleted');
        
        // Wait for animation
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            render();
        }, 300);
    }

    // Start Edit
    function startEdit(id, element) {
        element.classList.add('editing');
        const input = element.querySelector('.edit-input');
        input.focus();
        
        // Move cursor to end
        const val = input.value;
        input.value = '';
        input.value = val;

        const finishEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                tasks = tasks.map(t => t.id === id ? { ...t, text: newText } : t);
                saveTasks();
                announce('Task updated');
            } else {
                // If empty, revert to old or delete? Let's revert.
            }
            element.classList.remove('editing');
            render();
        };

        input.addEventListener('blur', finishEdit, { once: true });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            } else if (e.key === 'Escape') {
                // Cancel
                input.removeEventListener('blur', finishEdit);
                element.classList.remove('editing');
                render();
            }
        });
    }

    // Render
    function render() {
        // Filter tasks
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        // Update list DOM
        list.innerHTML = '';
        
        if (filteredTasks.length === 0) {
            list.innerHTML = `<li class="empty-state">No ${currentFilter === 'all' ? '' : currentFilter} tasks found.</li>`;
        } else {
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `todo-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id;
                
                li.innerHTML = `
                    <div class="checkbox-container" role="checkbox" aria-checked="${task.completed}" tabindex="0" aria-label="Toggle task status">
                        <div class="checkbox-custom"></div>
                    </div>
                    <div class="task-content">
                        <span class="task-text">${escapeHTML(task.text)}</span>
                        <input type="text" class="edit-input" value="${escapeHTML(task.text)}" aria-label="Edit task">
                    </div>
                    <div class="task-actions">
                        <button class="btn-icon btn-edit" aria-label="Edit task">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn-icon btn-delete" aria-label="Delete task">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </div>
                `;

                // Add keyboard support for custom checkbox
                const checkbox = li.querySelector('.checkbox-container');
                checkbox.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleTask(task.id);
                    }
                });

                list.appendChild(li);
            });
        }

        // Update count
        const activeCount = tasks.filter(t => !t.completed).length;
        countDisplay.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        // Show/hide clear button
        clearBtn.style.display = tasks.some(t => t.completed) ? 'block' : 'none';
    }

    // Utility: Escape HTML to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Start
    init();
});
