<?php
/**
 * ADMIN CONFIGURATION
 * Gestion des rôles et protections admin
 */
require_once 'config.php';

/**
 * Vérifie si l'utilisateur est admin
 */
function isAdmin() {
    if (!isLoggedIn()) return false;
    
    $conn = getDBConnection();
    $stmt = $conn->prepare("SELECT role FROM users WHERE id = ?");
    $stmt->bind_param("i", $_SESSION['user_id']);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        $stmt->close();
        $conn->close();
        return false;
    }
    
    $user = $result->fetch_assoc();
    $stmt->close();
    $conn->close();
    
    return $user['role'] === 'admin';
}

/**
 * Requiert un accès admin - redirige sinon
 */
function requireAdmin() {
    if (!isLoggedIn()) {
        header('Location: ../frontend/login.html');
        exit();
    }
    if (!isAdmin()) {
        jsonResponse(false, 'Accès non autorisé. Vous devez être administrateur.');
    }
}

/**
 * Requiert un accès admin pour les pages HTML (redirection)
 */
function requireAdminPage() {
    if (!isLoggedIn() || !isAdmin()) {
        header('Location: ../frontend/login.html');
        exit();
    }
}
?>
