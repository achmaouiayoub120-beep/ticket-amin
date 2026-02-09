<?php
require_once 'config.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'list':
        listCompetitions();
        break;
    case 'get':
        getCompetition();
        break;
    case 'planning':
        getCompetitionPlanning();
        break;
    default:
        listCompetitions();
}

/**
 * Liste toutes les compétitions
 */
function listCompetitions() {
    $conn = getDBConnection();
    
    $query = "SELECT 
                c.*,
                (SELECT COUNT(*) FROM matchs WHERE competition_id = c.id AND statut = 'a_venir') as nb_matchs
              FROM competitions c 
              ORDER BY c.name ASC";
    
    $result = $conn->query($query);
    
    if (!$result) {
        jsonResponse(false, 'Erreur lors de la récupération des compétitions');
    }
    
    $competitions = [];
    while ($row = $result->fetch_assoc()) {
        if (!empty($row['logo'])) {
            $row['logo'] = basename($row['logo']);
        }
        $competitions[] = $row;
    }
    
    jsonResponse(true, 'Compétitions récupérées', $competitions);
    
    $conn->close();
}

/**
 * Récupère une compétition spécifique
 */
function getCompetition() {
    $conn = getDBConnection();
    
    $competition_id = intval($_GET['id'] ?? 0);
    
    if ($competition_id <= 0) {
        jsonResponse(false, 'ID de compétition invalide');
    }
    
    $stmt = $conn->prepare("SELECT 
                              c.*,
                              (SELECT COUNT(*) FROM matchs WHERE competition_id = c.id AND statut = 'a_venir') as nb_matchs
                           FROM competitions c 
                           WHERE c.id = ?");
    $stmt->bind_param("i", $competition_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Compétition non trouvée');
    }
    
    $competition = $result->fetch_assoc();
    
    if (!empty($competition['logo'])) {
        $competition['logo'] = basename($competition['logo']);
    }
    
    jsonResponse(true, 'Compétition récupérée', $competition);
    
    $stmt->close();
    $conn->close();
}

/**
 * Récupère le planning complet d'une compétition organisé par journées
 */
function getCompetitionPlanning() {
    $conn = getDBConnection();
    
    $competition_id = intval($_GET['id'] ?? 0);
    
    if ($competition_id <= 0) {
        jsonResponse(false, 'ID de compétition invalide');
    }
    
    // Récupérer les infos de la compétition
    $stmt = $conn->prepare("SELECT * FROM competitions WHERE id = ?");
    $stmt->bind_param("i", $competition_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Compétition non trouvée');
    }
    
    $competition = $result->fetch_assoc();
    
    // Récupérer tous les matchs organisés par journée
    $stmt = $conn->prepare("SELECT 
                              m.*,
                              s.nom as stade_nom,
                              s.ville,
                              s.adresse,
                              s.capacite,
                              c.name as competition_name,
                              c.logo as competition_logo
                           FROM matchs m
                           JOIN stades s ON m.stade_id = s.id
                           JOIN competitions c ON m.competition_id = c.id
                           WHERE m.competition_id = ? AND m.statut = 'a_venir'
                           ORDER BY m.journee, m.date_match ASC");
    $stmt->bind_param("i", $competition_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $matchs = [];
    $journees = [];
    
    while ($row = $result->fetch_assoc()) {
        if (!empty($row['competition_logo'])) {
            $row['competition_logo'] = basename($row['competition_logo']);
        }
        
        $journee = $row['journee'] ?? 'Sans journée';
        
        if (!isset($journees[$journee])) {
            $journees[$journee] = [];
        }
        
        $journees[$journee][] = $row;
        $matchs[] = $row;
    }
    
    jsonResponse(true, 'Planning récupéré', [
        'competition' => $competition,
        'matchs' => $matchs,
        'journees' => $journees,
        'nb_journees' => count($journees),
        'nb_matchs' => count($matchs)
    ]);
    
    $stmt->close();
    $conn->close();
}
?>