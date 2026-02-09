// Configuration de l'API
const API_BASE = '../backend';

// Fonctions utilitaires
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

function formatPrice(price) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
    }).format(price);
}

// Vérifier l'authentification
async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/auth.php?action=check`);
        const data = await response.json();
        return data.success;
    } catch (error) {
        return false;
    }
}

// Rediriger si non connecté
async function requireAuth() {
    const isAuth = await checkAuth();
    if (!isAuth) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Fonction de déconnexion
async function logout() {
    try {
        const response = await fetch(`${API_BASE}/auth.php?action=logout`);
        const data = await response.json();
        if (data.success) {
            window.location.href = 'login.html';
        }
    } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
    }
}

// Validation des formulaires
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        const value = input.value.trim();
        input.classList.remove('error');
        
        if (!value) {
            input.classList.add('error');
            isValid = false;
        }
        
        if (input.type === 'email' && value && !validateEmail(value)) {
            input.classList.add('error');
            isValid = false;
        }
        
        if (input.name === 'password' && value && !validatePassword(value)) {
            input.classList.add('error');
            isValid = false;
        }
    });
    
    return isValid;
}

// ✅ FONCTION CORRIGÉE - Navigation unifiée pour toutes les pages
function updateNavigation() {
    checkAuth().then(isAuth => {
        const navLinks = document.getElementById('navLinks');
        if (navLinks) {
            if (isAuth) {
                // ✅ Navigation complète avec TOUS les liens
                navLinks.innerHTML = `
                    <li><a href="competitions.html">Compétitions</a></li>
                    <li><a href="matchs.html">Matchs</a></li>
                    <li><a href="stades.html">Stades</a></li>
                    <li><a href="tickets.html">Mes Tickets</a></li>
                    <li><a href="#" onclick="logout(); return false;">Déconnexion</a></li>
                `;
            } else {
                // Navigation pour utilisateurs non connectés
                navLinks.innerHTML = `
                    <li><a href="index.html">Accueil</a></li>
                    <li><a href="login.html">Connexion</a></li>
                    <li><a href="register.html">Inscription</a></li>
                `;
            }
        }
    });
}

// Initialiser la navigation au chargement
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
});