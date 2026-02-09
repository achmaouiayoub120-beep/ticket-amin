/**
 * PLANNING MODERNE - JAVASCRIPT
 * Gestion du sélecteur de journée et affichage des matchs
 */

async function showPlanning(competitionId) {
    const modal = document.getElementById('planningModal');
    const content = document.getElementById('planningContent');
    
    // Afficher le loading
    content.innerHTML = `
        <div class="loading" style="padding: 100px; text-align: center;">
            <div class="spinner"></div>
            <p style="margin-top: 20px; color: #666;">Chargement du planning...</p>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    try {
        const response = await fetch(`../backend/competitions.php?action=planning&id=${competitionId}`);
        const data = await response.json();
        
        if (data.success) {
            displayModernPlanning(data.data);
        } else {
            content.innerHTML = `
                <div style="padding: 100px; text-align: center;">
                    <p style="color: #dc3545; font-size: 1.2rem;">❌ Erreur lors du chargement du planning</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Erreur:', error);
        content.innerHTML = `
            <div style="padding: 100px; text-align: center;">
                <p style="color: #dc3545; font-size: 1.2rem;">❌ Erreur réseau</p>
            </div>
        `;
    }
}

/**
 * Affiche le planning moderne avec sélecteur de journée
 */
function displayModernPlanning(data) {
    const content = document.getElementById('planningContent');
    const comp = data.competition;
    const journees = data.journees;
    
    // Obtenir le logo de la compétition
    const logoPath = COMPETITION_LOGOS[comp.name] || DEFAULT_LOGO;
    
    // Créer le HTML
    let html = `
        <!-- Header -->
        <div class="planning-header">
            <img src="${logoPath}" 
                 alt="${comp.name}" 
                 class="planning-logo"
                 onerror="this.src='${DEFAULT_LOGO}'">
            <div style="flex: 1;">
                <h2>${comp.name}</h2>
                ${comp.description ? `<p>${comp.description}</p>` : ''}
                <div class="planning-stats">
                    <span>📅 ${data.nb_journees} journées</span>
                    <span>⚽ ${data.nb_matchs} matchs</span>
                </div>
            </div>
        </div>
        
        <!-- Sélecteur de journée -->
        <div class="journee-selector">
            <label for="journeeSelect">Sélectionner une journée :</label>
            <select id="journeeSelect" class="journee-dropdown" onchange="changeJournee()">
                ${Object.keys(journees).map((journee, index) => `
                    <option value="${journee}" ${index === 0 ? 'selected' : ''}>
                        ${journee} (${journees[journee].length} matchs)
                    </option>
                `).join('')}
            </select>
        </div>
        
        <!-- Matchs par journée -->
        <div class="planning-journees">
            ${Object.keys(journees).map((journee, index) => `
                <div class="journee-section ${index === 0 ? 'active' : ''}" data-journee="${journee}">
                    <h3 class="journee-title">${journee}</h3>
                    <div class="matchs-list-planning">
                        ${journees[journee].map(match => createMatchCardPlanning(match)).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    content.innerHTML = html;
}

/**
 * Crée une card de match pour le planning
 */
function createMatchCardPlanning(match) {
    // Obtenir les logos
    const competitionLogo = COMPETITION_LOGOS[match.competition_name] || DEFAULT_LOGO;
    const homeLogo = getClubLogo ? getClubLogo(match.equipe_domicile) : '../assets/logos/clubs/default.png';
    const awayLogo = getClubLogo ? getClubLogo(match.equipe_exterieure) : '../assets/logos/clubs/default.png';
    
    return `
        <div class="match-card-planning" onclick="selectMatch(${match.id})">
            <!-- Équipes -->
            <div class="match-teams-planning">
                <div class="team">
                    <img src="${homeLogo}" 
                         alt="${match.equipe_domicile}"
                         style="width: 50px; height: 50px; object-fit: contain; margin-bottom: 8px;"
                         onerror="this.src='../assets/logos/clubs/default.png'">
                    <div>${match.equipe_domicile}</div>
                </div>
                <span class="vs">VS</span>
                <div class="team">
                    <img src="${awayLogo}" 
                         alt="${match.equipe_exterieure}"
                         style="width: 50px; height: 50px; object-fit: contain; margin-bottom: 8px;"
                         onerror="this.src='../assets/logos/clubs/default.png'">
                    <div>${match.equipe_exterieure}</div>
                </div>
            </div>
            
            <!-- Détails -->
            <div class="match-details-planning">
                <div>
                    <span class="icon">🏟</span>
                    <strong>${match.stade_nom}</strong>
                </div>
                <div>
                    <span class="icon">🏙️</span>
                    ${match.ville}
                </div>
                <div>
                    <span class="icon">📅</span>
                    ${formatDate(match.date_match)}
                </div>
                <div>
                    <span class="icon">💰</span>
                    ${formatPrice(match.prix_ticket)}
                </div>
            </div>
            
            <!-- Bouton -->
            <button class="btn btn-primary btn-small" 
                    onclick="event.stopPropagation(); selectMatch(${match.id})">
                🎫 Réserver
            </button>
        </div>
    `;
}

/**
 * Change l'affichage de la journée sélectionnée
 */
function changeJournee() {
    const select = document.getElementById('journeeSelect');
    const selectedJournee = select.value;
    
    // Masquer toutes les sections
    document.querySelectorAll('.journee-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Afficher la section sélectionnée
    const targetSection = document.querySelector(`[data-journee="${selectedJournee}"]`);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Scroll smooth vers la section
        setTimeout(() => {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }
}

/**
 * Ferme le modal
 */
function closeModal() {
    const modal = document.getElementById('planningModal');
    modal.style.display = 'none';
}

/**
 * Redirige vers la page de réservation
 */
function selectMatch(matchId) {
    window.location.href = `reservation.html?match_id=${matchId}`;
}

// Fermer le modal en cliquant à l'extérieur
window.onclick = function(event) {
    const modal = document.getElementById('planningModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Fermer avec la touche Escape
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});
