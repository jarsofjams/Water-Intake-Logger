document.addEventListener('DOMContentLoaded', () => {
    const sessionUser = sessionStorage.getItem('aquabyte_user');
    if (!sessionUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = JSON.parse(sessionUser);
    const usernameElement = document.getElementById('username');
    if (usernameElement) usernameElement.textContent = user.username;
    
    loadHistory();
    setupEventListeners();
});

async function loadHistory() {
    try {
        const response = await fetch('http://localhost:3000/api/logs');
        const result = await response.json();
        
        if (result.success) {
            renderHistoryTable(result.data);
            updateSummaryStats(result.data);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function renderHistoryTable(logs) {
    const tbody = document.getElementById('historyTableBody');
    const noHistoryMessage = document.getElementById('noHistoryMessage');
    
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (logs.length === 0) {
        if (noHistoryMessage) noHistoryMessage.style.display = 'block';
        return;
    }
    
    if (noHistoryMessage) noHistoryMessage.style.display = 'none';
    
    logs.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
    
    logs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.date}</td>
            <td>${log.time}</td>
            <td><span class="badge badge-${log.type.toLowerCase()}">${log.type}</span></td>
            <td>${log.amount}ml</td>
        `;
        tbody.appendChild(row);
    });
}

function updateSummaryStats(logs) {
    const totalLogsElement = document.getElementById('totalLogs');
    const totalIntakeElement = document.getElementById('totalIntake');
    const dailyAverageElement = document.getElementById('dailyAverage');
    
    if (totalLogsElement) totalLogsElement.textContent = logs.length;
    
    const totalIntake = logs.reduce((sum, log) => sum + log.amount, 0);
    if (totalIntakeElement) totalIntakeElement.textContent = `${totalIntake}ml`;
    
    const dailyTotals = {};
    logs.forEach(log => {
        if (!dailyTotals[log.date]) dailyTotals[log.date] = 0;
        dailyTotals[log.date] += log.amount;
    });
    
    const uniqueDays = Object.keys(dailyTotals).length;
    const dailyAverage = uniqueDays > 0 ? Math.round(totalIntake / uniqueDays) : 0;
    
    if (dailyAverageElement) dailyAverageElement.textContent = `${dailyAverage}ml`;
}

function setupEventListeners() {
    const dateFilter = document.getElementById('dateFilter');
    const filterBtn = document.getElementById('filterBtn');
    const clearFilterBtn = document.getElementById('clearFilterBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const modal = document.getElementById('logoutModal');
    const confirmBtn = document.getElementById('confirmLogout');
    const cancelBtn = document.getElementById('cancelLogout');

    if (filterBtn) {
        filterBtn.addEventListener('click', () => {
            const selectedDate = dateFilter.value;
            if (selectedDate) loadFilteredHistory(selectedDate);
        });
    }
    
    if (clearFilterBtn) {
        clearFilterBtn.addEventListener('click', () => {
            dateFilter.value = '';
            loadHistory();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = 'login.html';
        });
    }
}

async function loadFilteredHistory(date) {
    try {
        const response = await fetch(`http://localhost:3000/api/logs?date=${date}`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            renderHistoryTable(result.data);
            updateSummaryStats(result.data);
        } else {
            alert(`No History for this day: ${date}`);
            renderHistoryTable([]);
            updateSummaryStats([]);
        }
    } catch (error) {
        console.error('Error:', error);
        renderHistoryTable([]);
        updateSummaryStats([]);
    }
}