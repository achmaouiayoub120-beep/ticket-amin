<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'list':
        listMatchs();
        break;
    case 'get':
        getMatch();
        break;
    case 'by_competition':
        getMatchsByCompetition();
        break;
    case 'by_stade':
        getMatchsByStade();
        break;
    default:
        listMatchs();
}

/**
 * Liste tous les matchs avec filtres optionnels
 */
function listMatchs() {
    $conn = getDBConnection();
    
    $competition_id = isset($_GET['competition_id']) ? intval($_GET['competition_id']) : 0;
    $stade_id = isset($_GET['stade_id']) ? intval($_GET['stade_id']) : 0;
    $journee = isset($_GET['journee']) ? cleanInput($_GET['journee']) : '';
    
    // Requête de base avec tous les champs nécessaires
    $query = "SELECT m.id,
                     m.journee,
                     m.equipe_domicile,
                     m.equipe_exterieure,
                     m.date_match,
                     m.prix_ticket,
                     m.places_disponibles,
                     m.statut,
                     m.competition_id,
                     m.stade_id,
                     s.nom as stade_nom,
                     s.ville,
                     s.adresse,
                     s.capacite,
                     s.image as stade_image,
                     c.name as competition_name,
                     c.logo as competition_logo,
                     c.type_competition
              FROM matchs m 
              JOIN stades s ON m.stade_id = s.id 
              JOIN competitions c ON m.competition_id = c.id
              WHERE m.statut = 'a_venir'";
    
    $params = [];
    $types = "";
    
    // Filtre par compétition
    if ($competition_id > 0) {
        $query .= " AND m.competition_id = ?";
        $params[] = $competition_id;
        $types .= "i";
    }
    
    // Filtre par stade
    if ($stade_id > 0) {
        $query .= " AND m.stade_id = ?";
        $params[] = $stade_id;
        $types .= "i";
    }
    
    // Filtre par journée
    if (!empty($journee)) {
        $query .= " AND m.journee = ?";
        $params[] = $journee;
        $types .= "s";
    }
    
    $query .= " ORDER BY m.date_match ASC";
    
    // Exécution de la requête
    if (count($params) > 0) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    if (!$result) {
        jsonResponse(false, 'Erreur lors de la récupération des matchs');
    }
    
    $matchs = [];
    while ($row = $result->fetch_assoc()) {
        // Nettoyer le chemin du logo de compétition
        if (!empty($row['competition_logo'])) {
            $row['competition_logo'] = basename($row['competition_logo']);
        }
        
        $matchs[] = $row;
    }
    
    jsonResponse(true, 'Matchs récupérés', $matchs);
    
    if (isset($stmt)) {
        $stmt->close();
    }
    $conn->close();
}

/**
 * Récupère un match spécifique avec tous ses détails
 */
function getMatch() {
    $conn = getDBConnection();
    
    $match_id = intval($_GET['id'] ?? 0);
    
    if ($match_id <= 0) {
        jsonResponse(false, 'ID de match invalide');
    }
    
    $stmt = $conn->prepare("SELECT m.id,
                                   m.journee,
                                   m.equipe_domicile,
                                   m.equipe_exterieure,
                                   m.date_match,
                                   m.prix_ticket,
                                   m.places_disponibles,
                                   m.statut,
                                   m.competition_id,
                                   m.stade_id,
                                   s.nom as stade_nom,
                                   s.ville,
                                   s.adresse,
                                   s.capacite,
                                   s.image as stade_image,
                                   s.latitude,
                                   s.longitude,
                                   c.name as competition_name,
                                   c.logo as competition_logo,
                                   c.description as competition_description,
                                   c.type_competition
                           FROM matchs m 
                           JOIN stades s ON m.stade_id = s.id 
                           JOIN competitions c ON m.competition_id = c.id
                           WHERE m.id = ?");
    $stmt->bind_param("i", $match_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Match non trouvé');
    }
    
    $match = $result->fetch_assoc();
    
    // Nettoyer le chemin du logo de compétition
    if (!empty($match['competition_logo'])) {
        $match['competition_logo'] = basename($match['competition_logo']);
    }
    
    jsonResponse(true, 'Match récupéré', $match);
    
    $stmt->close();
    $conn->close();
}

/**
 * Récupère tous les matchs d'une compétition
 */
function getMatchsByCompetition() {
    $conn = getDBConnection();
    
    $competition_id = intval($_GET['competition_id'] ?? 0);
    
    if ($competition_id <= 0) {
        jsonResponse(false, 'ID de compétition invalide');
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
              WHERE m.competition_id = ? AND m.statut = 'a_venir'
              ORDER BY m.date_match ASC";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $competition_id);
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

/**
 * Récupère tous les matchs d'un stade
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