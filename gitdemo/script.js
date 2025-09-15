// 待办事项应用
class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.nextId = this.todos.length > 0 ? Math.max(...this.todos.map(todo => todo.id)) + 1 : 1;
        
        this.initializeElements();
        this.bindEvents();
        this.render();
    }
    
    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.totalCount = document.getElementById('totalCount');
        this.pendingCount = document.getElementById('pendingCount');
        this.completedCount = document.getElementById('completedCount');
    }
    
    bindEvents() {
        // 添加待办事项
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
        
        // 筛选按钮
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }
    
    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) {
            this.showMessage('请输入待办事项内容！', 'error');
            return;
        }
        
        const todo = {
            id: this.nextId++,
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveTodos();
        this.render();
        this.showMessage('待办事项添加成功！', 'success');
    }
    
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }
    
    deleteTodo(id) {
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if (todoElement) {
            todoElement.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(t => t.id !== id);
                this.saveTodos();
                this.render();
                this.showMessage('待办事项已删除！', 'success');
            }, 300);
        }
    }
    
    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;
        
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        const textElement = todoElement.querySelector('.todo-text');
        const actionsElement = todoElement.querySelector('.todo-actions');
        
        // 创建编辑输入框
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = todo.text;
        editInput.maxLength = 100;
        
        // 创建保存和取消按钮
        const saveBtn = document.createElement('button');
        saveBtn.textContent = '保存';
        saveBtn.className = 'edit-btn';
        saveBtn.style.background = '#28a745';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = '取消';
        cancelBtn.className = 'edit-btn';
        cancelBtn.style.background = '#6c757d';
        
        // 进入编辑模式
        todoElement.classList.add('editing');
        textElement.style.display = 'none';
        actionsElement.style.display = 'none';
        
        // 插入编辑元素
        textElement.parentNode.insertBefore(editInput, textElement);
        textElement.parentNode.insertBefore(saveBtn, editInput.nextSibling);
        textElement.parentNode.insertBefore(cancelBtn, saveBtn.nextSibling);
        
        // 聚焦并选中文本
        editInput.focus();
        editInput.select();
        
        // 保存功能
        const saveEdit = () => {
            const newText = editInput.value.trim();
            if (!newText) {
                this.showMessage('待办事项内容不能为空！', 'error');
                return;
            }
            
            todo.text = newText;
            this.saveTodos();
            this.render();
            this.showMessage('待办事项已更新！', 'success');
        };
        
        // 取消功能
        const cancelEdit = () => {
            this.render();
        };
        
        // 绑定事件
        saveBtn.addEventListener('click', saveEdit);
        cancelBtn.addEventListener('click', cancelEdit);
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveEdit();
            } else if (e.key === 'Escape') {
                cancelEdit();
            }
        });
        
        // 点击外部取消编辑
        const handleClickOutside = (e) => {
            if (!todoElement.contains(e.target)) {
                cancelEdit();
                document.removeEventListener('click', handleClickOutside);
            }
        };
        
        setTimeout(() => {
            document.addEventListener('click', handleClickOutside);
        }, 100);
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新筛选按钮状态
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }
    
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }
    
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const pending = total - completed;
        
        this.totalCount.textContent = `总计: ${total}`;
        this.pendingCount.textContent = `待完成: ${pending}`;
        this.completedCount.textContent = `已完成: ${completed}`;
    }
    
    render() {
        const filteredTodos = this.getFilteredTodos();
        
        // 清空列表
        this.todoList.innerHTML = '';
        
        // 更新统计
        this.updateStats();
        
        // 显示/隐藏空状态
        if (filteredTodos.length === 0) {
            this.emptyState.classList.add('show');
        } else {
            this.emptyState.classList.remove('show');
            
            // 渲染待办事项
            filteredTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.setAttribute('data-id', todo.id);
                
                li.innerHTML = `
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <div class="todo-actions">
                        <button class="edit-btn" onclick="app.editTodo(${todo.id})">编辑</button>
                        <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">删除</button>
                    </div>
                `;
                
                // 绑定复选框事件
                const checkbox = li.querySelector('.todo-checkbox');
                checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
                
                this.todoList.appendChild(li);
            });
        }
    }
    
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showMessage(message, type = 'info') {
        // 创建消息元素
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // 根据类型设置背景色
        switch (type) {
            case 'success':
                messageEl.style.background = '#28a745';
                break;
            case 'error':
                messageEl.style.background = '#dc3545';
                break;
            case 'warning':
                messageEl.style.background = '#ffc107';
                messageEl.style.color = '#333';
                break;
            default:
                messageEl.style.background = '#17a2b8';
        }
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(messageEl);
        
        // 3秒后自动移除
        setTimeout(() => {
            messageEl.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (messageEl.parentNode) {
                    messageEl.parentNode.removeChild(messageEl);
                }
            }, 300);
        }, 3000);
    }
    
    // 清空所有待办事项
    clearAll() {
        if (this.todos.length === 0) {
            this.showMessage('没有待办事项需要清空！', 'warning');
            return;
        }
        
        if (confirm('确定要清空所有待办事项吗？此操作不可撤销！')) {
            this.todos = [];
            this.nextId = 1;
            this.saveTodos();
            this.render();
            this.showMessage('所有待办事项已清空！', 'success');
        }
    }
    
    // 导出待办事项
    exportTodos() {
        if (this.todos.length === 0) {
            this.showMessage('没有待办事项可以导出！', 'warning');
            return;
        }
        
        const data = {
            todos: this.todos,
            exportDate: new Date().toISOString(),
            total: this.todos.length,
            completed: this.todos.filter(t => t.completed).length,
            pending: this.todos.filter(t => !t.completed).length
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `todos_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('待办事项已导出！', 'success');
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
    
    // 添加键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter 添加待办事项
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            app.addTodo();
        }
        
        // Escape 取消编辑
        if (e.key === 'Escape') {
            const editingItem = document.querySelector('.todo-item.editing');
            if (editingItem) {
                app.render();
            }
        }
    });
    
    // 添加右键菜单功能（可选）
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.todo-item')) {
            e.preventDefault();
            // 可以在这里添加右键菜单功能
        }
    });
});

// 页面卸载前保存数据
window.addEventListener('beforeunload', () => {
    if (app) {
        app.saveTodos();
    }
});
