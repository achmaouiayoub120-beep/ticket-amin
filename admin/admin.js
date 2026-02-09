/**
 * ADMIN DASHBOARD - JAVASCRIPT
 * Core admin functionality, auth check, toast, sidebar, API calls
 */

const ADMIN_API = '../backend/admin.php';
const AUTH_API = '../backend/auth.php';

/* ============================================
   AUTH & INIT
   ============================================ */

async function checkAdminAuth() {
    try {
        const response = await fetch(`${AUTH_API}?action=check`);
        const data = await response.json();
        
        if (!data.success || !data.data || data.data.role !== 'admin') {
            window.location.href = '../frontend/login.html';
            return false;
        }
        
        // Update sidebar user info
        const name = `${data.data.prenom} ${data.data.nom}`;
        const avatar = document.getElementById('userAvatarSidebar');
        const nameEl = document.getElementById('userNameSidebar');
        if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
        if (nameEl) nameEl.textContent = name;
        
        return true;
    } catch (error) {
        window.location.href = '../frontend/login.html';
        return false;
    }
}

async function logout() {
    try {
        await fetch(`${AUTH_API}?action=logout`);
    } catch(e) {}
    window.location.href = '../frontend/login.html';
}

/* ============================================
   UTILITY
   ============================================ */

function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'MAD'
    }).format(price);
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateShort(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short'
    });
}

function getStatusBadge(status) {
    const map = {
        'paye': '<span class="badge badge-success">Paye</span>',
        'reserve': '<span class="badge badge-warning">Reserve</span>',
        'annule': '<span class="badge badge-danger">Annule</span>',
        'a_venir': '<span class="badge badge-info">A venir</span>',
        'en_cours': '<span class="badge badge-warning">En cours</span>',
        'termine': '<span class="badge badge-neutral">Termine</span>',
        'active': '<span class="badge badge-success">Actif</span>',
        'blocked': '<span class="badge badge-danger">Bloque</span>',
        'admin': '<span class="badge badge-info">Admin</span>',
        'user': '<span class="badge badge-neutral">User</span>'
    };
    return map[status] || `<span class="badge badge-neutral">${status}</span>`;
}

/* ============================================
   TOAST NOTIFICATIONS
   ============================================ */

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.success}"></i> ${message}`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ============================================
   SIDEBAR
   ============================================ */

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
}

// Highlight active page in sidebar
function highlightActivePage() {
    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
}

/* ============================================
   MODAL
   ============================================ */

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}

/* ============================================
   API HELPER
   ============================================ */

async function adminFetch(action, params = {}, method = 'GET') {
    try {
        let url = `${ADMIN_API}?action=${action}`;
        let options = { method };
        
        if (method === 'GET') {
            Object.keys(params).forEach(key => {
                if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
                    url += `&${key}=${encodeURIComponent(params[key])}`;
                }
            });
        } else {
            const formData = new FormData();
            formData.append('action', action);
            Object.keys(params).forEach(key => {
                formData.append(key, params[key]);
            });
            options.body = formData;
        }
        
        const response = await fetch(url, options);
        return await response.json();
    } catch (error) {
        console.error('Admin API Error:', error);
        return { success: false, message: 'Erreur reseau' };
    }
}

/* ============================================
   DASHBOARD
   ============================================ */

async function loadDashboard() {
    const loading = document.getElementById('loading');
    const content = document.getElementById('dashboardContent');
    
    const isAdmin = await checkAdminAuth();
    if (!isAdmin) return;
    
    try {
        // Load all data in parallel
        const [statsRes, ticketsRes, perMatchRes] = await Promise.all([
            adminFetch('dashboard_stats'),
            adminFetch('recent_tickets'),
            adminFetch('tickets_per_match')
        ]);
        
        loading.style.display = 'none';
        content.style.display = 'block';
        
        if (statsRes.success) {
            renderKPIs(statsRes.data);
        }
        
        if (perMatchRes.success) {
            renderCharts(perMatchRes.data);
        }
        
        if (ticketsRes.success) {
            renderRecentTickets(ticketsRes.data);
        }
    } catch (error) {
        loading.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><h3>Erreur de chargement</h3><p>Impossible de charger le dashboard</p></div>';
    }
}

function renderKPIs(stats) {
    const grid = document.getElementById('kpiGrid');
    if (!grid) return;
    
    grid.innerHTML = `
        <div class="kpi-card">
            <div class="kpi-header">
                <div class="kpi-icon green"><i class="fas fa-ticket-alt"></i></div>
                <span class="kpi-label">Billets vendus</span>
            </div>
            <div class="kpi-value">${stats.tickets_payes}</div>
            <div class="kpi-change positive">${stats.tickets_reserves} en attente</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-header">
                <div class="kpi-icon blue"><i class="fas fa-coins"></i></div>
                <span class="kpi-label">Revenus</span>
            </div>
            <div class="kpi-value">${formatPrice(stats.revenue)}</div>
            <div class="kpi-change neutral">Total encaisse</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-header">
                <div class="kpi-icon yellow"><i class="fas fa-futbol"></i></div>
                <span class="kpi-label">Matchs</span>
            </div>
            <div class="kpi-value">${stats.total_matchs}</div>
            <div class="kpi-change positive">${stats.matchs_a_venir} a venir</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-header">
                <div class="kpi-icon green"><i class="fas fa-users"></i></div>
                <span class="kpi-label">Utilisateurs</span>
            </div>
            <div class="kpi-value">${stats.total_users}</div>
            <div class="kpi-change neutral">${stats.total_stades} stades</div>
        </div>
    `;
}

function renderCharts(matchData) {
    const grid = document.getElementById('chartsGrid');
    if (!grid) return;
    
    // Find max for scaling
    const maxTickets = Math.max(...matchData.map(m => parseInt(m.nb_tickets) || 0), 1);
    
    const bars = matchData.slice(0, 8).map(m => {
        const height = Math.max(4, (parseInt(m.nb_tickets) / maxTickets) * 180);
        const label = `${m.equipe_domicile.split(' ')[0]} vs ${m.equipe_exterieure.split(' ')[0]}`;
        return `
            <div class="bar-item">
                <div class="bar-value">${m.nb_tickets}</div>
                <div class="bar" style="height: ${height}px"></div>
                <div class="bar-label" title="${label}">${label}</div>
            </div>
        `;
    }).join('');
    
    grid.innerHTML = `
        <div class="chart-card">
            <h3><i class="fas fa-chart-bar"></i> Billets par match (Top 8)</h3>
            <div class="bar-chart">${bars || '<div class="empty-state"><p>Aucune donnee</p></div>'}</div>
        </div>
        <div class="chart-card">
            <h3><i class="fas fa-trophy"></i> Matchs populaires</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
                ${matchData.slice(0, 5).map((m, i) => `
                    <div style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 8px; background: rgba(255,255,255,0.03);">
                        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--admin-accent-soft); color: var(--admin-accent); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem;">${i + 1}</div>
                        <div style="flex: 1;">
                            <div style="font-weight: 600; font-size: 0.88rem;">${m.equipe_domicile} vs ${m.equipe_exterieure}</div>
                            <div style="font-size: 0.75rem; color: var(--admin-text-muted);">${m.nb_tickets} billets - ${formatPrice(m.revenue)}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderRecentTickets(tickets) {
    const tbody = document.getElementById('recentTicketsBody');
    if (!tbody) return;
    
    if (!tickets || tickets.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding: 40px;">Aucun ticket</td></tr>';
        return;
    }
    
    tbody.innerHTML = tickets.map(t => `
        <tr>
            <td><span class="font-mono">${t.reference}</span></td>
            <td>
                <div style="font-weight: 600;">${t.user_prenom} ${t.user_nom}</div>
                <div style="font-size: 0.75rem; color: var(--admin-text-muted);">${t.user_email}</div>
            </td>
            <td>
                <div style="font-weight: 500;">${t.equipe_domicile} vs ${t.equipe_exterieure}</div>
                <div style="font-size: 0.75rem; color: var(--admin-text-muted);">${t.stade_nom}</div>
            </td>
            <td><span style="font-weight: 600;">${formatPrice(t.prix_total)}</span></td>
            <td>${getStatusBadge(t.statut)}</td>
            <td style="font-size: 0.8rem; color: var(--admin-text-muted);">${formatDate(t.created_at)}</td>
        </tr>
    `).join('');
}

/* ============================================
   INIT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    highlightActivePage();
    
    // Determine which page to load
    const page = window.location.pathname.split('/').pop();
    
    switch(page) {
        case 'dashboard.html':
            loadDashboard();
            break;
        case 'matchs.html':
            if (typeof loadAdminMatchs === 'function') loadAdminMatchs();
            break;
        case 'stades.html':
            if (typeof loadAdminStades === 'function') loadAdminStades();
            break;
        case 'tickets.html':
            if (typeof loadAdminTickets === 'function') loadAdminTickets();
            break;
        case 'users.html':
            if (typeof loadAdminUsers === 'function') loadAdminUsers();
            break;
        default:
            checkAdminAuth();
    }
});
