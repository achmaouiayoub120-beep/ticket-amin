// ============================================
// MATCHS - JAVASCRIPT CORRIGÉ
// ============================================

// CORRECTION: Logos des compétitions avec chemins corrects
const COMPETITION_LOGOS = {
    'Botola Pro': '../assets/logos/competitions/botola-pro.png',
    'CAN - Coupe d\'Afrique': '../assets/logos/competitions/can.png',
    'Coupe Arabe': '../assets/logos/competitions/coupe-arabe.png',
    'Coupe du Trône': '../assets/logos/competitions/coupe-du-trone.png',
    'Super Coupe': '../assets/logos/competitions/super-coupe.png',
    'CAF Champions League': '../assets/logos/competitions/caf-champions-league.png',
    'CAF Confederation Cup': '../assets/logos/competitions/caf-confederation-cup.png'
};

const DEFAULT_LOGO = '../assets/logos/competitions/default.png';

const CLUB_LOGOS = {
    'FAR Rabat': '../assets/logos/clubs/asfar.png',
    'Wydad Casablanca': '../assets/logos/clubs/wydad.png',
    'Raja Casablanca': '../assets/logos/clubs/raja.png',
    'FUS Rabat': '../assets/logos/clubs/fus.png',
    'Hassania Agadir': '../assets/logos/clubs/hassania.png',
    'Ittihad Tanger': '../assets/logos/clubs/ittihad.png',
    'MAT Tétouan': '../assets/logos/clubs/mas.png',
    'Kawkab Marrakech': '../assets/logos/clubs/kawkab.png',

    // Sélections & clubs ajoutés
    'Maroc': '../assets/logos/clubs/maroc.png',
    'Sénégal': '../assets/logos/clubs/senegal.png',
    'RS Berkane': '../assets/logos/clubs/berkane.png',

    // ✅ AL AHLY
    'Al Ahly': '../assets/logos/clubs/ahly.png',
    'Al Ahly SC': '../assets/logos/clubs/ahly.png',
    'Ahly': '../assets/logos/clubs/ahly.png',

    // Variantes ASFAR
    'ASFAR': '../assets/logos/clubs/asfar.png',
    'AS FAR': '../assets/logos/clubs/asfar.png'
};


## 4. **SI tu n'as pas encore le fichier `senegal.png`**

Tu dois créer ou télécharger le logo du Sénégal et le nommer **exactement** `senegal.png`, puis le mettre dans :
```
stade_ticket/frontend/assets/logos/clubs/senegal.png

const DEFAULT_CLUB_LOGO = '../assets/logos/clubs/default.png';

/**
 * Charge tous les matchs avec filtres optionnels
 */
async function loadMatches() {
    const loading = document.getElementById('loading');
    const grid = document.getElementById('matchsGrid');
    
    // Récupérer les paramètres de filtrage depuis l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const competitionId = urlParams.get('competition_id');
    const competitionName = urlParams.get('competition_name');
    const stadeId = urlParams.get('stade_id');
    const stadeName = urlParams.get('stade_name');
    
    // Construire l'URL de la requête
    let apiUrl = '../backend/matchs.php?action=list';
    if (competitionId) apiUrl += `&competition_id=${competitionId}`;
    if (stadeId) apiUrl += `&stade_id=${stadeId}`;
    
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        loading.style.display = 'none';
        
        // Afficher le filtre actif
        displayFilterInfo(competitionName, stadeName);
        
        if (data.success && data.data.length > 0) {
            grid.style.display = 'grid';
            grid.innerHTML = data.data.map(match => createMatchCard(match)).join('');
        } else {
            grid.innerHTML = createEmptyState();
            grid.style.display = 'block';
        }
        
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement des matchs', 'error');
        console.error('Erreur:', error);
    }
}

/**
 * Affiche les informations de filtre actif
 */
function displayFilterInfo(competitionName, stadeName) {
    const header = document.querySelector('.card-header');
    if (!header) return;
    
    if (competitionName || stadeName) {
        const filterDiv = document.createElement('div');
        filterDiv.className = 'filter-info';
        
        if (competitionName) {
            const logoPath = COMPETITION_LOGOS[competitionName] || DEFAULT_LOGO;
            filterDiv.innerHTML += `
                <div class="filter-badge">
                    <img src="${logoPath}" alt="${competitionName}" onerror="this.src='${DEFAULT_LOGO}'">
                    <span>${competitionName}</span>
                </div>
            `;
        }
        
        if (stadeName) {
            filterDiv.innerHTML += `
                <div class="filter-badge">
                    <i class="fas fa-stadium filter-icon"></i>
                    <span>${stadeName}</span>
                </div>
            `;
        }
        
        header.appendChild(filterDiv);
        
        // Mettre à jour le titre
        const title = header.querySelector('h2');
        if (title) {
            if (competitionName) {
                title.innerHTML = `Matchs de <span class="highlight">${competitionName}</span>`;
            } else if (stadeName) {
                title.innerHTML = `Matchs au <span class="highlight">${stadeName}</span>`;
            }
        }
    }
}

/**
 * Crée une carte de match avec logos
 */
function createMatchCard(match) {
    // Obtenir le logo de la compétition
    const competitionLogo = COMPETITION_LOGOS[match.competition_name] || DEFAULT_LOGO;
    
    // Obtenir les logos des clubs
    const homeLogo = CLUB_LOGOS[match.equipe_domicile] || DEFAULT_CLUB_LOGO;
    const awayLogo = CLUB_LOGOS[match.equipe_exterieure] || DEFAULT_CLUB_LOGO;
    
    return `
        <div class="match-card" onclick="goToReservation(${match.id})">
            <!-- Badge compétition -->
            <div class="match-competition-badge">
                <img src="${competitionLogo}" 
                     alt="${match.competition_name}"
                     onerror="this.src='${DEFAULT_LOGO}'">
                <span class="competition-label">${match.competition_name}</span>
            </div>
            
            ${match.journee ? `<div class="match-journee">${match.journee}</div>` : ''}
            
            <!-- Équipes avec logos -->
            <div class="match-teams-container">
                <div class="team-block">
                    <img src="${homeLogo}" 
                         alt="${match.equipe_domicile}" 
                         class="team-logo"
                         onerror="this.src='${DEFAULT_CLUB_LOGO}'">
                    <span class="team-name">${match.equipe_domicile}</span>
                </div>
                
                <span class="match-vs">VS</span>
                
                <div class="team-block">
                    <img src="${awayLogo}" 
                         alt="${match.equipe_exterieure}" 
                         class="team-logo"
                         onerror="this.src='${DEFAULT_CLUB_LOGO}'">
                    <span class="team-name">${match.equipe_exterieure}</span>
                </div>
            </div>
            
            <!-- Informations du match -->
            <div class="match-info">
                <div class="match-info-item">
                    <i class="fas fa-calendar-alt"></i>
                    <strong>Date:</strong> ${formatDate(match.date_match)}
                </div>
                <div class="match-info-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <strong>Stade:</strong> ${match.stade_nom}, ${match.ville}
                </div>
            </div>
            
            <!-- Footer avec prix et places -->
            <div class="match-footer">
                <div>
                    <div class="match-price">${formatPrice(match.prix_ticket)}</div>
                    <div class="match-places">
                        <i class="fas fa-ticket-alt places-icon"></i>
                        ${match.places_disponibles} places disponibles
                    </div>
                </div>
            </div>
            
            <button class="btn btn-primary btn-reserve" onclick="event.stopPropagation(); goToReservation(${match.id})">
                <i class="fas fa-shopping-cart"></i>
                Réserver maintenant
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
            <h3>Aucun match disponible</h3>
            <p>Il n'y a actuellement aucun match correspondant à vos critères.</p>
            <a href="matchs.html" class="btn btn-primary" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i>
                Voir tous les matchs
            </a>
        </div>
    `;
}

/**
 * Aller vers la page de réservation
 */
function goToReservation(matchId) {
    window.location.href = `reservation.html?match_id=${matchId}`;
}

/**
 * Formate une date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        weekday: 'long',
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
        loadMatches();
    }
});