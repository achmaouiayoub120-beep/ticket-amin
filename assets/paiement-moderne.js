/**
 * PAIEMENT MODERNE - JAVASCRIPT
 * Gestion de la sélection de méthode de paiement et du processing
 */

let ticketData = null;
let selectedPaymentMethod = null;

/**
 * Charge les informations du ticket
 */
async function loadTicketForPayment() {
    const urlParams = new URLSearchParams(window.location.search);
    const ticketId = urlParams.get('ticket_id');
    
    if (!ticketId) {
        showAlert('Ticket non spécifié', 'error');
        setTimeout(() => window.location.href = 'tickets.html', 2000);
        return;
    }
    
    const loading = document.getElementById('loading');
    loading.style.display = 'flex';
    
    try {
        const response = await fetch(`../backend/tickets.php?action=get&id=${ticketId}`);
        const data = await response.json();
        
        loading.style.display = 'none';
        
        if (data.success) {
            ticketData = data.data;
            
            // Vérifier le statut
            if (ticketData.statut === 'paye') {
                showAlert('Ce ticket a déjà été payé', 'error');
                setTimeout(() => window.location.href = 'tickets.html', 2000);
                return;
            }
            
            if (ticketData.statut === 'annule') {
                showAlert('Ce ticket a été annulé', 'error');
                setTimeout(() => window.location.href = 'tickets.html', 2000);
                return;
            }
            
            displayTicketRecap();
            displayPaymentMethods();
            displayAmountSummary();
            document.getElementById('paymentContainer').style.display = 'block';
        } else {
            showAlert('Ticket non trouvé', 'error');
            setTimeout(() => window.location.href = 'tickets.html', 2000);
        }
    } catch (error) {
        loading.style.display = 'none';
        showAlert('Erreur lors du chargement du ticket', 'error');
        console.error(error);
    }
}

/**
 * Affiche le récapitulatif du ticket
 */
function displayTicketRecap() {
    const container = document.getElementById('ticketRecapContainer');
    
    container.innerHTML = `
        <div class="ticket-recap-card">
            <div class="ticket-recap-header">
                <h3>${ticketData.equipe_domicile} <span class="match-vs">vs</span> ${ticketData.equipe_exterieure}</h3>
                <div class="ticket-reference">
                    🎫 ${ticketData.reference}
                </div>
            </div>
            <div class="ticket-recap-info">
                <div class="recap-item">
                    <div class="recap-label">🏟 Stade</div>
                    <div class="recap-value">${ticketData.stade_nom}</div>
                </div>
                <div class="recap-item">
                    <div class="recap-label">🏙️ Ville</div>
                    <div class="recap-value">${ticketData.ville}</div>
                </div>
                <div class="recap-item">
                    <div class="recap-label">📅 Date & Heure</div>
                    <div class="recap-value">${formatDate(ticketData.date_match)}</div>
                </div>
                <div class="recap-item">
                    <div class="recap-label">🎫 Billets</div>
                    <div class="recap-value">${ticketData.quantite} personne(s)</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Affiche les méthodes de paiement
 */
function displayPaymentMethods() {
    const container = document.getElementById('paymentMethodsContainer');
    
    container.innerHTML = `
        <div class="payment-section">
            <h3 class="section-title">
                💳 Choisissez votre méthode de paiement
            </h3>
            
            <div class="payment-methods-grid">
                <!-- Carte bancaire -->
                <label class="payment-method-card" for="method-carte">
                    <input type="radio" name="payment_method" id="method-carte" value="carte" onchange="selectPaymentMethod('carte')">
                    <div class="payment-icon">💳</div>
                    <div class="payment-name">Carte Bancaire</div>
                    <div class="payment-description">Visa, Mastercard, CIB</div>
                </label>
                
                <!-- Virement -->
                <label class="payment-method-card" for="method-virement">
                    <input type="radio" name="payment_method" id="method-virement" value="virement" onchange="selectPaymentMethod('virement')">
                    <div class="payment-icon">🏦</div>
                    <div class="payment-name">Virement Bancaire</div>
                    <div class="payment-description">Paiement par virement</div>
                </label>
                
                <!-- Espèces -->
                <label class="payment-method-card" for="method-especes">
                    <input type="radio" name="payment_method" id="method-especes" value="especes" onchange="selectPaymentMethod('especes')">
                    <div class="payment-icon">💵</div>
                    <div class="payment-name">Espèces</div>
                    <div class="payment-description">Paiement sur place</div>
                </label>
            </div>
            
            <!-- Formulaire carte bancaire (affiché si carte sélectionnée) -->
            <div id="cardDetailsForm" class="card-details-form">
                <h4 style="margin: 0 0 20px 0; color: var(--dark-blue);">Informations de la carte</h4>
                <div class="form-group-payment">
                    <label>Numéro de carte</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxlength="19">
                </div>
                <div class="form-group-payment">
                    <label>Nom du titulaire</label>
                    <input type="text" placeholder="NOM PRÉNOM">
                </div>
                <div class="form-row">
                    <div class="form-group-payment">
                        <label>Date d'expiration</label>
                        <input type="text" placeholder="MM/AA" maxlength="5">
                    </div>
                    <div class="form-group-payment">
                        <label>CVV</label>
                        <input type="text" placeholder="123" maxlength="3">
                    </div>
                </div>
                <div class="security-badge">
                    🔒 <strong>Paiement 100% sécurisé</strong> - Vos données sont cryptées
                </div>
            </div>
        </div>
    `;
}

/**
 * Affiche le récapitulatif du montant
 */
function displayAmountSummary() {
    const container = document.getElementById('amountSummaryContainer');
    
    const prixUnitaire = ticketData.prix_total / ticketData.quantite;
    
    container.innerHTML = `
        <div class="amount-summary">
            <h3 class="section-title">💰 Récapitulatif du paiement</h3>
            
            <div class="amount-row">
                <span class="amount-label">Prix unitaire</span>
                <span class="amount-value">${formatPrice(prixUnitaire)}</span>
            </div>
            <div class="amount-row">
                <span class="amount-label">Quantité</span>
                <span class="amount-value">${ticketData.quantite} billet(s)</span>
            </div>
            
            <div class="amount-total">
                <div class="amount-row">
                    <span class="amount-label">MONTANT TOTAL</span>
                    <span class="amount-value">${formatPrice(ticketData.prix_total)}</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Sélectionne une méthode de paiement
 */
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    
    // Mettre à jour les cards visuellement
    document.querySelectorAll('.payment-method-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    const selectedCard = document.querySelector(`#method-${method}`).closest('.payment-method-card');
    selectedCard.classList.add('selected');
    
    // Afficher/masquer le formulaire de carte bancaire
    const cardForm = document.getElementById('cardDetailsForm');
    if (method === 'carte') {
        cardForm.classList.add('active');
    } else {
        cardForm.classList.remove('active');
    }
    
    // Activer le bouton de paiement
    document.getElementById('payBtn').disabled = false;
}

/**
 * Traite le paiement
 */
async function processPayment() {
    if (!selectedPaymentMethod) {
        showAlert('Veuillez sélectionner une méthode de paiement', 'error');
        return;
    }
    
    // Afficher l'overlay de chargement
    showProcessingOverlay('Traitement du paiement en cours...');
    
    const formData = new FormData();
    formData.append('action', 'pay');
    formData.append('ticket_id', ticketData.id);
    formData.append('methode_paiement', selectedPaymentMethod);
    
    try {
        const response = await fetch('../backend/paiements.php', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        hideProcessingOverlay();
        
        if (data.success) {
            showSuccessModal();
        } else {
            showAlert(data.message, 'error');
        }
    } catch (error) {
        hideProcessingOverlay();
        showAlert('Erreur lors du paiement', 'error');
        console.error(error);
    }
}

/**
 * Affiche le modal de succès
 */
function showSuccessModal() {
    const modal = document.createElement('div');
    modal.className = 'success-modal';
    modal.innerHTML = `
        <div class="success-content">
            <div class="success-icon">✓</div>
            <h2>Paiement réussi !</h2>
            <p>Votre paiement a été traité avec succès. Vous allez être redirigé vers vos billets.</p>
            <button class="btn btn-primary" style="width: 100%; padding: 15px; font-size: 1.1rem;" onclick="redirectToTickets()">
                Voir mes billets
            </button>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Redirection automatique après 3 secondes
    setTimeout(redirectToTickets, 3000);
}

/**
 * Redirige vers les tickets
 */
function redirectToTickets() {
    window.location.href = 'tickets.html';
}

/**
 * Annule le paiement
 */
function cancelPayment() {
    if (confirm('Êtes-vous sûr de vouloir annuler le paiement ?')) {
        window.location.href = 'tickets.html';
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