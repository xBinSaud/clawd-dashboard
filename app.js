// ===== Clawd Command Center - Main Application =====

// Configuration
const CONFIG = {
    dataPath: './data/',
    refreshInterval: 30000, // 30 seconds
    gatewayUrl: 'http://localhost:18789',
    gatewayToken: '34cc997f4b8b0f7aa5d03041346c85e2dccd32970cebc486'
};

// State
let state = {
    status: 'checking',
    currentTask: null,
    tasks: [],
    projects: [],
    issues: [],
    improvements: [],
    timeline: [],
    notes: ''
};

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    loadAllData();
    setupEventListeners();
    startAutoRefresh();
    checkClawdStatus();
});

// ===== Data Loading =====
async function loadAllData() {
    try {
        // Load from localStorage for now (can be replaced with file system later)
        const savedState = localStorage.getItem('clawdDashboard');
        if (savedState) {
            const parsed = JSON.parse(savedState);
            state = { ...state, ...parsed };
        }
        
        // Try to load from data files
        await loadDataFiles();
        
        renderAll();
        updateLastRefresh();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

async function loadDataFiles() {
    try {
        // Try to fetch status from files
        const files = ['status.json', 'tasks.json', 'projects.json', 'issues.json', 'notes.json'];
        
        for (const file of files) {
            try {
                const response = await fetch(`data/${file}`);
                if (response.ok) {
                    const data = await response.json();
                    const key = file.replace('.json', '');
                    if (key === 'status') {
                        state.status = data.status || 'waiting';
                        state.currentTask = data.currentTask || null;
                    } else if (key === 'notes') {
                        state.notes = data.content || '';
                    } else {
                        state[key] = data;
                    }
                }
            } catch (e) {
                // File doesn't exist, continue
            }
        }
    } catch (error) {
        console.log('Using localStorage data');
    }
}

function saveAllData() {
    localStorage.setItem('clawdDashboard', JSON.stringify(state));
}

// ===== Clawd Status Check =====
async function checkClawdStatus() {
    const indicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const statusDetail = document.getElementById('statusDetail');
    const activityBadge = document.getElementById('activityBadge');
    
    try {
        // Try to ping Gateway
        const response = await fetch(`${CONFIG.gatewayUrl}/api/status`, {
            headers: {
                'Authorization': `Bearer ${CONFIG.gatewayToken}`
            },
            mode: 'cors'
        }).catch(() => null);
        
        if (response && response.ok) {
            const data = await response.json();
            
            if (state.currentTask) {
                indicator.className = 'status-indicator working';
                indicator.innerHTML = '⚙️';
                statusText.textContent = 'يعمل على مهمة';
                statusDetail.textContent = state.currentTask.title || 'مهمة قيد التنفيذ';
                activityBadge.textContent = 'WORKING';
                activityBadge.className = 'badge badge-live';
            } else {
                indicator.className = 'status-indicator online';
                indicator.innerHTML = '✓';
                statusText.textContent = 'متصل وجاهز';
                statusDetail.textContent = 'في انتظار الأوامر';
                activityBadge.textContent = 'READY';
                activityBadge.className = 'badge badge-live';
            }
        } else {
            throw new Error('Gateway not responding');
        }
    } catch (error) {
        // Check if we have recent activity in localStorage
        const lastActivity = localStorage.getItem('lastClawdActivity');
        const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
        
        if (lastActivity && parseInt(lastActivity) > fiveMinutesAgo) {
            indicator.className = 'status-indicator online';
            indicator.innerHTML = '✓';
            statusText.textContent = 'نشط';
            statusDetail.textContent = 'آخر نشاط: منذ قليل';
        } else {
            indicator.className = 'status-indicator offline';
            indicator.innerHTML = '✕';
            statusText.textContent = 'غير متصل';
            statusDetail.textContent = 'لا يمكن الوصول للـ Gateway';
            activityBadge.textContent = 'OFFLINE';
            activityBadge.className = 'badge';
            activityBadge.style.background = '#ef4444';
        }
    }
}

// ===== Rendering Functions =====
function renderAll() {
    renderCurrentTask();
    renderTasks();
    renderProjects();
    renderIssues();
    renderImprovements();
    renderTimeline();
    renderNotes();
    updateStats();
}

function renderCurrentTask() {
    const taskStatus = document.getElementById('currentTaskStatus');
    const taskDetails = document.getElementById('currentTaskDetails');
    const taskProgress = document.getElementById('taskProgress');
    
    if (state.currentTask) {
        taskStatus.textContent = state.currentTask.status || 'قيد التنفيذ';
        taskDetails.innerHTML = `
            <h4>${state.currentTask.title}</h4>
            <p>${state.currentTask.description || ''}</p>
            ${state.currentTask.steps ? `
                <div class="task-steps">
                    <strong>الخطوات:</strong>
                    <ul>
                        ${state.currentTask.steps.map((step, i) => `
                            <li class="${step.done ? 'done' : ''}">${step.text}</li>
                        `).join('')}
                    </ul>
                </div>
            ` : ''}
        `;
        
        if (state.currentTask.progress !== undefined) {
            taskProgress.style.display = 'flex';
            document.getElementById('progressFill').style.width = `${state.currentTask.progress}%`;
            document.getElementById('progressText').textContent = `${state.currentTask.progress}%`;
        } else {
            taskProgress.style.display = 'none';
        }
    } else {
        taskStatus.textContent = 'في انتظار الأوامر';
        taskDetails.innerHTML = '<p>لا يوجد مهمة قيد التنفيذ حالياً</p>';
        taskProgress.style.display = 'none';
    }
}

function renderTasks() {
    const container = document.getElementById('tasksList');
    
    if (state.tasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p class="empty-state-text">لا توجد مهام حالياً<br>أضف مهمة جديدة للبدء</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.tasks.map((task, index) => `
        <div class="task-item priority-${task.priority}" data-status="${task.status}">
            <div class="task-checkbox ${task.status === 'completed' ? 'checked' : ''}" 
                 onclick="toggleTask(${index})"></div>
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                ${task.description ? `<div class="task-desc">${task.description}</div>` : ''}
                <div class="task-meta">
                    <span class="task-tag">${getPriorityLabel(task.priority)}</span>
                    <span class="task-tag">${getStatusLabel(task.status)}</span>
                    ${task.project ? `<span class="task-tag">📁 ${task.project}</span>` : ''}
                    <span class="task-tag">📅 ${formatDate(task.created)}</span>
                </div>
            </div>
            <button class="btn-small" onclick="deleteTask(${index})" style="margin-right: auto;">🗑️</button>
        </div>
    `).join('');
    
    // Setup filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterTasks(btn.dataset.filter);
        });
    });
}

function renderProjects() {
    const container = document.getElementById('projectsGrid');
    
    // Add default projects if empty
    if (state.projects.length === 0) {
        state.projects = [
            {
                id: 1,
                name: 'RunTerra',
                description: 'تطبيق موبايل للركض والتمارين',
                status: 'in-progress',
                progress: 40
            },
            {
                id: 2,
                name: 'Clawd Dashboard',
                description: 'لوحة تحكم لمتابعة Clawd',
                status: 'in-progress',
                progress: 80
            }
        ];
        saveAllData();
    }
    
    container.innerHTML = state.projects.map((project, index) => `
        <div class="project-card" onclick="openProject(${index})">
            <span class="project-status ${project.status}">${getProjectStatusLabel(project.status)}</span>
            <h4 class="project-name">${project.name}</h4>
            <p class="project-desc">${project.description}</p>
            <div class="project-progress">
                <div class="project-progress-fill" style="width: ${project.progress || 0}%"></div>
            </div>
        </div>
    `).join('');
    
    // Update project select in task modal
    const projectSelect = document.getElementById('taskProject');
    projectSelect.innerHTML = '<option value="">بدون مشروع</option>' +
        state.projects.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
}

function renderIssues() {
    const container = document.getElementById('issuesList');
    
    if (state.issues.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🐛</div>
                <p class="empty-state-text">لا توجد مشاكل مسجلة<br>هذا شيء جيد! 🎉</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.issues.map((issue, index) => `
        <div class="issue-item ${issue.type}">
            <div class="issue-header">
                <span class="issue-type">${getIssueTypeLabel(issue.type)}</span>
                <span class="issue-date">${formatDate(issue.date)}</span>
            </div>
            <div class="issue-title">${issue.title}</div>
            <div class="issue-desc">${issue.description}</div>
            ${issue.solution ? `
                <div class="issue-solution">
                    <strong>✅ الحل:</strong> ${issue.solution}
                </div>
            ` : ''}
        </div>
    `).join('');
}

function renderImprovements() {
    const container = document.getElementById('improvementsList');
    
    // Default improvements
    if (state.improvements.length === 0) {
        state.improvements = [
            {
                icon: '🎤',
                title: 'إضافة Whisper للصوتيات',
                description: 'تفعيل تحويل الرسائل الصوتية لنص'
            },
            {
                icon: '📹',
                title: 'API إنتاج فيديو',
                description: 'إضافة قدرة إنشاء فيديوهات احترافية'
            },
            {
                icon: '🔍',
                title: 'بحث متقدم',
                description: 'تحسين نظام البحث ليشمل يوتيوب والمواقع'
            }
        ];
        saveAllData();
    }
    
    container.innerHTML = state.improvements.map(item => `
        <div class="improvement-item">
            <span class="improvement-icon">${item.icon}</span>
            <div class="improvement-content">
                <div class="improvement-title">${item.title}</div>
                <div class="improvement-desc">${item.description}</div>
            </div>
        </div>
    `).join('');
}

function renderTimeline() {
    const container = document.getElementById('timeline');
    
    if (state.timeline.length === 0) {
        state.timeline = [
            {
                time: new Date().toISOString(),
                title: '🚀 تم إنشاء Dashboard',
                description: 'تم إطلاق Clawd Command Center'
            }
        ];
        saveAllData();
    }
    
    container.innerHTML = state.timeline.slice(0, 10).map(event => `
        <div class="timeline-item">
            <div class="timeline-time">${formatDateTime(event.time)}</div>
            <div class="timeline-title">${event.title}</div>
            <div class="timeline-desc">${event.description}</div>
        </div>
    `).join('');
}

function renderNotes() {
    document.getElementById('userNotes').value = state.notes;
}

function updateStats() {
    const activeTasks = state.tasks.filter(t => t.status !== 'completed').length;
    const completedToday = state.tasks.filter(t => 
        t.status === 'completed' && 
        isToday(new Date(t.completedAt))
    ).length;
    const issuesCount = state.issues.length;
    
    document.getElementById('tasksCount').textContent = activeTasks;
    document.getElementById('completedCount').textContent = completedToday;
    document.getElementById('issuesCount').textContent = issuesCount;
}

// ===== Event Handlers =====
function setupEventListeners() {
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
        }
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            openTaskModal();
        }
    });
}

// ===== Task Functions =====
function openTaskModal() {
    document.getElementById('taskModal').classList.add('active');
    document.getElementById('taskTitle').focus();
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
    clearTaskForm();
}

function clearTaskForm() {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('taskPriority').value = 'medium';
    document.getElementById('taskProject').value = '';
}

function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const project = document.getElementById('taskProject').value;
    
    if (!title) {
        alert('الرجاء إدخال عنوان المهمة');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        title,
        description,
        priority,
        project,
        status: 'pending',
        created: new Date().toISOString()
    };
    
    state.tasks.unshift(newTask);
    addTimelineEvent(`📋 مهمة جديدة: ${title}`, `تم إضافة مهمة بأولوية ${getPriorityLabel(priority)}`);
    
    saveAllData();
    renderTasks();
    renderTimeline();
    updateStats();
    closeTaskModal();
}

function toggleTask(index) {
    const task = state.tasks[index];
    if (task.status === 'completed') {
        task.status = 'pending';
        task.completedAt = null;
    } else {
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        addTimelineEvent(`✅ تم إنجاز: ${task.title}`, 'مهمة مكتملة');
    }
    
    saveAllData();
    renderTasks();
    renderTimeline();
    updateStats();
}

function deleteTask(index) {
    if (confirm('هل تريد حذف هذه المهمة؟')) {
        const task = state.tasks[index];
        state.tasks.splice(index, 1);
        addTimelineEvent(`🗑️ تم حذف: ${task.title}`, 'مهمة محذوفة');
        
        saveAllData();
        renderTasks();
        renderTimeline();
        updateStats();
    }
}

function filterTasks(filter) {
    const items = document.querySelectorAll('.task-item');
    items.forEach(item => {
        if (filter === 'all') {
            item.style.display = 'flex';
        } else if (filter === 'pending') {
            item.style.display = item.dataset.status === 'pending' ? 'flex' : 'none';
        } else if (filter === 'in-progress') {
            item.style.display = item.dataset.status === 'in-progress' ? 'flex' : 'none';
        } else if (filter === 'completed') {
            item.style.display = item.dataset.status === 'completed' ? 'flex' : 'none';
        }
    });
}

// ===== Project Functions =====
function openProjectModal() {
    document.getElementById('projectModal').classList.add('active');
    document.getElementById('projectName').focus();
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
}

function saveProject() {
    const name = document.getElementById('projectName').value.trim();
    const description = document.getElementById('projectDescription').value.trim();
    const status = document.getElementById('projectStatus').value;
    
    if (!name) {
        alert('الرجاء إدخال اسم المشروع');
        return;
    }
    
    const newProject = {
        id: Date.now(),
        name,
        description,
        status,
        progress: 0,
        created: new Date().toISOString()
    };
    
    state.projects.push(newProject);
    addTimelineEvent(`🚀 مشروع جديد: ${name}`, description);
    
    saveAllData();
    renderProjects();
    renderTimeline();
    closeProjectModal();
}

function openProject(index) {
    const project = state.projects[index];
    alert(`مشروع: ${project.name}\n\nالوصف: ${project.description}\n\nالحالة: ${getProjectStatusLabel(project.status)}\n\nالتقدم: ${project.progress}%`);
}

// ===== Issue Functions =====
function openIssueModal() {
    document.getElementById('issueModal').classList.add('active');
    document.getElementById('issueTitle').focus();
}

function closeIssueModal() {
    document.getElementById('issueModal').classList.remove('active');
}

function saveIssue() {
    const type = document.getElementById('issueType').value;
    const title = document.getElementById('issueTitle').value.trim();
    const description = document.getElementById('issueDescription').value.trim();
    const solution = document.getElementById('issueSolution').value.trim();
    
    if (!title) {
        alert('الرجاء إدخال عنوان');
        return;
    }
    
    const newIssue = {
        id: Date.now(),
        type,
        title,
        description,
        solution,
        date: new Date().toISOString()
    };
    
    state.issues.unshift(newIssue);
    addTimelineEvent(`${getIssueTypeLabel(type)} ${title}`, description);
    
    saveAllData();
    renderIssues();
    renderTimeline();
    updateStats();
    closeIssueModal();
    
    // Clear form
    document.getElementById('issueTitle').value = '';
    document.getElementById('issueDescription').value = '';
    document.getElementById('issueSolution').value = '';
}

// ===== Notes Functions =====
function saveNotes() {
    state.notes = document.getElementById('userNotes').value;
    saveAllData();
    
    // Also save to file for Clawd to read
    saveNotesToFile();
    
    addTimelineEvent('📝 تم تحديث الملاحظات', 'ملاحظات جديدة لـ Clawd');
    renderTimeline();
    
    alert('تم حفظ الملاحظات! سيقرأها Clawd في الجلسة القادمة.');
}

async function saveNotesToFile() {
    try {
        // This will create a file that Clawd can read
        const notesData = {
            content: state.notes,
            updated: new Date().toISOString()
        };
        
        // Save to localStorage for now
        localStorage.setItem('clawdNotes', JSON.stringify(notesData));
    } catch (error) {
        console.error('Error saving notes:', error);
    }
}

// ===== Timeline Functions =====
function addTimelineEvent(title, description) {
    state.timeline.unshift({
        time: new Date().toISOString(),
        title,
        description
    });
    
    // Keep only last 50 events
    if (state.timeline.length > 50) {
        state.timeline = state.timeline.slice(0, 50);
    }
}

// ===== Utility Functions =====
function refreshAll() {
    loadAllData();
    checkClawdStatus();
}

function startAutoRefresh() {
    setInterval(() => {
        checkClawdStatus();
        updateLastRefresh();
    }, CONFIG.refreshInterval);
}

function updateLastRefresh() {
    const now = new Date();
    document.getElementById('lastUpdate').textContent = 
        `آخر تحديث: ${now.toLocaleTimeString('ar-SA')}`;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ar-SA');
}

function formatDateTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.toLocaleDateString('ar-SA')} ${date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`;
}

function isToday(date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
}

function getPriorityLabel(priority) {
    const labels = {
        low: '🟢 منخفضة',
        medium: '🟡 متوسطة',
        high: '🟠 عالية',
        urgent: '🔴 عاجلة'
    };
    return labels[priority] || priority;
}

function getStatusLabel(status) {
    const labels = {
        pending: '⏳ معلقة',
        'in-progress': '🔄 قيد التنفيذ',
        completed: '✅ منجزة'
    };
    return labels[status] || status;
}

function getProjectStatusLabel(status) {
    const labels = {
        planning: '📝 تخطيط',
        'in-progress': '🔨 قيد التنفيذ',
        testing: '🧪 اختبار',
        completed: '✅ مكتمل',
        paused: '⏸️ متوقف'
    };
    return labels[status] || status;
}

function getIssueTypeLabel(type) {
    const labels = {
        bug: '🐛 مشكلة',
        lesson: '📚 درس مستفاد',
        improvement: '💡 فكرة تحسين'
    };
    return labels[type] || type;
}

// ===== Export for Clawd Integration =====
window.ClawdDashboard = {
    updateStatus: (status, task) => {
        state.status = status;
        state.currentTask = task;
        localStorage.setItem('lastClawdActivity', Date.now().toString());
        renderCurrentTask();
        checkClawdStatus();
    },
    
    addTask: (task) => {
        state.tasks.unshift(task);
        saveAllData();
        renderTasks();
        updateStats();
    },
    
    completeTask: (taskId) => {
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = 'completed';
            task.completedAt = new Date().toISOString();
            saveAllData();
            renderTasks();
            updateStats();
        }
    },
    
    addIssue: (issue) => {
        state.issues.unshift(issue);
        saveAllData();
        renderIssues();
        updateStats();
    },
    
    getNotes: () => state.notes,
    
    getState: () => state
};

console.log('🤖 Clawd Command Center initialized');
console.log('Use window.ClawdDashboard API to interact programmatically');
