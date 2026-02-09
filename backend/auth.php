<?php
require_once 'config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'register':
        register();
        break;
    case 'login':
        login();
        break;
    case 'logout':
        logout();
        break;
    case 'check':
        checkAuth();
        break;
    default:
        jsonResponse(false, 'Action non valide');
}

function register() {
    $conn = getDBConnection();
    
    $nom = cleanInput($_POST['nom'] ?? '');
    $prenom = cleanInput($_POST['prenom'] ?? '');
    $email = cleanInput($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $telephone = cleanInput($_POST['telephone'] ?? '');
    
    // Validation
    if (empty($nom) || empty($prenom) || empty($email) || empty($password)) {
        jsonResponse(false, 'Tous les champs obligatoires doivent être remplis');
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(false, 'Email invalide');
    }
    
    if (strlen($password) < 6) {
        jsonResponse(false, 'Le mot de passe doit contenir au moins 6 caractères');
    }
    
    // Vérifier si l'email existe déjà
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        jsonResponse(false, 'Cet email est déjà utilisé');
    }
    
    // Hasher le mot de passe
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    // Insérer l'utilisateur
    $stmt = $conn->prepare("INSERT INTO users (nom, prenom, email, password, telephone) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $nom, $prenom, $email, $hashedPassword, $telephone);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Inscription réussie', ['user_id' => $conn->insert_id]);
    } else {
        jsonResponse(false, 'Erreur lors de l\'inscription');
    }
    
    $stmt->close();
    $conn->close();
}

function login() {
    $conn = getDBConnection();
    
    $email = cleanInput($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        jsonResponse(false, 'Email et mot de passe requis');
    }
    
    $stmt = $conn->prepare("SELECT id, nom, prenom, email, password, role, status FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Email ou mot de passe incorrect');
    }
    
    $user = $result->fetch_assoc();
    
    if (!password_verify($password, $user['password'])) {
        jsonResponse(false, 'Email ou mot de passe incorrect');
    }
    
    // Vérifier si le compte est bloqué
    if (isset($user['status']) && $user['status'] === 'blocked') {
        jsonResponse(false, 'Votre compte a été bloqué. Contactez l\'administrateur.');
    }
    
    // Créer la session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_nom'] = $user['nom'];
    $_SESSION['user_prenom'] = $user['prenom'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['user_role'] = $user['role'] ?? 'user';
    
    jsonResponse(true, 'Connexion réussie', [
        'user_id' => $user['id'],
        'nom' => $user['nom'],
        'prenom' => $user['prenom'],
        'email' => $user['email'],
        'role' => $user['role'] ?? 'user'
    ]);
    
    $stmt->close();
    $conn->close();
}

function logout() {
    session_destroy();
    jsonResponse(true, 'Déconnexion réussie');
}

function checkAuth() {
    if (isLoggedIn()) {
        jsonResponse(true, 'Utilisateur connecté', [
            'user_id' => $_SESSION['user_id'],
            'nom' => $_SESSION['user_nom'],
            'prenom' => $_SESSION['user_prenom'],
            'email' => $_SESSION['user_email'],
            'role' => $_SESSION['user_role'] ?? 'user'
        ]);
    } else {
        jsonResponse(false, 'Utilisateur non connecté');
    }
}
?>

