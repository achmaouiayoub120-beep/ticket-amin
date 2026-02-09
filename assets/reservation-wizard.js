/**
 * RÉSERVATION WIZARD - JAVASCRIPT
 * Gestion du processus de réservation en 3 étapes
 */

// État du wizard
let currentStep = 1;
let matchData = null;
let reservationData = {
    quantite: 1,
    prixUnitaire: 0,
    prixTotal: 0
};

/**
 * Initialise le wizard
 */
function initWizard() {
    updateStepIndicators();
    showStep(1);
}

/**
 * Affiche une étape spécifique
 */
function showStep(stepNumber) {
    // Masquer toutes les étapes
    document.querySelectorAll('.step-content').forEach(step => {
        step.classList.remove('active');
    });
    
    // Afficher l'étape demandée
    const targetStep = document.getElementById(`step${stepNumber}`);
    if (targetStep) {
        targetStep.classList.add('active');
    }
    
    currentStep = stepNumber;
    updateStepIndicators();
    updateNavigationButtons();
    
    // Scroll vers le haut
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Met à jour les indicateurs d'étapes
 */
function updateStepIndicators() {
    document.querySelectorAll('.wizard-step').forEach((step, index) => {
        const stepNum = index + 1;
        step.classList.remove('active', 'completed');
        
        if (stepNum === currentStep) {
            step.classList.add('active');
        } else if (stepNum < currentStep) {
            step.classList.add('completed');
        }
    });
}

/**
 * Met à jour les boutons de navigation
 */
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    // Bouton précédent
    if (prevBtn) {
        prevBtn.style.display = currentStep === 1 ? 'none' : 'flex';
    }
    
    // Boutons suivant/soumettre
    if (currentStep === 3) {
        if (nextBtn) nextBtn.style.display = 'none';
        if (submitBtn) submitBtn.style.display = 'flex';
    } else {
        if (nextBtn) nextBtn.style.display = 'flex';
        if (submitBtn) submitBtn.style.display = 'none';
    }
}

/**
 * Passe à l'étape suivante
 */
function nextStep() {
    if (validateCurrentStep()) {
        if (currentStep < 3) {
            if (currentStep === 2) {
                // Avant de passer à l'étape 3, afficher le récapitulatif
                updateSummary();
            }
            showStep(currentStep + 1);
        }
    }
}

/**
 * Retour à l'étape précédente
 */
function prevStep() {
    if (currentStep > 1) {
        showStep(currentStep - 1);
    }
}

/**
 * Valide l'étape actuelle
 */
function validateCurrentStep() {
    switch(currentStep) {
        case 1:
            // Étape 1 toujours valide (affichage seulement)
            return true;
        case 2:
            // Vérifier que la quantité est valide
            if (reservationData.quantite < 1 || reservationData.quantite > 10) {
                showAlert('Veuillez sélectionner entre 1 et 10 billets', 'error');
                return false;
            }
            if (reservationData.quantite > matchData.places_disponibles) {
                showAlert('Pas assez de places disponibles', 'error');
                return false;
            }
            return true;
        default:
            return true;
    }
}

/**
 * Charge les informations du match
 */
async function loadMatchForReservation() {
    const urlParams = new URLSearchParams(window.location.search);
    const matchId = urlParams.get('match_id');
    
    if (!matchId) {
        showAlert('Match non spécifié', 'error');
        setTimeout(() => window.location.href = 'matchs.html', 2000);
        return;
    }
    
    const loading = document.getElementById('loading');
    loading.style.display = 'flex';
    
    try {
        const response = await fetch(`../backend/matchs.php?action=get&id=${matchId}`);
        const data = await response.json();
        
        loading.style.display = 'none';
        
        if (data.success) {
            matchData = data.data;
            reservationData.prixUnitaire = parseFloat(matchData.prix_ticket);
            reservationData.prixTotal = reservationData.prixUnitaire * reservationData.quantite;
            
            displayMatchDetails();
            displayTicketSelector();
            document.getElementById('wizardContainer').style.display = 'block';
            initWizard();
        } else {
            showAlert('Match non trouvé', 'error');
            setTimeout(() => window.location.href = 'matchs.html', 2000);
        }
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement du match', 'error');
        console.error(error);
    }
}

/**
 * Affiche les détails du match (Étape 1)
 */
function displayMatchDetails() {
    const container = document.getElementById('matchDetailsContainer');
    
    // Obtenir les logos
    const homeLogo = getClubLogo ? getClubLogo(matchData.equipe_domicile) : '../assets/logos/clubs/default.png';
    const awayLogo = getClubLogo ? getClubLogo(matchData.equipe_exterieure) : '../assets/logos/clubs/default.png';
    
    container.innerHTML = `
        <div class="match-details-card">
            <div class="match-header">
                <h2 style="margin: 0 0 10px 0;">⚽ ${matchData.competition_name || 'Match de football'}</h2>
                ${matchData.journee ? `<p style="margin: 0; opacity: 0.9;">${matchData.journee}</p>` : ''}
            </div>
            
            <div class="match-teams">
                <div class="team">
                    <img src="${homeLogo}" 
                         alt="${matchData.equipe_domicile}" 
                         class="team-logo-big"
                         onerror="this.src='../assets/logos/clubs/default.png'">
                    <div class="team-name-big">${matchData.equipe_domicile}</div>
                </div>
                
                <div class="vs-big">VS</div>
                
                <div class="team">
                    <img src="${awayLogo}" 
                         alt="${matchData.equipe_exterieure}" 
                         class="team-logo-big"
                         onerror="this.src='../assets/logos/clubs/default.png'">
                    <div class="team-name-big">${matchData.equipe_exterieure}</div>
                </div>
            </div>
            
            <div class="match-info-grid">
                <div class="info-item">
                    <span class="info-icon">🏟</span>
                    <div class="info-label">Stade</div>
                    <div class="info-value">${matchData.stade_nom}</div>
                </div>
                <div class="info-item">
                    <span class="info-icon">🏙️</span>
                    <div class="info-label">Ville</div>
                    <div class="info-value">${matchData.ville}</div>
                </div>
                <div class="info-item">
                    <span class="info-icon">📅</span>
                    <div class="info-label">Date & Heure</div>
                    <div class="info-value">${formatDate(matchData.date_match)}</div>
                </div>
                <div class="info-item">
                    <span class="info-icon">🎫</span>
                    <div class="info-label">Places disponibles</div>
                    <div class="info-value">${matchData.places_disponibles}</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Affiche le sélecteur de billets (Étape 2)
 */
function displayTicketSelector() {
    const container = document.getElementById('ticketSelectorContainer');
    
    container.innerHTML = `
        <div class="ticket-selector-card">
            <h3 style="text-align: center; color: var(--dark-blue); margin-bottom: 10px;">
                Combien de billets souhaitez-vous ?
            </h3>
            <p style="text-align: center; color: #6C757D; margin-bottom: 30px;">
                Maximum 10 billets par réservation
            </p>
            
            <div class="quantity-selector">
                <button class="qty-btn" onclick="decreaseQuantity()">−</button>
                <div class="qty-display" id="qtyDisplay">1</div>
                <button class="qty-btn" onclick="increaseQuantity()">+</button>
            </div>
            
            <div class="places-info">
                <strong id="placesLeft">${matchData.places_disponibles}</strong> places disponibles
            </div>
        </div>
        
        <div class="live-price-display">
            <div class="live-price-label">Prix total</div>
            <div class="live-price-amount" id="livePriceDisplay">
                ${formatPrice(reservationData.prixTotal)}
            </div>
        </div>
        
        <div style="background: #E7F5FF; padding: 20px; border-radius: 12px; margin-top: 20px;">
            <p style="margin: 0; color: #1971C2; font-size: 0.95rem;">
                💡 <strong>Info :</strong> Prix unitaire par billet : ${formatPrice(reservationData.prixUnitaire)}
            </p>
        </div>
    `;
}

/**
 * Augmente la quantité
 */
function increaseQuantity() {
    const max = Math.min(10, matchData.places_disponibles);
    if (reservationData.quantite < max) {
        reservationData.quantite++;
        updateQuantityDisplay();
    }
}

/**
 * Diminue la quantité
 */
function decreaseQuantity() {
    if (reservationData.quantite > 1) {
        reservationData.quantite--;
        updateQuantityDisplay();
    }
}

/**
 * Met à jour l'affichage de la quantité
 */
function updateQuantityDisplay() {
    reservationData.prixTotal = reservationData.prixUnitaire * reservationData.quantite;
    
    document.getElementById('qtyDisplay').textContent = reservationData.quantite;
    document.getElementById('livePriceDisplay').textContent = formatPrice(reservationData.prixTotal);
}

/**
 * Met à jour le récapitulatif (Étape 3)
 */
function updateSummary() {
    const container = document.getElementById('summaryContainer');
    
    container.innerHTML = `
        <div class="summary-card">
            <div class="summary-header">
                📋 Récapitulatif de votre réservation
            </div>
            <div class="summary-body">
                <div class="summary-row">
                    <span class="summary-label">Match</span>
                    <span class="summary-value">${matchData.equipe_domicile} vs ${matchData.equipe_exterieure}</span>
                </div>
                <div class="summary-row">
                    <span class="summary-label">Stade</span>
                    <span class="summary-value">${matchData.stade_nom}, ${matchData.ville}</span>
                </div>
                <div class="summary-row">
                    <span class="summary-label">Date & Heure</span>
                    <span class="summary-value">${formatDate(matchData.date_match)}</span>
                </div>
                <div class="summary-row">
                    <span class="summary-label">Nombre de billets</span>
                    <span class="summary-value">${reservationData.quantite} billet(s)</span>
                </div>
                <div class="summary-row">
                    <span class="summary-label">Prix unitaire</span>
                    <span class="summary-value">${formatPrice(reservationData.prixUnitaire)}</span>
                </div>
            </div>
            <div class="summary-total">
                <div class="summary-row">
                    <span class="summary-label">TOTAL À PAYER</span>
                    <span class="total-amount">${formatPrice(reservationData.prixTotal)}</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Soumet la réservation
 */
async function submitReservation() {
    // Afficher l'overlay de chargement
    showProcessingOverlay('Traitement de votre réservation...');
    
    const formData = new FormData();
    formData.append('action', 'reserve');
    formData.append('match_id', matchData.id);
    formData.append('quantite', reservationData.quantite);
    
    try {
        const response = await fetch('../backend/tickets.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        hideProcessingOverlay();
        
        if (data.success) {
            showAlert('Réservation réussie ! Redirection vers le paiement...', 'success');
            setTimeout(() => {
                window.location.href = `paiement.html?ticket_id=${data.data.ticket_id}`;
            }, 1500);
        } else {
            showAlert(data.message, 'error');
        }
    } catch (error) {
        hideProcessingOverlay();
        showAlert('Erreur lors de la réservation', 'error');
        console.error(error);
    }
}

/**
 * Affiche l'overlay de traitement
 */
function showProcessingOverlay(message = 'Traitement en cours...') {
    const overlay = document.createElement('div');
    overlay.id = 'processingOverlay';
    overlay.className = 'processing-overlay';
    overlay.innerHTML = `
        <div class="processing-content">
            <div class="processing-spinner"></div>
            <h3 style="margin: 0; font-size: 1.3rem;">${message}</h3>
            <p style="margin: 10px 0 0; opacity: 0.8;">Veuillez patienter</p>
        </div>
    `;
    document.body.appendChild(overlay);
}

/**
 * Masque l'overlay de traitement
 */
function hideProcessingOverlay() {
    const overlay = document.getElementById('processingOverlay');
    if (overlay) {
        overlay.remove();
    }
}