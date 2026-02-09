// ============================================
// COMPETITIONS - JAVASCRIPT CORRIGÉ
// ============================================

// Configuration des logos - CORRECTION DES CHEMINS
const COMPETITION_LOGOS = {
    'Botola Pro': '../assets/logos/competitions/botola-pro.png',
    'CAN - Coupe d\'Afrique': '../assets/logos/competitions/can.png',
    'Coupe Arabe': '../assets/logos/competitions/coupe-arabe.png',
    'Coupe du Trône': '../assets/logos/competitions/coupe-du-trone.png',
    'Super Coupe': '../assets/logos/competitions/super-coupe.png',
    'CAF Champions League': '../assets/logos/competitions/caf-champions-league.png',
    'CAF Confederation Cup': '../assets/logos/competitions/caf-confederation-cup.png'
};

// Logo par défaut si non trouvé
const DEFAULT_LOGO = '../assets/logos/competitions/default.png';

/**
 * Charge toutes les compétitions
 */
async function loadCompetitions() {
    const loading = document.getElementById('loading');
    const grid = document.getElementById('competitionsGrid');
    
    try {
        const response = await fetch('../backend/competitions.php?action=list');
        const data = await response.json();
        
        loading.style.display = 'none';
        
        if (data.success && data.data.length > 0) {
            grid.style.display = 'grid';
            grid.innerHTML = data.data.map(competition => createCompetitionCard(competition)).join('');
        } else {
            grid.innerHTML = createEmptyState();
            grid.style.display = 'block';
        }
        
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement des compétitions', 'error');
        console.error('Erreur:', error);
    }
}

/**
 * Crée une carte de compétition
 */
function createCompetitionCard(competition) {
    // Obtenir le logo depuis le mapping ou utiliser le logo de la BDD
    const logoPath = COMPETITION_LOGOS[competition.name] || 
                     (competition.logo ? `../assets/logos/competitions/${competition.logo}` : DEFAULT_LOGO);
    
    return `
        <div class="competition-card-large" onclick="viewCompetitionDetails(${competition.id}, '${competition.name.replace(/'/g, "\\'")}')">
            <div class="competition-logo-large">
                <img src="${logoPath}" 
                     alt="${competition.name}"
                     onerror="this.src='${DEFAULT_LOGO}'">
            </div>
            <h3 class="competition-name-large">${competition.name}</h3>
            ${competition.description ? `
                <p style="color: var(--text-light); margin: 15px 0; line-height: 1.6;">
                    ${competition.description.substring(0, 100)}...
                </p>
            ` : ''}
            <div class="competition-stats">
                <div class="stat-item">
                    <span class="stat-icon">⚽</span>
                    <span>${competition.nb_matchs || 0} matchs</span>
                </div>
            </div>
            <button class="btn btn-primary btn-full" onclick="event.stopPropagation(); goToMatches(${competition.id}, '${competition.name.replace(/'/g, "\\'")}')">
                <i class="fas fa-calendar-alt"></i>
                Voir les Matchs
            </button>
        </div>
    `;
}

/**
 * État vide
 */
function createEmptyState() {
    return `
        <div class="empty-state">
            <div class="empty-icon">😔</div>
            <h3>Aucune compétition disponible</h3>
            <p>Il n'y a actuellement aucune compétition enregistrée.</p>
        </div>
    `;
}

/**
 * Voir les détails d'une compétition (modal planning)
 */
async function viewCompetitionDetails(competitionId, competitionName) {
    const modal = document.getElementById('planningModal');
    const modalContent = document.getElementById('modalPlanningContent');
    
    modal.style.display = 'flex';
    modalContent.innerHTML = '<div class="loading"><div class="spinner"></div><p>Chargement du planning...</p></div>';
    
    try {
        const response = await fetch(`../backend/competitions.php?action=planning&id=${competitionId}`);
        const data = await response.json();
        
        if (data.success) {
            displayPlanning(data.data);
        } else {
            modalContent.innerHTML = '<p style="text-align:center;">Erreur lors du chargement</p>';
        }
    } catch (error) {
        console.error('Erreur:', error);
        modalContent.innerHTML = '<p style="text-align:center;">Erreur de connexion</p>';
    }
}

/**
 * Affiche le planning complet
 */
function displayPlanning(data) {
    const modalContent = document.getElementById('modalPlanningContent');
    const competition = data.competition;
    const journees = data.journees;
    
    // Obtenir le logo
    const logoPath = COMPETITION_LOGOS[competition.name] || 
                     (competition.logo ? `../assets/logos/competitions/${competition.logo}` : DEFAULT_LOGO);
    
    let html = `
        <div class="planning-header">
            <img src="${logoPath}" 
                 alt="${competition.name}" 
                 class="planning-logo"
                 onerror="this.src='${DEFAULT_LOGO}'">
            <div>
                <h2>${competition.name}</h2>
                ${competition.description ? `<p>${competition.description}</p>` : ''}
                <div class="planning-stats">
                    <span><i class="fas fa-calendar"></i> ${data.nb_journees} journées</span>
                    <span><i class="fas fa-futbol"></i> ${data.nb_matchs} matchs</span>
                </div>
            </div>
        </div>
        
        <div class="planning-journees">
    `;
    
    // Afficher chaque journée
    for (const [journee, matchs] of Object.entries(journees)) {
        html += `
            <div class="journee-section">
                <h3 class="journee-title">${journee}</h3>
                <div class="matchs-list-planning">
        `;
        
        matchs.forEach(match => {
            html += `
                <div class="match-card-planning" onclick="goToReservation(${match.id})">
                    <div class="match-teams-planning">
                        <span class="team">${match.equipe_domicile}</span>
                        <span class="vs">VS</span>
                        <span class="team">${match.equipe_exterieure}</span>
                    </div>
                    <div class="match-details-planning">
                        <span><i class="fas fa-calendar icon"></i>${formatDate(match.date_match)}</span>
                        <span><i class="fas fa-map-marker-alt icon"></i>${match.stade_nom}, ${match.ville}</span>
                        <span><i class="fas fa-ticket-alt icon"></i>${match.places_disponibles} places</span>
                        <span><i class="fas fa-money-bill-wave icon"></i>${formatPrice(match.prix_ticket)}</span>
                    </div>
                    <button class="btn btn-primary btn-small" onclick="event.stopPropagation(); goToReservation(${match.id})">
                        Réserver
                    </button>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    modalContent.innerHTML = html;
}

/**
 * Aller vers la page des matchs filtrée
 */
function goToMatches(competitionId, competitionName) {
    window.location.href = `matchs.html?competition_id=${competitionId}&competition_name=${encodeURIComponent(competitionName)}`;
}

/**
 * Aller vers la réservation
 */
function goToReservation(matchId) {
    window.location.href = `reservation.html?match_id=${matchId}`;
}

/**
 * Fermer le modal
 */
function closePlanningModal() {
    document.getElementById('planningModal').style.display = 'none';
}

/**
 * Formate une date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Formate un prix
 */
function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'MAD'
    }).format(price);
}

/**
 * Afficher une alerte
 */
function showAlert(message, type = 'success') {
    const alertDiv = document.getElementById('alert');
    if (alertDiv) {
        alertDiv.className = `alert alert-${type} show`;
        alertDiv.textContent = message;
        setTimeout(() => {
            alertDiv.classList.remove('show');
        }, 5000);
    }
}

// ============================================
// INITIALISATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    const isAuth = await requireAuth();
    if (isAuth) {
        loadCompetitions();
    }
    
    // Fermer le modal en cliquant en dehors
    window.onclick = function(event) {
        const modal = document.getElementById('planningModal');
        if (event.target === modal) {
            closePlanningModal();
        }
    }
});