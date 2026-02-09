// ============================================
// STADES PREMIUM - JAVASCRIPT AVEC IMAGES LOCALES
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

// Image de secours si une image ne charge pas
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1522778526097-ce0a22ceb253?w=800&q=85';

/**
 * Charge tous les stades
 */
async function loadStades() {
    const loading = document.getElementById('loading');
    const grid = document.getElementById('stadesGrid');
    
    try {
        const response = await fetch('../backend/stades.php?action=list');
        const data = await response.json();
        
        loading.style.display = 'none';
        
        if (data.success && data.data.length > 0) {
            grid.style.display = 'grid';
            
            // Mise à jour des stats hero
            updateHeroStats(data.data);
            
            // Générer les cartes
            grid.innerHTML = data.data.map(stade => createStadeCard(stade)).join('');
            
        } else {
            grid.innerHTML = createEmptyState();
            grid.style.display = 'block';
        }
        
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement des stades', 'error');
        console.error('Erreur:', error);
    }
}

/**
 * Met à jour les statistiques du hero
 */
function updateHeroStats(stades) {
    const totalStades = stades.length;
    const totalCapacity = stades.reduce((sum, s) => sum + parseInt(s.capacite), 0);
    const totalMatches = stades.reduce((sum, s) => sum + parseInt(s.nb_matchs_futurs || 0), 0);
    
    document.getElementById('totalStades').textContent = totalStades;
    document.getElementById('totalCapacity').textContent = formatCapacity(totalCapacity);
    document.getElementById('totalMatches').textContent = totalMatches;
}

/**
 * Formate la capacité (ex: 350000 → 350K+)
 */
function formatCapacity(capacity) {
    if (capacity >= 1000000) {
        return Math.floor(capacity / 1000000) + 'M+';
    }
    if (capacity >= 1000) {
        return Math.floor(capacity / 1000) + 'K+';
    }
    return capacity.toString();
}

/**
 * Crée une carte de stade avec image locale
 */
function createStadeCard(stade) {
    // ✅ Utiliser l'image locale depuis le mapping
    const imageUrl = STADE_IMAGES[stade.id] || FALLBACK_IMAGE;
    const matchesCount = stade.nb_matchs_futurs || 0;
    
    return `
        <div class="stade-card-premium" onclick="goToStadeDetails(${stade.id})">
            <div class="stade-image-container">
                <img src="${imageUrl}" 
                     alt="${stade.nom}"
                     onerror="this.src='${FALLBACK_IMAGE}'">
                <div class="stade-overlay-badge">
                    <i class="fas fa-calendar-check"></i>
                    <span>${matchesCount} match${matchesCount > 1 ? 's' : ''}</span>
                </div>
                <div class="stade-city-badge">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${stade.ville}</span>
                </div>
            </div>
            
            <div class="stade-content-premium">
                <div class="stade-header-premium">
                    <h3 class="stade-name-premium">${stade.nom}</h3>
                    ${stade.annee_ouverture ? `<div class="stade-year-badge">${stade.annee_ouverture}</div>` : ''}
                </div>
                
                <p class="stade-description-premium">
                    ${stade.description || 'Stade emblématique du football marocain, accueillant les plus grandes rencontres nationales et internationales.'}
                </p>
                
                <div class="stade-stats-grid">
                    <div class="stat-item-premium">
                        <i class="fas fa-users"></i>
                        <div class="stat-info">
                            <div class="stat-label-premium">Capacité</div>
                            <div class="stat-value-premium">${stade.capacite.toLocaleString('fr-FR')}</div>
                        </div>
                    </div>
                    
                    <div class="stat-item-premium">
                        <i class="fas fa-city"></i>
                        <div class="stat-info">
                            <div class="stat-label-premium">Ville</div>
                            <div class="stat-value-premium">${stade.ville}</div>
                        </div>
                    </div>
                    
                    ${stade.annee_ouverture ? `
                    <div class="stat-item-premium">
                        <i class="fas fa-calendar"></i>
                        <div class="stat-info">
                            <div class="stat-label-premium">Ouverture</div>
                            <div class="stat-value-premium">${stade.annee_ouverture}</div>
                        </div>
                    </div>
                    ` : ''}
                    
                    <div class="stat-item-premium">
                        <i class="fas fa-futbol"></i>
                        <div class="stat-info">
                            <div class="stat-label-premium">Matchs</div>
                            <div class="stat-value-premium">${matchesCount}</div>
                        </div>
                    </div>
                </div>
                
                <div class="stade-actions">
                    <button class="btn-premium btn-primary-premium" onclick="event.stopPropagation(); goToStadeDetails(${stade.id})">
                        <i class="fas fa-info-circle"></i>
                        Voir Détails
                    </button>
                    ${matchesCount > 0 ? `
                    <button class="btn-premium btn-secondary-premium" onclick="event.stopPropagation(); goToMatchs(${stade.id}, '${stade.nom.replace(/'/g, "\\'")}')">
                        <i class="fas fa-ticket-alt"></i>
                        Matchs
                    </button>
                    ` : ''}
                </div>
            </div>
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
            <h3>Aucun stade disponible</h3>
            <p>Il n'y a actuellement aucun stade enregistré dans le système.</p>
        </div>
    `;
}

/**
 * Aller vers la page de détails d'un stade
 */
function goToStadeDetails(stadeId) {
    window.location.href = `stade_details.html?id=${stadeId}`;
}

/**
 * Aller vers la page des matchs d'un stade
 */
function goToMatchs(stadeId, stadeName) {
    window.location.href = `matchs.html?stade_id=${stadeId}&stade_name=${encodeURIComponent(stadeName)}`;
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
        loadStades();
    }
});