
// ===== TASKFLOW PRO - PREMIUM DASHBOARD =====
// Advanced Task Management System with Timer, Analytics, and More

class TaskFlowPro {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
        this.settings = JSON.parse(localStorage.getItem('taskflow_settings')) || {
            darkMode: true,
            notifications: true,
            autoSave: true
        };
        this.timer = {
            isRunning: false,
            startTime: null,
            elapsedTime: 0,
            activeTaskId: null,
            interval: null
        };
        this.currentUser = null;
        this.loggedInUser = null;
        
        this.init();
    }

    init() {
        this.checkUserAuthentication();
        this.loadData();
        this.initTheme();
        this.setupEventListeners();
        this.updateStats();
        this.renderRecentTasks();
        this.renderTasksGrid();
        this.checkUserPermissions();
        this.initAdvancedFeatures();
        this.startAutoSave();
        this.adaptUIForUserType();
    }

    // ===== MISSING FUNCTIONS =====
    loadData() {
        // Load tasks and settings from localStorage
        this.tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
        this.settings = JSON.parse(localStorage.getItem('taskflow_settings')) || {
            darkMode: true,
            notifications: true,
            autoSave: true
        };
    }

    initTheme() {
        const savedTheme = localStorage.getItem('taskflow-theme') || 'dark';
        this.setTheme(savedTheme);
    }

    setTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('taskflow-theme', theme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
                themeToggle.title = 'Alternar para Tema Claro';
            } else {
                icon.className = 'fas fa-moon';
                themeToggle.title = 'Alternar para Tema Escuro';
            }
        }
    }

    checkUserPermissions() {
        // Check user permissions based on logged in user
        if (this.loggedInUser === 'admin') {
            // Show admin features
            const exportReportBtn = document.getElementById('exportReportBtn');
            if (exportReportBtn) {
                exportReportBtn.style.display = 'block';
            }
        }
    }

    initAdvancedFeatures() {
        // Initialize advanced features
        this.initNotificationSystem();
        this.updateGlobalProgress();
        
        // Welcome notification for new users
        if (this.tasks.length === 0) {
            this.showToast('🎉 Bem-vindo ao TaskFlow Pro! Comece criando sua primeira tarefa.', 'success');
        }
    }

    initNotificationSystem() {
        this.notifications = JSON.parse(localStorage.getItem('taskflow_notifications')) || [];
        this.updateNotificationBadge();
    }

    updateNotificationBadge() {
        const badge = document.querySelector('.badge');
        if (badge) {
            const unreadCount = this.notifications.filter(n => !n.read).length;
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        }
    }

    updateGlobalProgress() {
        const todayTasks = this.tasks.filter(task => {
            const today = new Date().toDateString();
            return new Date(task.createdAt).toDateString() === today;
        });

        const completedToday = todayTasks.filter(task => task.status === 'completed').length;
        const progressPercentage = todayTasks.length > 0 ? (completedToday / todayTasks.length) * 100 : 0;

        const progressBar = document.getElementById('globalProgress');
        const progressText = document.getElementById('progressText');
        
        if (progressBar) {
            progressBar.style.width = `${progressPercentage}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${Math.round(progressPercentage)}% concluído hoje (${completedToday}/${todayTasks.length})`;
        }
    }

    saveNotifications() {
        localStorage.setItem('taskflow_notifications', JSON.stringify(this.notifications));
    }

    addNotification(title, message, type = 'info', persistent = false) {
        const notification = {
            id: Date.now().toString(),
            title,
            message,
            type,
            timestamp: new Date().toISOString(),
            read: false,
            persistent
        };

        this.notifications.unshift(notification);
        
        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications = this.notifications.slice(0, 50);
        }

        this.saveNotifications();
        this.updateNotificationBadge();
        this.showToast(title, type);
    }

    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        // Add rotation animation to toggle button
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.classList.add('rotating');
            setTimeout(() => {
                themeToggle.classList.remove('rotating');
            }, 500);
        }
        
        this.setTheme(newTheme);
        this.showToast(`Tema ${newTheme === 'dark' ? 'escuro' : 'claro'} ativado`, 'info');
    }
    checkUserAuthentication() {
        this.loggedInUser = localStorage.getItem("loggedInUser");
        if (!this.loggedInUser) {
            window.location.href = "login.html"; // Redireciona para a página de login
        }
    }

    adaptUIForUserType() {
        if (this.loggedInUser === "advogado") {
            // Esconder ou desabilitar funcionalidades relacionadas ao tempo para Advogados
            document.getElementById("timer-section").style.display = "none";
            document.getElementById("startTimerBtn").style.display = "none";
            document.getElementById("playPauseBtn").style.display = "none";
            document.getElementById("stopBtn").style.display = "none";
            document.getElementById("totalTimeStat").style.display = "none";
            // Esconder os botões de timer nos cards de tarefa também
            document.querySelectorAll(".task-card .fa-play").forEach(btn => btn.parentElement.style.display = "none");
            document.querySelectorAll(".task-item .fa-play").forEach(btn => btn.parentElement.style.display = "none");
        } else if (this.loggedInUser === "admin") {
            // Para admin, todas as funcionalidades devem estar visíveis.
            // Exibir o botão de exportar relatório
            document.getElementById("exportReportBtn").style.display = "block";
        }
    }

    exportToCSV() {
        if (this.tasks.length === 0) {
            this.showToast("Nenhuma tarefa para exportar.", "warning");
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        // Cabeçalho do CSV
        csvContent += "ID,Nome,Descricao,Quantidade,Categoria,Prioridade,Status,Criado Em,Tempo Gasto (ms),Concluido Em\n";

        // Dados das tarefas
        this.tasks.forEach(task => {
            let row = [
                task.id,
                `"${task.name.replace(/"/g, "\"")}"`,
                `"${(task.description || "").replace(/"/g, "\"")}"`,
                task.quantity,
                this.getCategoryName(task.category),
                this.getPriorityName(task.priority),
                task.status,
                new Date(task.createdAt).toLocaleString("pt-BR"),
                task.timeSpent || 0,
                task.completedAt ? new Date(task.completedAt).toLocaleString("pt-BR") : ""
            ];
            csvContent += row.join(",") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `relatorio_tarefas_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link); // Required for Firefox
        link.click();
        document.body.removeChild(link); // Clean up

        this.showToast("Relatório exportado com sucesso!", "success");
    }



    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.switchSection(section);
            });
        });

        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const sidebar = document.getElementById('sidebar');
        if (mobileMenuBtn && sidebar) {
            mobileMenuBtn.addEventListener('click', () => {
                sidebar.classList.toggle('mobile-open');
            });
        }

        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
            });
        }

        // Quick actions
        document.getElementById('newTaskBtn')?.addEventListener('click', () => this.openTaskModal());
        document.getElementById('addTaskBtn')?.addEventListener('click', () => this.openTaskModal());
        document.getElementById('startTimerBtn')?.addEventListener('click', () => this.startQuickTimer());
        document.getElementById("exportBtn")?.addEventListener("click", () => this.exportData());
        document.getElementById("exportReportBtn")?.addEventListener("click", () => this.exportToCSV());

        // Timer controls
        document.getElementById('playPauseBtn')?.addEventListener('click', () => this.toggleTimer());
        document.getElementById('stopBtn')?.addEventListener('click', () => this.stopTimer());

        // Modal controls
        document.getElementById('closeModal')?.addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn')?.addEventListener('click', () => this.closeModal());
        document.getElementById('saveTaskBtn')?.addEventListener('click', () => this.saveTask());

        // Priority buttons
        document.querySelectorAll('.priority-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filterTasks(btn.dataset.filter);
            });
        });

        // Category filter
        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.filterTasks('all', e.target.value);
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.searchTasks(e.target.value);
        });

        // Settings toggles
        document.getElementById('darkModeToggle')?.addEventListener('change', (e) => {
            this.toggleDarkMode(e.target.checked);
        });

        document.getElementById('pushNotifications')?.addEventListener('change', (e) => {
            this.toggleNotifications(e.target.checked);
        });

        // Theme toggle
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Close modal on backdrop click
        document.getElementById('taskModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'taskModal') {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'n':
                        e.preventDefault();
                        this.openTaskModal();
                        break;
                    case 's':
                        e.preventDefault();
                        this.saveData();
                        break;
                    case ' ':
                        e.preventDefault();
                        this.toggleTimer();
                        break;
                }
            }
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // ===== NAVIGATION =====
    switchSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-section="${sectionName}"]`).parentElement.classList.add('active');

        // Update content
        document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
        document.getElementById(`${sectionName}-section`).classList.add('active');

        // Update page title
        const titles = {
            dashboard: 'Dashboard',
            tasks: 'Tarefas',
            analytics: 'Análises',
            settings: 'Configurações'
        };
        document.querySelector('.page-title').textContent = titles[sectionName] || 'Dashboard';

        this.currentSection = sectionName;

        // Load section-specific data
        if (sectionName === 'analytics') {
            this.loadAnalytics();
        }
    }

    // ===== TASK MANAGEMENT =====
    openTaskModal(taskId = null) {
        const modal = document.getElementById('taskModal');
        const form = document.getElementById('taskForm');
        const title = document.getElementById('modalTitle');

        if (taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            if (task) {
                title.textContent = 'Editar Tarefa';
                document.getElementById('taskName').value = task.name;
                document.getElementById('taskDescription').value = task.description || '';
                document.getElementById('taskQuantity').value = task.quantity;
                document.getElementById('taskCategory').value = task.category;
                
                // Set priority
                document.querySelectorAll('.priority-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.priority === task.priority);
                });
            }
        } else {
            title.textContent = 'Nova Tarefa';
            form.reset();
            document.querySelectorAll('.priority-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.priority === 'medium');
            });
        }

        modal.classList.add('active');
        document.getElementById('taskName').focus();
    }

    closeModal() {
        document.getElementById('taskModal').classList.remove('active');
    }

    saveTask() {
        const form = document.getElementById('taskForm');
        const formData = new FormData(form);
        
        const name = document.getElementById('taskName').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const quantity = parseInt(document.getElementById('taskQuantity').value) || 1;
        const category = document.getElementById('taskCategory').value;
        const priority = document.querySelector('.priority-btn.active').dataset.priority;

        if (!name) {
            this.showToast('Por favor, insira o nome da tarefa', 'error');
            return;
        }

        const task = {
            id: Date.now().toString(),
            name,
            description,
            quantity,
            category,
            priority,
            status: 'active',
            createdAt: new Date().toISOString(),
            timeSpent: 0,
            completedAt: null
        };

        this.tasks.push(task);
        this.saveData();
        this.updateStats();
        this.renderRecentTasks();
        this.renderTasksGrid();
        this.closeModal();
        
        this.showToast('Tarefa criada com sucesso!', 'success');
    }

    deleteTask(taskId) {
        if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveData();
            this.updateStats();
            this.renderRecentTasks();
            this.renderTasksGrid();
            this.showToast('Tarefa excluída', 'success');
        }
    }

    toggleTaskStatus(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = task.status === 'active' ? 'completed' : 'active';
            if (task.status === 'completed') {
                task.completedAt = new Date().toISOString();
            } else {
                task.completedAt = null;
            }
            this.saveData();
            this.updateStats();
            this.renderRecentTasks();
            this.renderTasksGrid();
        }
    }

    // ===== TIMER FUNCTIONALITY =====
    startQuickTimer() {
        if (this.tasks.length === 0) {
            this.showToast('Crie uma tarefa primeiro para usar o timer', 'warning');
            this.openTaskModal();
            return;
        }

        // Use the most recent active task
        const activeTask = this.tasks.filter(t => t.status === 'active').pop();
        if (activeTask) {
            this.startTimer(activeTask.id);
        } else {
            this.showToast('Nenhuma tarefa ativa encontrada', 'warning');
        }
    }

    startTimer(taskId = null) {
        if (taskId) {
            this.timer.activeTaskId = taskId;
            const task = this.tasks.find(t => t.id === taskId);
            document.getElementById('activeTaskName').textContent = task ? task.name : 'Tarefa não encontrada';
        }

        this.timer.isRunning = true;
        this.timer.startTime = Date.now() - this.timer.elapsedTime;
        
        this.timer.interval = setInterval(() => {
            this.updateTimerDisplay();
        }, 1000);

        // Update UI with animations
        this.updateTimerButtons();
        this.updateTimerStatus('▶️ Timer Executando');

        // Add glow effect to timer card
        const timerCard = document.querySelector('.timer-card');
        if (timerCard) {
            timerCard.classList.add('active');
        }

        // Animate timer section
        const timerSection = document.getElementById('timer-section');
        if (timerSection) {
            timerSection.style.animation = 'scaleUp 0.5s ease-out';
        }

        this.showToast('Timer iniciado', 'success');
    }

    pauseTimer() {
        this.timer.isRunning = false;
        if (this.timer.interval) {
            clearInterval(this.timer.interval);
        }

        // Update UI
        this.updateTimerButtons();
        this.updateTimerStatus('⏸️ Timer Pausado');

        // Remove glow effect
        const timerCard = document.querySelector('.timer-card');
        if (timerCard) {
            timerCard.classList.remove('active');
        }

        this.showToast('Timer pausado', 'warning');
    }

    stopTimer() {
        if (this.timer.activeTaskId) {
            const task = this.tasks.find(t => t.id === this.timer.activeTaskId);
            if (task) {
                task.timeSpent += this.timer.elapsedTime;
            }
        }

        this.timer.isRunning = false;
        this.timer.elapsedTime = 0;
        this.timer.activeTaskId = null;
        
        if (this.timer.interval) {
            clearInterval(this.timer.interval);
        }

        // Reset UI with animations
        document.getElementById('timerDisplay').textContent = '00:00:00';
        document.getElementById('activeTaskName').textContent = 'Nenhuma tarefa ativa';
        document.getElementById('timerProgress').style.width = '0%';
        
        this.updateTimerButtons();
        this.updateTimerStatus('⏹️ Timer Parado');

        // Remove glow effect
        const timerCard = document.querySelector('.timer-card');
        if (timerCard) {
            timerCard.classList.remove('active');
        }

        // Animate timer section
        const timerSection = document.getElementById('timer-section');
        if (timerSection) {
            timerSection.style.animation = 'slideInLeft 0.5s ease-out';
        }

        this.saveData();
        this.updateStats();
        this.showToast('Timer parado e tempo salvo', 'success');
    }

    updateTimerButtons() {
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');

        if (this.timer.isRunning) {
            // Timer rodando
            playBtn.style.opacity = '0.5';
            playBtn.disabled = true;
            pauseBtn.style.opacity = '1';
            pauseBtn.disabled = false;
            stopBtn.style.opacity = '1';
            stopBtn.disabled = false;
        } else if (this.timer.elapsedTime > 0) {
            // Timer pausado
            playBtn.style.opacity = '1';
            playBtn.disabled = false;
            pauseBtn.style.opacity = '0.5';
            pauseBtn.disabled = true;
            stopBtn.style.opacity = '1';
            stopBtn.disabled = false;
        } else {
            // Timer parado
            playBtn.style.opacity = '1';
            playBtn.disabled = false;
            pauseBtn.style.opacity = '0.5';
            pauseBtn.disabled = true;
            stopBtn.style.opacity = '0.5';
            stopBtn.disabled = true;
        }
    }

    updateTimerStatus(status) {
        const statusElement = document.getElementById('timerStatus');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }

    toggleTimer() {
        if (this.timer.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }

    updateTimerDisplay() {
        this.timer.elapsedTime = Date.now() - this.timer.startTime;
        
        const totalSeconds = Math.floor(this.timer.elapsedTime / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const display = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timerDisplay').textContent = display;

        // Update progress (assuming 1 hour = 100%)
        const progressPercent = Math.min((totalSeconds / 3600) * 100, 100);
        document.getElementById('timerProgress').style.width = `${progressPercent}%`;
    }

    // ===== DATA MANAGEMENT =====
    saveData() {
        localStorage.setItem('taskflow_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('taskflow_settings', JSON.stringify(this.settings));
    }

    loadSettings() {
        document.getElementById('darkModeToggle').checked = this.settings.darkMode;
        document.getElementById('pushNotifications').checked = this.settings.notifications;
    }

    startAutoSave() {
        if (this.settings.autoSave) {
            setInterval(() => {
                this.saveData();
            }, 30000); // Auto-save every 30 seconds
        }
    }

    exportData() {
        const data = {
            tasks: this.tasks,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('Dados exportados com sucesso!', 'success');
    }

    // ===== UI UPDATES =====
    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.status === 'completed').length;
        const totalTime = this.tasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);
        const streak = this.calculateStreak();

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('totalTime').textContent = this.formatTime(totalTime);
        document.getElementById('streak').textContent = streak;
    }

    calculateStreak() {
        // Simple streak calculation based on consecutive days with completed tasks
        const today = new Date();
        let streak = 0;
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toDateString();
            
            const hasCompletedTask = this.tasks.some(task => 
                task.status === 'completed' && 
                task.completedAt && 
                new Date(task.completedAt).toDateString() === dateStr
            );
            
            if (hasCompletedTask) {
                streak++;
            } else if (i > 0) {
                break;
            }
        }
        
        return streak;
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else {
            return `${minutes}m`;
        }
    }

    renderRecentTasks() {
        const container = document.getElementById('recentTasksList');
        if (!container) return;

        const recentTasks = this.tasks
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        if (recentTasks.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Nenhuma tarefa encontrada. Crie sua primeira tarefa!</p>';
            return;
        }

        container.innerHTML = recentTasks.map(task => `
            <div class="task-item" style="
                background: var(--bg-card);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
                display: flex;
                align-items: center;
                justify-content: space-between;
                transition: all var(--transition-fast);
            " onmouseover="this.style.borderColor='var(--border-hover)'" onmouseout="this.style.borderColor='var(--border-color)'">
                <div style="flex: 1;">
                    <h4 style="color: var(--text-primary); margin-bottom: var(--spacing-xs);">${task.name}</h4>
                    <div style="display: flex; gap: var(--spacing-md); align-items: center;">
                        <span class="task-category" style="
                            background: var(--${this.getCategoryColor(task.category)});
                            color: white;
                            padding: 2px 8px;
                            border-radius: var(--radius-sm);
                            font-size: 0.8rem;
                            font-weight: 500;
                        ">${this.getCategoryName(task.category)}</span>
                        <span style="color: var(--text-muted); font-size: 0.9rem;">
                            ${this.formatTime(task.timeSpent || 0)}
                        </span>
                    </div>
                </div>
                <div style="display: flex; gap: var(--spacing-sm);">
                    <button onclick="taskFlow.toggleTaskStatus('${task.id}')" style="
                        background: ${task.status === 'completed' ? 'var(--success-gradient)' : 'var(--bg-glass)'};
                        border: 1px solid var(--border-color);
                        border-radius: 50%;
                        width: 32px;
                        height: 32px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        transition: all var(--transition-fast);
                    ">
                        <i class="fas fa-${task.status === 'completed' ? 'check' : 'circle'}" style="font-size: 0.9rem; color: ${task.status === 'completed' ? 'white' : 'var(--text-secondary)'}"></i>
                    </button>
                    <button onclick="taskFlow.startTimer('${task.id}')" style="
                        background: var(--primary-gradient);
                        border: none;
                        border-radius: 50%;
                        width: 32px;
                        height: 32px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        transition: all var(--transition-fast);
                    ">
                        <i class="fas fa-play" style="font-size: 0.8rem; color: white; margin-left: 2px;"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderTasksGrid() {
        const container = document.getElementById('tasksGrid');
        if (!container) return;

        if (this.tasks.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                    <i class="fas fa-tasks" style="font-size: 4rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">Nenhuma tarefa encontrada</h3>
                    <p style="color: var(--text-muted); margin-bottom: 2rem;">Comece criando sua primeira tarefa</p>
                    <button onclick="taskFlow.openTaskModal()" class="btn primary">
                        <i class="fas fa-plus"></i>
                        Criar Primeira Tarefa
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.tasks.map(task => `
            <div class="task-card" style="
                background: var(--bg-card);
                backdrop-filter: blur(20px);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-xl);
                padding: var(--spacing-xl);
                transition: all var(--transition-normal);
                position: relative;
                overflow: hidden;
            " onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='var(--shadow-lg)'" 
               onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                <div style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: var(--${this.getPriorityColor(task.priority)});
                "></div>
                
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--spacing-lg);">
                    <div style="flex: 1;">
                        <h3 style="color: var(--text-primary); margin-bottom: var(--spacing-sm); font-size: 1.1rem;">${task.name}</h3>
                        ${task.description ? `<p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: var(--spacing-md);">${task.description}</p>` : ''}
                    </div>
                    <div class="task-actions" style="display: flex; gap: var(--spacing-xs);">
                        <button onclick="taskFlow.openTaskModal('${task.id}')" style="
                            background: var(--bg-glass);
                            border: 1px solid var(--border-color);
                            border-radius: var(--radius-md);
                            width: 32px;
                            height: 32px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            cursor: pointer;
                            transition: all var(--transition-fast);
                        ">
                            <i class="fas fa-edit" style="font-size: 0.8rem; color: var(--text-secondary);"></i>
                        </button>
                        <button onclick="taskFlow.deleteTask('${task.id}')" style="
                            background: var(--bg-glass);
                            border: 1px solid var(--border-color);
                            border-radius: var(--radius-md);
                            width: 32px;
                            height: 32px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            cursor: pointer;
                            transition: all var(--transition-fast);
                        ">
                            <i class="fas fa-trash" style="font-size: 0.8rem; color: var(--text-secondary);"></i>
                        </button>
                    </div>
                </div>

                <div style="display: flex; gap: var(--spacing-md); align-items: center; margin-bottom: var(--spacing-lg);">
                    <span class="task-category" style="
                        background: var(--${this.getCategoryColor(task.category)});
                        color: white;
                        padding: 4px 12px;
                        border-radius: var(--radius-lg);
                        font-size: 0.8rem;
                        font-weight: 500;
                    ">${this.getCategoryName(task.category)}</span>
                    
                    <span class="task-priority" style="
                        background: var(--${this.getPriorityColor(task.priority)});
                        color: white;
                        padding: 4px 12px;
                        border-radius: var(--radius-lg);
                        font-size: 0.8rem;
                        font-weight: 500;
                    ">${this.getPriorityName(task.priority)}</span>
                    
                    <span style="color: var(--text-muted); font-size: 0.8rem;">
                        Qtd: ${task.quantity}
                    </span>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-lg);">
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">
                        <i class="fas fa-clock" style="margin-right: var(--spacing-xs);"></i>
                        ${this.formatTime(task.timeSpent || 0)}
                    </span>
                    <span style="color: var(--text-muted); font-size: 0.8rem;">
                        ${new Date(task.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                </div>

                <div style="display: flex; gap: var(--spacing-sm);">
                    <button onclick="taskFlow.toggleTaskStatus('${task.id}')" style="
                        flex: 1;
                        background: ${task.status === 'completed' ? 'var(--success-gradient)' : 'var(--bg-glass)'};
                        border: 1px solid ${task.status === 'completed' ? 'transparent' : 'var(--border-color)'};
                        border-radius: var(--radius-lg);
                        padding: var(--spacing-sm) var(--spacing-md);
                        color: ${task.status === 'completed' ? 'white' : 'var(--text-primary)'};
                        font-size: 0.9rem;
                        font-weight: 500;
                        cursor: pointer;
                        transition: all var(--transition-fast);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: var(--spacing-xs);
                    ">
                        <i class="fas fa-${task.status === 'completed' ? 'check-circle' : 'circle'}"></i>
                        ${task.status === 'completed' ? 'Concluída' : 'Marcar como Concluída'}
                    </button>
                    
                    ${task.status === 'active' ? `
                        <button onclick="taskFlow.startTimer('${task.id}')" style="
                            background: var(--primary-gradient);
                            border: none;
                            border-radius: var(--radius-lg);
                            padding: var(--spacing-sm) var(--spacing-md);
                            color: white;
                            font-size: 0.9rem;
                            font-weight: 500;
                            cursor: pointer;
                            transition: all var(--transition-fast);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: var(--spacing-xs);
                        ">
                            <i class="fas fa-play"></i>
                            Timer
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    getCategoryName(category) {
        const names = {
            work: 'Trabalho',
            personal: 'Pessoal',
            study: 'Estudos',
            health: 'Saúde'
        };
        return names[category] || category;
    }

    getPriorityName(priority) {
        const names = {
            low: 'Baixa',
            medium: 'Média',
            high: 'Alta'
        };
        return names[priority] || priority;
    }

    getCategoryColor(category) {
        const colors = {
            work: 'primary-gradient',
            personal: 'secondary-gradient',
            study: 'success-gradient',
            health: 'warning-gradient'
        };
        return colors[category] || 'primary-gradient';
    }

    getPriorityColor(priority) {
        const colors = {
            low: 'success-gradient',
            medium: 'warning-gradient',
            high: 'danger-gradient'
        };
        return colors[priority] || 'warning-gradient';
    }

    // ===== FILTERING & SEARCH =====
    filterTasks(status, category = 'all') {
        let filteredTasks = this.tasks;

        if (status !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.status === status);
        }

        if (category !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === category);
        }

        this.renderFilteredTasks(filteredTasks);
    }

    searchTasks(query) {
        if (!query.trim()) {
            this.renderTasksGrid();
            return;
        }

        const filteredTasks = this.tasks.filter(task =>
            task.name.toLowerCase().includes(query.toLowerCase()) ||
            (task.description && task.description.toLowerCase().includes(query.toLowerCase()))
        );

        this.renderFilteredTasks(filteredTasks);
    }

    renderFilteredTasks(tasks) {
        const container = document.getElementById('tasksGrid');
        if (!container) return;

        // Temporarily replace this.tasks for rendering
        const originalTasks = this.tasks;
        this.tasks = tasks;
        this.renderTasksGrid();
        this.tasks = originalTasks;
    }

    // ===== ANALYTICS =====
    loadAnalytics() {
        // Simple analytics implementation
        const weeklyData = this.getWeeklyProductivity();
        const categoryData = this.getCategoryDistribution();

        // For now, just show placeholder text
        const weeklyChart = document.getElementById('weeklyChart');
        const categoryChart = document.getElementById('categoryChart');

        if (weeklyChart) {
            weeklyChart.parentElement.innerHTML = `
                <h3>Produtividade Semanal</h3>
                <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    <i class="fas fa-chart-line" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <p>Gráfico de produtividade semanal</p>
                    <p style="font-size: 0.9rem;">Tarefas concluídas: ${weeklyData.completed}</p>
                    <p style="font-size: 0.9rem;">Tempo total: ${this.formatTime(weeklyData.totalTime)}</p>
                </div>
            `;
        }

        if (categoryChart) {
            categoryChart.parentElement.innerHTML = `
                <h3>Distribuição por Categoria</h3>
                <div style="padding: 2rem; text-align: center; color: var(--text-muted);">
                    <i class="fas fa-chart-pie" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1rem;">
                        ${Object.entries(categoryData).map(([category, count]) => `
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span>${this.getCategoryName(category)}</span>
                                <span style="background: var(--${this.getCategoryColor(category)}); color: white; padding: 2px 8px; border-radius: var(--radius-sm); font-size: 0.8rem;">${count}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }

    getWeeklyProductivity() {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const weeklyTasks = this.tasks.filter(task => 
            new Date(task.createdAt) >= oneWeekAgo
        );

        return {
            completed: weeklyTasks.filter(t => t.status === 'completed').length,
            totalTime: weeklyTasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0)
        };
    }

    getCategoryDistribution() {
        const distribution = {};
        this.tasks.forEach(task => {
            distribution[task.category] = (distribution[task.category] || 0) + 1;
        });
        return distribution;
    }

    // ===== SETTINGS =====
    toggleDarkMode(enabled) {
        this.settings.darkMode = enabled;
        this.saveData();
        // Dark mode is default, so this is just for future light mode implementation
    }

    toggleNotifications(enabled) {
        this.settings.notifications = enabled;
        this.saveData();
        
        if (enabled && 'Notification' in window) {
            Notification.requestPermission();
        }
    }

    toggleTheme() {
        // Simple theme toggle implementation
        document.body.classList.toggle('light-theme');
        this.showToast('Tema alternado', 'success');
    }

    // ===== NOTIFICATIONS =====
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: var(--spacing-sm);">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        container.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Hide and remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 3000);
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // ===== UTILITY METHODS =====
    getCategoryColor(category) {
        const colors = {
            work: 'primary-gradient',
            personal: 'secondary-gradient',
            study: 'success-gradient',
            health: 'warning-gradient'
        };
        return colors[category] || 'primary-gradient';
    }

    getCategoryName(category) {
        const names = {
            work: 'Trabalho',
            personal: 'Pessoal',
            study: 'Estudos',
            health: 'Saúde'
        };
        return names[category] || 'Trabalho';
    }

    getPriorityColor(priority) {
        const colors = {
            low: 'success-gradient',
            medium: 'warning-gradient',
            high: 'danger-gradient'
        };
        return colors[priority] || 'warning-gradient';
    }

    getPriorityName(priority) {
        const names = {
            low: 'Baixa',
            medium: 'Média',
            high: 'Alta'
        };
        return names[priority] || 'Média';
    }
}

// ===== INITIALIZE APPLICATION =====
let taskFlow;

document.addEventListener('DOMContentLoaded', () => {
    taskFlow = new TaskFlowPro();
});

// ===== LEGACY COMPATIBILITY =====
// Maintain compatibility with original timer functionality
let timerInterval;
let seconds = 0;
let minutes = 0;

// Original timer functions for backward compatibility
function startTimer() {
    if (taskFlow) {
        taskFlow.toggleTimer();
    }
}

function submitTask() {
    if (taskFlow) {
        taskFlow.openTaskModal();
    }
}

    // ===== THEME MANAGEMENT =====
    initTheme() {
        const savedTheme = localStorage.getItem('taskflow-theme') || 'dark';
        this.setTheme(savedTheme);
        
        // Theme toggle event listener
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    setTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('taskflow-theme', theme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
                themeToggle.title = 'Alternar para Tema Claro';
            } else {
                icon.className = 'fas fa-moon';
                themeToggle.title = 'Alternar para Tema Escuro';
            }
        }
    }

    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        // Add rotation animation to toggle button
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.classList.add('rotating');
            setTimeout(() => {
                themeToggle.classList.remove('rotating');
            }, 500);
        }
        
        this.setTheme(newTheme);
        this.showToast(`Tema ${newTheme === 'dark' ? 'escuro' : 'claro'} ativado`, 'info');
    }


    // ===== ADVANCED NOTIFICATIONS SYSTEM =====
    initNotificationSystem() {
        this.notifications = JSON.parse(localStorage.getItem('taskflow_notifications')) || [];
        this.updateNotificationBadge();
    }

    addNotification(title, message, type = 'info', persistent = false) {
        const notification = {
            id: Date.now().toString(),
            title,
            message,
            type,
            timestamp: new Date().toISOString(),
            read: false,
            persistent
        };

        this.notifications.unshift(notification);
        
        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications = this.notifications.slice(0, 50);
        }

        this.saveNotifications();
        this.updateNotificationBadge();
        this.showToast(title, type);

        // Auto-remove non-persistent notifications after 5 seconds
        if (!persistent) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, 5000);
        }
    }

    removeNotification(id) {
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.saveNotifications();
        this.updateNotificationBadge();
        this.renderNotifications();
    }

    markNotificationAsRead(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
            this.updateNotificationBadge();
            this.renderNotifications();
        }
    }

    clearAllNotifications() {
        this.notifications = [];
        this.saveNotifications();
        this.updateNotificationBadge();
        this.renderNotifications();
        this.showToast('Todas as notificações foram removidas', 'success');
    }

    updateNotificationBadge() {
        const badge = document.querySelector('#notificationBtn .badge');
        const unreadCount = this.notifications.filter(n => !n.read).length;
        
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        }
    }

    toggleNotificationCenter() {
        const center = document.getElementById('notificationCenter');
        center.classList.toggle('open');
        
        if (center.classList.contains('open')) {
            this.renderNotifications();
        }
    }

    closeNotificationCenter() {
        document.getElementById('notificationCenter').classList.remove('open');
    }

    renderNotifications() {
        const list = document.getElementById('notificationList');
        if (!list) return;

        if (this.notifications.length === 0) {
            list.innerHTML = `
                <div class="empty-notifications">
                    <i class="fas fa-bell-slash"></i>
                    <p>Nenhuma notificação</p>
                </div>
            `;
            return;
        }

        list.innerHTML = this.notifications.map(notification => `
            <div class="notification-item ${notification.read ? '' : 'unread'}" 
                 onclick="taskFlow.markNotificationAsRead('${notification.id}')">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${this.formatRelativeTime(notification.timestamp)}</div>
            </div>
        `).join('');
    }

    saveNotifications() {
        localStorage.setItem('taskflow_notifications', JSON.stringify(this.notifications));
    }

    // ===== POMODORO TIMER SYSTEM =====
    initPomodoroSystem() {
        this.pomodoro = {
            isRunning: false,
            currentSession: 1,
            totalSessions: 4,
            focusTime: 25 * 60, // 25 minutes in seconds
            shortBreak: 5 * 60, // 5 minutes
            longBreak: 15 * 60, // 15 minutes
            currentTime: 25 * 60,
            isBreak: false,
            interval: null
        };
    }

    openPomodoroModal() {
        document.getElementById('pomodoroModal').style.display = 'flex';
        this.updatePomodoroDisplay();
    }

    closePomodoroModal() {
        document.getElementById('pomodoroModal').style.display = 'none';
    }

    startPomodoro() {
        this.pomodoro.isRunning = true;
        this.pomodoro.interval = setInterval(() => {
            this.updatePomodoroTimer();
        }, 1000);

        document.getElementById('pomodoroStartBtn').style.display = 'none';
        document.getElementById('pomodoroPauseBtn').style.display = 'inline-flex';
        
        this.updatePomodoroStatus();
        this.addNotification(
            '🍅 Pomodoro Iniciado',
            `Sessão ${this.pomodoro.currentSession} de foco começou!`,
            'success',
            true
        );
    }

    pausePomodoro() {
        this.pomodoro.isRunning = false;
        clearInterval(this.pomodoro.interval);

        document.getElementById('pomodoroStartBtn').style.display = 'inline-flex';
        document.getElementById('pomodoroPauseBtn').style.display = 'none';
        
        this.updatePomodoroStatus();
    }

    stopPomodoro() {
        this.pomodoro.isRunning = false;
        clearInterval(this.pomodoro.interval);
        
        // Reset to initial state
        this.pomodoro.currentSession = 1;
        this.pomodoro.isBreak = false;
        this.pomodoro.currentTime = this.pomodoro.focusTime;
        
        document.getElementById('pomodoroStartBtn').style.display = 'inline-flex';
        document.getElementById('pomodoroPauseBtn').style.display = 'none';
        
        this.updatePomodoroDisplay();
        this.updatePomodoroStatus();
    }

    updatePomodoroTimer() {
        this.pomodoro.currentTime--;
        
        if (this.pomodoro.currentTime <= 0) {
            this.completePomodoroSession();
        }
        
        this.updatePomodoroDisplay();
    }

    completePomodoroSession() {
        clearInterval(this.pomodoro.interval);
        
        if (!this.pomodoro.isBreak) {
            // Focus session completed
            this.addNotification(
                '✅ Sessão Concluída!',
                `Parabéns! Você completou a sessão ${this.pomodoro.currentSession}.`,
                'success',
                true
            );
            
            // Start break
            this.pomodoro.isBreak = true;
            const isLongBreak = this.pomodoro.currentSession % 4 === 0;
            this.pomodoro.currentTime = isLongBreak ? this.pomodoro.longBreak : this.pomodoro.shortBreak;
            
            this.addNotification(
                '☕ Hora do Intervalo',
                `Tempo para uma ${isLongBreak ? 'pausa longa' : 'pausa curta'}!`,
                'info',
                true
            );
        } else {
            // Break completed
            this.pomodoro.isBreak = false;
            this.pomodoro.currentSession++;
            
            if (this.pomodoro.currentSession > this.pomodoro.totalSessions) {
                // All sessions completed
                this.addNotification(
                    '🎉 Ciclo Completo!',
                    'Parabéns! Você completou todas as sessões Pomodoro!',
                    'success',
                    true
                );
                this.stopPomodoro();
                return;
            }
            
            this.pomodoro.currentTime = this.pomodoro.focusTime;
            this.addNotification(
                '🍅 Nova Sessão',
                `Iniciando sessão ${this.pomodoro.currentSession} de foco.`,
                'info',
                true
            );
        }
        
        this.updatePomodoroDisplay();
        this.updatePomodoroStatus();
        
        // Auto-start next session
        setTimeout(() => {
            if (!this.pomodoro.isRunning) {
                this.startPomodoro();
            }
        }, 2000);
    }

    updatePomodoroDisplay() {
        const minutes = Math.floor(this.pomodoro.currentTime / 60);
        const seconds = this.pomodoro.currentTime % 60;
        const timeText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('pomodoroTime').textContent = timeText;
        
        // Update progress circle
        const totalTime = this.pomodoro.isBreak 
            ? (this.pomodoro.currentSession % 4 === 0 ? this.pomodoro.longBreak : this.pomodoro.shortBreak)
            : this.pomodoro.focusTime;
        
        const progress = ((totalTime - this.pomodoro.currentTime) / totalTime) * 100;
        const circumference = 2 * Math.PI * 90; // radius = 90
        const offset = circumference - (progress / 100) * circumference;
        
        const circle = document.getElementById('pomodoroProgressCircle');
        if (circle) {
            circle.style.strokeDashoffset = offset;
        }
    }

    updatePomodoroStatus() {
        const statusText = document.querySelector('.status-text');
        const sessionCounter = document.querySelector('.session-counter');
        
        if (statusText) {
            if (this.pomodoro.isRunning) {
                statusText.textContent = this.pomodoro.isBreak ? 'Intervalo em andamento' : 'Sessão de foco ativa';
            } else {
                statusText.textContent = this.pomodoro.isBreak ? 'Intervalo pausado' : 'Sessão pausada';
            }
        }
        
        if (sessionCounter) {
            sessionCounter.textContent = `Sessão ${this.pomodoro.currentSession} de ${this.pomodoro.totalSessions}`;
        }
    }

    // ===== FLOATING ACTION BUTTON =====
    toggleFabMenu() {
        const menu = document.getElementById('fabMenu');
        menu.classList.toggle('open');
    }

    // ===== CHARTS AND ANALYTICS =====
    openChartsModal() {
        document.getElementById('chartsModal').style.display = 'flex';
        setTimeout(() => {
            this.renderCharts();
        }, 100);
    }

    closeChartsModal() {
        document.getElementById('chartsModal').style.display = 'none';
    }

    renderCharts() {
        this.renderProductivityChart();
        this.renderCategoryChart();
        this.renderPriorityChart();
        this.renderWeeklyChart();
    }

    renderProductivityChart() {
        const ctx = document.getElementById('productivityChart');
        if (!ctx) return;

        // Generate sample data for the last 7 days
        const days = [];
        const productivity = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toLocaleDateString('pt-BR', { weekday: 'short' }));
            
            // Calculate tasks completed on this day
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);
            
            const completedTasks = this.tasks.filter(task => {
                if (!task.completedAt) return false;
                const completedDate = new Date(task.completedAt);
                return completedDate >= dayStart && completedDate <= dayEnd;
            }).length;
            
            productivity.push(completedTasks);
        }

        // Simple chart rendering without external libraries
        this.renderSimpleBarChart(ctx, days, productivity, 'Tarefas Concluídas');
    }

    renderCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const categories = {};
        this.tasks.forEach(task => {
            categories[task.category] = (categories[task.category] || 0) + 1;
        });

        const labels = Object.keys(categories).map(cat => this.getCategoryName(cat));
        const data = Object.values(categories);

        this.renderSimplePieChart(ctx, labels, data);
    }

    renderPriorityChart() {
        const ctx = document.getElementById('priorityChart');
        if (!ctx) return;

        const priorities = { low: 0, medium: 0, high: 0 };
        this.tasks.forEach(task => {
            priorities[task.priority] = (priorities[task.priority] || 0) + (task.timeSpent || 0);
        });

        const labels = Object.keys(priorities).map(p => this.getPriorityName(p));
        const data = Object.values(priorities).map(time => Math.round(time / 60000)); // Convert to minutes

        this.renderSimpleBarChart(ctx, labels, data, 'Tempo (minutos)');
    }

    renderWeeklyChart() {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;

        // Generate weekly progress data
        const weeks = [];
        const progress = [];
        
        for (let i = 3; i >= 0; i--) {
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - (i * 7));
            weeks.push(`Sem ${4 - i}`);
            
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            
            const weekTasks = this.tasks.filter(task => {
                const createdDate = new Date(task.createdAt);
                return createdDate >= weekStart && createdDate <= weekEnd;
            });
            
            const completionRate = weekTasks.length > 0 
                ? (weekTasks.filter(t => t.status === 'completed').length / weekTasks.length) * 100
                : 0;
            
            progress.push(Math.round(completionRate));
        }

        this.renderSimpleLineChart(ctx, weeks, progress, 'Taxa de Conclusão (%)');
    }

    // Simple chart rendering functions (without external libraries)
    renderSimpleBarChart(canvas, labels, data, title) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        const maxValue = Math.max(...data, 1);
        const barWidth = width / labels.length * 0.8;
        const barSpacing = width / labels.length * 0.2;
        
        // Draw bars
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * (height * 0.7);
            const x = index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height * 0.8 - barHeight;
            
            // Create gradient
            const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Draw value on top
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(value, x + barWidth / 2, y - 5);
            
            // Draw label
            ctx.fillText(labels[index], x + barWidth / 2, height * 0.95);
        });
    }

    renderSimplePieChart(canvas, labels, data) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 3;
        
        ctx.clearRect(0, 0, width, height);
        
        const total = data.reduce((sum, value) => sum + value, 0);
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];
        
        let currentAngle = -Math.PI / 2;
        
        data.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            
            ctx.fillStyle = colors[index % colors.length];
            ctx.fill();
            
            // Draw label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius + 20);
            const labelY = centerY + Math.sin(labelAngle) * (radius + 20);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`${labels[index]}: ${value}`, labelX, labelY);
            
            currentAngle += sliceAngle;
        });
    }

    renderSimpleLineChart(canvas, labels, data, title) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        const maxValue = Math.max(...data, 1);
        const stepX = width / (labels.length - 1);
        
        // Draw line
        ctx.beginPath();
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        
        data.forEach((value, index) => {
            const x = index * stepX;
            const y = height * 0.8 - (value / maxValue) * (height * 0.6);
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            
            // Draw point
            ctx.fillStyle = '#667eea';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
            
            // Draw value
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(value + '%', x, y - 10);
            
            // Draw label
            ctx.fillText(labels[index], x, height * 0.95);
        });
        
        ctx.stroke();
    }

    // ===== PROGRESS TRACKING =====
    updateGlobalProgress() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayTasks = this.tasks.filter(task => {
            const createdDate = new Date(task.createdAt);
            createdDate.setHours(0, 0, 0, 0);
            return createdDate.getTime() === today.getTime();
        });
        
        const completedToday = todayTasks.filter(task => task.status === 'completed').length;
        const progressPercentage = todayTasks.length > 0 ? (completedToday / todayTasks.length) * 100 : 0;
        
        const progressBar = document.getElementById('globalProgress');
        const progressText = document.getElementById('progressText');
        const progressIndicator = document.getElementById('progressIndicator');
        
        if (progressBar) {
            progressBar.style.width = `${progressPercentage}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${Math.round(progressPercentage)}% concluído hoje (${completedToday}/${todayTasks.length})`;
        }
        
        // Show progress indicator if there are tasks today
        if (progressIndicator && todayTasks.length > 0) {
            progressIndicator.classList.add('show');
        }
    }

    // ===== UTILITY FUNCTIONS =====
    formatRelativeTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);
        
        if (diffInSeconds < 60) return 'Agora mesmo';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m atrás`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h atrás`;
        return `${Math.floor(diffInSeconds / 86400)}d atrás`;
    }

    // ===== ENHANCED EVENT LISTENERS =====
    setupAdvancedEventListeners() {
        // Notification center toggle
        document.getElementById('notificationBtn')?.addEventListener('click', () => {
            this.toggleNotificationCenter();
        });

        // FAB menu
        document.addEventListener('click', (e) => {
            const fabContainer = document.querySelector('.fab-container');
            if (fabContainer && !fabContainer.contains(e.target)) {
                document.getElementById('fabMenu')?.classList.remove('open');
            }
        });

        // Pomodoro settings
        document.getElementById('focusTime')?.addEventListener('change', (e) => {
            this.pomodoro.focusTime = parseInt(e.target.value) * 60;
            if (!this.pomodoro.isBreak && !this.pomodoro.isRunning) {
                this.pomodoro.currentTime = this.pomodoro.focusTime;
                this.updatePomodoroDisplay();
            }
        });

        document.getElementById('shortBreak')?.addEventListener('change', (e) => {
            this.pomodoro.shortBreak = parseInt(e.target.value) * 60;
        });

        document.getElementById('longBreak')?.addEventListener('change', (e) => {
            this.pomodoro.longBreak = parseInt(e.target.value) * 60;
        });

        // Enhanced keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 't':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                    case 'e':
                        e.preventDefault();
                        this.exportData();
                        break;
                    case 'p':
                        e.preventDefault();
                        this.openPomodoroModal();
                        break;
                }
            }
        });
    }

    // ===== INITIALIZATION UPDATES =====
    initAdvancedFeatures() {
        this.initNotificationSystem();
        this.initPomodoroSystem();
        this.setupAdvancedEventListeners();
        this.updateGlobalProgress();
        
        // Welcome notification for new users
        if (this.tasks.length === 0 && this.notifications.length === 0) {
            this.addNotification(
                '🎉 Bem-vindo ao TaskFlow Pro!',
                'Comece criando sua primeira tarefa e explore todas as funcionalidades.',
                'success',
                true
            );
        }
    }
}


// ===== INITIALIZE APPLICATION =====
let taskFlow;

document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing TaskFlow Pro...');
    taskFlow = new TaskFlowPro();
    window.taskFlow = taskFlow;
    console.log('TaskFlow Pro initialized successfully');
});

