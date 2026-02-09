<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'list':
        listStades();
        break;
    case 'get':
        getStade();
        break;
    case 'matchs':
        getMatchsByStade();
        break;
    default:
        listStades();
}

/**
 * Liste tous les stades
 */
function listStades() {
    $conn = getDBConnection();
    
    $query = "SELECT 
                s.*,
                (SELECT COUNT(*) FROM matchs WHERE stade_id = s.id AND statut = 'a_venir') as nb_matchs_futurs
              FROM stades s 
              ORDER BY s.capacite DESC";
    
    $result = $conn->query($query);
    
    if (!$result) {
        jsonResponse(false, 'Erreur lors de la récupération des stades');
    }
    
    $stades = [];
    while ($row = $result->fetch_assoc()) {
        $stades[] = $row;
    }
    
    jsonResponse(true, 'Stades récupérés', $stades);
    
    $conn->close();
}

/**
 * Récupère un stade spécifique
 */
function getStade() {
    $conn = getDBConnection();
    
    $stade_id = intval($_GET['id'] ?? 0);
    
    if ($stade_id <= 0) {
        jsonResponse(false, 'ID de stade invalide');
    }
    
    $stmt = $conn->prepare("SELECT 
                              s.*,
                              (SELECT COUNT(*) FROM matchs WHERE stade_id = s.id AND statut = 'a_venir') as nb_matchs_futurs
                           FROM stades s 
                           WHERE s.id = ?");
    $stmt->bind_param("i", $stade_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Stade non trouvé');
    }
    
    $stade = $result->fetch_assoc();
    jsonResponse(true, 'Stade récupéré', $stade);
    
    $stmt->close();
    $conn->close();
}

/**
 * Récupère tous les matchs d'un stade spécifique
 */
function getMatchsByStade() {
    $conn = getDBConnection();
    
    $stade_id = intval($_GET['stade_id'] ?? 0);
    
    if ($stade_id <= 0) {
        jsonResponse(false, 'ID de stade invalide');
    }
    
    $query = "SELECT m.*, 
                     s.nom as stade_nom, 
                     s.ville, 
                     s.adresse, 
                     c.name as competition_name, 
                     c.logo as competition_logo
              FROM matchs m 
              JOIN stades s ON m.stade_id = s.id 
              JOIN competitions c ON m.competition_id = c.id
              WHERE m.stade_id = ? AND m.statut = 'a_venir' 
              ORDER BY m.date_match ASC";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $stade_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $matchs = [];
    while ($row = $result->fetch_assoc()) {
        if (!empty($row['competition_logo'])) {
            $row['competition_logo'] = basename($row['competition_logo']);
        }
        $matchs[] = $row;
    }
    
    jsonResponse(true, 'Matchs récupérés', $matchs);
    
    $stmt->close();
    $conn->close();
}
?>