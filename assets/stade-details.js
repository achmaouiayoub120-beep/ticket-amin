// ============================================
// STADE DETAILS - JAVASCRIPT AVEC IMAGES LOCALES
// ============================================

// ✅ IMAGES LOCALES DES STADES - MAPPING CORRIGÉ (Casablanca ↔ Agadir)
const STADE_IMAGES = {
    1: '../assets/images/stades/Mohammed_V_stadium.jpg', // Stade Mohammed V - Casablanca (était dans ID 4)
    2: '../assets/images/stades/Moulay_Abdellah_Stadium.jpg', // Stade Moulay Abdellah - Rabat
    3: '../assets/images/stades/Ibn_Batouta_Stadium_of_Tangier.jpg', // Stade Ibn Battouta - Tanger
    4: '../assets/images/stades/Adrar_Stadium_Agadir,_FIFA_CWC_2013.jpg', // Stade Adrar - Agadir (était dans ID 1)
    5: '../assets/images/stades/Stade_de_marrakech.jpg', // Grand Stade de Marrakech
    6: '../assets/images/stades/Stade_d\'honneur.jpg', // Stade d'Honneur - Oujda
    7: '../assets/images/stades/Complexe_sportif_de_Fès.jpg', // Complexe Sportif - Fès
    8: '../assets/images/stades/Stadio_Saniat_Rmel.jpg' // Stade Saniat Rmel - Tétouan
};

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1522778526097-ce0a22ceb253?w=1920&q=85';

// Logos des compétitions
const COMPETITION_LOGOS = {
    'Botola Pro': '../assets/logos/competitions/botola-pro.png',
    'CAN - Coupe d\'Afrique': '../assets/logos/competitions/can.png',
    'Coupe Arabe': '../assets/logos/competitions/coupe-arabe.png',
    'Coupe du Trône': '../assets/logos/competitions/coupe-du-trone.png',
    'Super Coupe': '../assets/logos/competitions/super-coupe.png',
    'CAF Champions League': '../assets/logos/competitions/caf-champions-league.png',
    'CAF Confederation Cup': '../assets/logos/competitions/caf-confederation-cup.png'
};

/**
 * Charge les détails d'un stade
 */
async function loadStadeDetails() {
    const loading = document.getElementById('loading');
    const urlParams = new URLSearchParams(window.location.search);
    const stadeId = urlParams.get('id');
    
    if (!stadeId) {
        showAlert('Stade non spécifié', 'error');
        setTimeout(() => window.location.href = 'stades.html', 2000);
        return;
    }
    
    try {
        // Charger les infos du stade
        const stadeResponse = await fetch(`../backend/stades.php?action=get&id=${stadeId}`);
        const stadeData = await stadeResponse.json();
        
        if (!stadeData.success) {
            throw new Error('Stade non trouvé');
        }
        
        const stade = stadeData.data;
        
        // Charger les matchs du stade
        const matchsResponse = await fetch(`../backend/stades.php?action=matchs&stade_id=${stadeId}`);
        const matchsData = await matchsResponse.json();
        
        loading.style.display = 'none';
        
        // Afficher les détails
        displayStadeHeader(stade);
        displayStadeInfo(stade);
        displayStadeMatches(matchsData.success ? matchsData.data : []);
        
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement des détails', 'error');
        console.error('Erreur:', error);
        setTimeout(() => window.location.href = 'stades.html', 2000);
    }
}

/**
 * Affiche le header hero du stade avec image locale
 */
function displayStadeHeader(stade) {
    const header = document.getElementById('stadeHeader');
    // ✅ Utiliser l'image locale
    const imageUrl = STADE_IMAGES[stade.id] || FALLBACK_IMAGE;
    
    header.style.backgroundImage = `linear-gradient(rgba(10, 26, 58, 0.7), rgba(5, 13, 26, 0.9)), url('${imageUrl}')`;
    header.style.backgroundSize = 'cover';
    header.style.backgroundPosition = 'center';
    
    header.innerHTML = `
        <div class="hero-details-content">
            <h1 class="hero-details-title">${stade.nom}</h1>
            <div class="hero-details-meta">
                <div class="meta-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${stade.ville}</span>
                </div>
                <div class="meta-item">
                    <i class="fas fa-users"></i>
                    <span>${stade.capacite.toLocaleString('fr-FR')} places</span>
                </div>
                ${stade.annee_ouverture ? `
                <div class="meta-item">
                    <i class="fas fa-calendar"></i>
                    <span>Inauguré en ${stade.annee_ouverture}</span>
                </div>
                ` : ''}
                <div class="meta-item">
                    <i class="fas fa-futbol"></i>
                    <span>${stade.nb_matchs_futurs || 0} matchs à venir</span>
                </div>
            </div>
        </div>
    `;
    header.style.display = 'flex';
    
    // Mettre à jour le breadcrumb
    document.getElementById('breadcrumbStade').textContent = stade.nom;
}

/**
 * Affiche les informations détaillées du stade
 */
function displayStadeInfo(stade) {
    const section = document.getElementById('stadeInfoSection');
    
    section.innerHTML = `
        <!-- Colonne Informations -->
        <div class="info-card-premium">
            <h3><i class="fas fa-info-circle"></i> Informations</h3>
            <div class="info-list">
                <div class="info-row">
                    <i class="fas fa-building"></i>
                    <strong>Nom complet:</strong>
                    <span>${stade.nom}</span>
                </div>
                <div class="info-row">
                    <i class="fas fa-map-marker-alt"></i>
                    <strong>Ville:</strong>
                    <span>${stade.ville}</span>
                </div>
                <div class="info-row">
                    <i class="fas fa-users"></i>
                    <strong>Capacité:</strong>
                    <span>${stade.capacite.toLocaleString('fr-FR')} places</span>
                </div>
                ${stade.annee_ouverture ? `
                <div class="info-row">
                    <i class="fas fa-calendar-alt"></i>
                    <strong>Année d'ouverture:</strong>
                    <span>${stade.annee_ouverture}</span>
                </div>
                ` : ''}
                ${stade.adresse ? `
                <div class="info-row">
                    <i class="fas fa-location-arrow"></i>
                    <strong>Adresse:</strong>
                    <span>${stade.adresse}</span>
                </div>
                ` : ''}
                ${stade.latitude && stade.longitude ? `
                <div class="info-row">
                    <i class="fas fa-map-pin"></i>
                    <strong>Coordonnées GPS:</strong>
                    <span>${stade.latitude}° N, ${stade.longitude}° W</span>
                </div>
                ` : ''}
                <div class="info-row">
                    <i class="fas fa-futbol"></i>
                    <strong>Matchs à venir:</strong>
                    <span>${stade.nb_matchs_futurs || 0} match(s)</span>
                </div>
            </div>
            ${stade.description ? `
            <div style="margin-top: 25px; padding-top: 25px; border-top: 2px solid rgba(28, 163, 81, 0.2);">
                <h4 style="color: var(--neon-green); margin-bottom: 15px;">
                    <i class="fas fa-file-alt"></i> Description
                </h4>
                <p style="color: var(--text-secondary); line-height: 1.8;">
                    ${stade.description}
                </p>
            </div>
            ` : ''}
        </div>
        
        <!-- Colonne Google Maps -->
        <div class="info-card-premium">
            <h3><i class="fas fa-map"></i> Localisation</h3>
            ${stade.latitude && stade.longitude ? `
            <div class="map-container">
                <iframe
                    src="https://www.google.com/maps?q=${stade.latitude},${stade.longitude}&output=embed"
                    allowfullscreen
                    loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade">
                </iframe>
            </div>
            ` : `
            <div style="text-align: center; padding: 100px 20px; color: var(--text-secondary);">
                <i class="fas fa-map-marked-alt" style="font-size: 4rem; margin-bottom: 20px; color: var(--neon-green);"></i>
                <p>Coordonnées GPS non disponibles pour ce stade</p>
            </div>
            `}
        </div>
    `;
    
    section.style.display = 'grid';
}

/**
 * Affiche les matchs du stade
 */
function displayStadeMatches(matches) {
    const section = document.getElementById('matchesSection');
    const grid = document.getElementById('matchesGrid');
    const counter = document.getElementById('matchesCount');
    
    counter.textContent = matches.length;
    
    if (matches.length === 0) {
        grid.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 4rem; margin-bottom: 20px;">😔</div>
                <h3 style="color: var(--text-primary); margin-bottom: 15px;">Aucun match à venir</h3>
                <p style="color: var(--text-secondary);">Il n'y a actuellement aucun match prévu dans ce stade.</p>
                <a href="matchs.html" class="btn-premium btn-primary-premium" style="margin-top: 20px; display: inline-flex;">
                    <i class="fas fa-calendar-alt"></i>
                    Voir tous les matchs
                </a>
            </div>
        `;
    } else {
        grid.innerHTML = matches.map(match => createMatchCard(match)).join('');
    }
    
    section.style.display = 'block';
}

/**
 * Crée une carte de match
 */
function createMatchCard(match) {
    const competitionLogo = COMPETITION_LOGOS[match.competition_name] || '../assets/logos/competitions/default.png';
    
    return `
        <div class="match-card-details" onclick="goToReservation(${match.id})">
            <div class="match-competition-logo">
                <img src="${competitionLogo}" 
                     alt="${match.competition_name}"
                     onerror="this.src='../assets/logos/competitions/default.png'">
            </div>
            
            <div class="match-info-details">
                <div class="match-teams-details">
                    ${match.equipe_domicile}
                    <span class="vs">VS</span>
                    ${match.equipe_exterieure}
                </div>
                <div class="match-meta-details">
                    <span>
                        <i class="fas fa-trophy"></i>
                        ${match.competition_name}
                    </span>
                    ${match.journee ? `
                    <span>
                        <i class="fas fa-calendar-day"></i>
                        ${match.journee}
                    </span>
                    ` : ''}
                    <span>
                        <i class="fas fa-clock"></i>
                        ${formatDate(match.date_match)}
                    </span>
                </div>
            </div>
            
            <div class="match-action-details">
                <div class="match-price-details">${formatPrice(match.prix_ticket)}</div>
                <div class="match-places-details">
                    <i class="fas fa-ticket-alt"></i>
                    ${match.places_disponibles} places disponibles
                </div>
                <button class="btn-premium btn-primary-premium" onclick="event.stopPropagation(); goToReservation(${match.id})">
                    <i class="fas fa-shopping-cart"></i>
                    Réserver
                </button>
            </div>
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
        loadStadeDetails();
    }
});