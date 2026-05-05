document.addEventListener('DOMContentLoaded', async () => {
    const sessionUser = sessionStorage.getItem('aquabyte_user');
    if (!sessionUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(sessionUser);
    const usernameElement = document.getElementById('username');
    if (usernameElement) usernameElement.textContent = user.username;
    
    await loadDashboardData();
    setupEventListeners();
});

async function loadDashboardData() {
    try {
        const summaryResponse = await fetch('http://localhost:3000/api/dashboard');
        const summary = await summaryResponse.json();
        
        if (summary.success) {
            updateProgressCard(summary.data);
            window.currentDashboardData = summary.data;
        }
        
        await loadTodayLogs();
        
    } catch (error) {
        console.error(error);
        showError('Failed to load dashboard data');
    }
}

async function loadTodayLogs() {
    try {
        const response = await fetch('http://localhost:3000/api/logs/today');
        const result = await response.json();
        
        if (result.success) {
            renderLogsTable(result.data);
        }
    } catch (error) {
        console.error(error);
    }
}

function updateProgressCard(data) {
    const dailyGoalElement = document.getElementById('dailyGoal');
    const currentIntakeElement = document.getElementById('currentIntake');
    const progressBarElement = document.getElementById('progressBar');
    const progressTextElement = document.getElementById('progressText');
    
    if (dailyGoalElement) dailyGoalElement.textContent = `${data.todaySummary.goal}ml`;
    if (currentIntakeElement) currentIntakeElement.textContent = `${data.todaySummary.totalIntake}ml`;
    if (progressBarElement) progressBarElement.style.width = `${data.todaySummary.progress}%`;
    if (progressTextElement) progressTextElement.textContent = `${Math.round(data.todaySummary.progress)}%`;
    
    if (data.todaySummary.goalReached) {
        progressBarElement.style.background = 'linear-gradient(90deg, #22C55E, #15803d)';
    }
}

function renderLogsTable(logs) {
    const tbody = document.getElementById('logsTableBody');
    const noLogsMessage = document.getElementById('noLogsMessage');
    
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!logs || logs.length === 0) {
        if (noLogsMessage) noLogsMessage.style.display = 'block';
        return;
    }
    
    if (noLogsMessage) noLogsMessage.style.display = 'none';
    
    logs.sort((a, b) => b.time.localeCompare(a.time));
    
    logs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.time}</td>
            <td><span class="badge badge-${log.type.toLowerCase()}">${log.type}</span></td>
            <td>${log.amount}ml</td>
            <td>
                <button class="btn-small btn-edit" onclick="editLog('${log.id}', ${log.amount})">
                    <i data-lucide="edit-2"></i>
                </button>
                <button class="btn-small btn-delete" onclick="deleteLog('${log.id}')">
                    <i data-lucide="trash-2"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
    lucide.createIcons();
}

function setupEventListeners() {
    const updateGoalBtn = document.getElementById('updateGoalBtn');
    const goalInput = document.getElementById('goalInput');
    
    if (updateGoalBtn && goalInput) {
        updateGoalBtn.addEventListener('click', async () => {
            const selectedGender = document.querySelector('input[name="gender"]:checked');
            const newGoal = parseInt(goalInput.value);
            
            if (!selectedGender || !newGoal) {
                showCenteredPopup('Please select gender and enter a valid goal');
                return;
            }
            
            try {
                const response = await fetch('http://localhost:3000/api/dashboard/goal', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ dailyGoal: newGoal })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showCenteredPopup('Goal updated successfully!');
                    const sessionUser = JSON.parse(sessionStorage.getItem('aquabyte_user') || '{}');
                    sessionUser.dailyGoal = newGoal;
                    sessionStorage.setItem('aquabyte_user', JSON.stringify(sessionUser));
                    await loadDashboardData();
                }
            } catch (error) {
                showCenteredPopup('Network error.');
            }
        });
    }
    
    const typeButtons = document.querySelectorAll('.type-btn');
    let selectedDrinkType = 'Water';
    
    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedDrinkType = btn.dataset.type;
        });
    });
    
    const quickAddButtons = document.querySelectorAll('.btn-outline');
    const addCustomBtn = document.getElementById('addCustomBtn');
    const customAmountInput = document.getElementById('customAmount');
    
    quickAddButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const amount = parseInt(btn.getAttribute('data-amount'));
            if (amount) await addWaterLog(selectedDrinkType, amount);
        });
    });

    if (addCustomBtn) {
        addCustomBtn.addEventListener('click', async () => {
            const amount = parseInt(customAmountInput.value);
            if (!amount || amount <= 0) {
                showCenteredPopup('Please enter a valid amount');
                return;
            }
            await addWaterLog(selectedDrinkType, amount);
            customAmountInput.value = '';
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            showLogoutConfirmation();
        });
    }
}

async function addWaterLog(type, amount) {
    if (window.currentDashboardData) {
        const { totalIntake, goal } = window.currentDashboardData.todaySummary;
        if (totalIntake + amount > goal) {
            showCenteredPopup("You already reached your limit, If you want to drink more update your goal");
            return;
        }
    }

    try {
        const response = await fetch('http://localhost:3000/api/logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: type,
                amount: amount,
                date: new Date().toISOString().split('T')[0],
                time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
            })
        });
        
        const result = await response.json();
        if (result.success) {
            await loadDashboardData();
        }
    } catch (error) {
        showCenteredPopup('Network error.');
    }
}

function showLogoutConfirmation() {
    createActionPopup('Are you sure you want to logout?', 'YES', 'NO', async () => {
        try {
            const response = await fetch('http://localhost:3000/api/auth/logout', { method: 'POST' });
            const result = await response.json();
            if (result.success) {
                sessionStorage.clear();
                window.location.href = 'login.html';
            }
        } catch (error) {
            console.error(error);
        }
    });
}

async function deleteLog(id) {
    createActionPopup('Delete this log?', 'DELETE', 'CANCEL', async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/logs/${id}`, { method: 'DELETE' });
            const result = await response.json();
            if (result.success) await loadDashboardData();
        } catch (error) {
            console.error(error);
        }
    }, true);
}

async function editLog(id, currentAmount) {
    const existingPopup = document.querySelector('.centered-popup');
    if (existingPopup) existingPopup.remove();

    const popup = document.createElement('div');
    popup.className = 'centered-popup';
    popup.innerHTML = `
        <div class="popup-content">
            <p>Edit Amount (ml)</p>
            <input type="number" id="editAmountInput" value="${currentAmount}" style="width: 100%; padding: 10px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #ddd; text-align: center; font-size: 1.1rem;">
            <div class="popup-buttons">
                <button id="saveEdit">SAVE</button>
                <button id="cancelEdit">CANCEL</button>
            </div>
        </div>
    `;

    applyPopupStyles(popup);
    document.body.appendChild(popup);

    popup.querySelector('#cancelEdit').onclick = () => popup.remove();
    popup.querySelector('#saveEdit').onclick = async () => {
        const newAmount = parseInt(document.getElementById('editAmountInput').value);
        if (newAmount && !isNaN(newAmount)) {
            try {
                const response = await fetch(`http://localhost:3000/api/logs/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: newAmount })
                });
                const result = await response.json();
                if (result.success) {
                    popup.remove();
                    await loadDashboardData();
                }
            } catch (error) {
                console.error(error);
            }
        }
    };
}

function createActionPopup(message, confirmText, cancelText, onConfirm, isDanger = false) {
    const existingPopup = document.querySelector('.centered-popup');
    if (existingPopup) existingPopup.remove();

    const popup = document.createElement('div');
    popup.className = 'centered-popup';
    popup.innerHTML = `
        <div class="popup-content">
            <p>${message}</p>
            <div class="popup-buttons">
                <button id="actionConfirm">${confirmText}</button>
                <button id="actionCancel">${cancelText}</button>
            </div>
        </div>
    `;

    applyPopupStyles(popup, isDanger);
    document.body.appendChild(popup);

    popup.querySelector('#actionCancel').onclick = () => popup.remove();
    popup.querySelector('#actionConfirm').onclick = async () => {
        await onConfirm();
        popup.remove();
    };
}

function applyPopupStyles(popup, isDanger = false) {
    popup.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.6); display: flex;
        justify-content: center; align-items: center; z-index: 1000;
        backdrop-filter: blur(4px);
    `;
    const content = popup.querySelector('.popup-content');
    content.style.cssText = `
        background: white; padding: 30px; border-radius: 20px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4); text-align: center;
        max-width: 350px; width: 90%;
    `;
    content.querySelector('p').style.cssText = `margin-bottom: 25px; color: #15803d; font-weight: 700; font-size: 1.2rem;`;
    const buttons = popup.querySelector('.popup-buttons');
    if (buttons) buttons.style.cssText = `display: flex; gap: 15px; justify-content: center;`;

    const btnBase = `padding: 12px 25px; border: none; border-radius: 10px; font-weight: 800; cursor: pointer; flex: 1;`;
    const confirmBtn = popup.querySelector('button[id*="Confirm"]') || popup.querySelector('#saveEdit');
    const cancelBtn = popup.querySelector('button[id*="Cancel"]') || popup.querySelector('#cancelEdit');

    if (confirmBtn) confirmBtn.style.cssText = btnBase + `background: ${isDanger ? '#dc2626' : '#16a34a'}; color: white;`;
    if (cancelBtn) cancelBtn.style.cssText = btnBase + `background: #e2e8f0; color: #475569;`;
}

function showCenteredPopup(message) {
    const existingPopup = document.querySelector('.centered-popup');
    if (existingPopup) existingPopup.remove();
    
    const popup = document.createElement('div');
    popup.className = 'centered-popup';
    popup.innerHTML = `
        <div class="popup-content">
            <p>${message}</p>
            <button id="okBtn">OK</button>
        </div>
    `;
    
    applyPopupStyles(popup);
    const okBtn = popup.querySelector('#okBtn');
    okBtn.style.cssText = `background: #16a34a; color: white; border: none; padding: 12px 30px; border-radius: 10px; cursor: pointer; font-weight: 800;`;
    okBtn.onclick = () => popup.remove();
    
    document.body.appendChild(popup);
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => errorElement.style.display = 'none', 5000);
    }
}