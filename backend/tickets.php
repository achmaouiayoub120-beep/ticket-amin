<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'reserve':
        reserveTicket();
        break;
    case 'list':
        listTickets();
        break;
    case 'cancel':
        cancelTicket();
        break;
    case 'get':
        getTicket();
        break;
    default:
        jsonResponse(false, 'Action non valide');
}

function reserveTicket() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    $match_id = intval($_POST['match_id'] ?? 0);
    $quantite = intval($_POST['quantite'] ?? 1);
    
    if ($match_id <= 0) {
        jsonResponse(false, 'Match invalide');
    }
    
    if ($quantite <= 0 || $quantite > 10) {
        jsonResponse(false, 'La quantité doit être entre 1 et 10');
    }
    
    // Vérifier le match et les places disponibles
    $stmt = $conn->prepare("SELECT prix_ticket, places_disponibles FROM matchs WHERE id = ? AND statut = 'a_venir'");
    $stmt->bind_param("i", $match_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Match non disponible');
    }
    
    $match = $result->fetch_assoc();
    
    if ($match['places_disponibles'] < $quantite) {
        jsonResponse(false, 'Pas assez de places disponibles');
    }
    
    $prix_total = $match['prix_ticket'] * $quantite;
    $reference = generateReference('TKT');
    
    // Démarrer une transaction
    $conn->begin_transaction();
    
    try {
        // Créer le ticket
        $stmt = $conn->prepare("INSERT INTO tickets (user_id, match_id, reference, quantite, prix_total, statut) VALUES (?, ?, ?, ?, ?, 'reserve')");
        $stmt->bind_param("iisid", $user_id, $match_id, $reference, $quantite, $prix_total);
        $stmt->execute();
        $ticket_id = $conn->insert_id;
        
        // Mettre à jour les places disponibles
        $new_places = $match['places_disponibles'] - $quantite;
        $stmt = $conn->prepare("UPDATE matchs SET places_disponibles = ? WHERE id = ?");
        $stmt->bind_param("ii", $new_places, $match_id);
        $stmt->execute();
        
        $conn->commit();
        
        jsonResponse(true, 'Réservation réussie', [
            'ticket_id' => $ticket_id,
            'reference' => $reference,
            'prix_total' => $prix_total
        ]);
    } catch (Exception $e) {
        $conn->rollback();
        jsonResponse(false, 'Erreur lors de la réservation');
    }
    
    $stmt->close();
    $conn->close();
}

function listTickets() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    
    $query = "SELECT t.*, m.equipe_domicile, m.equipe_exterieure, m.date_match, 
                     s.nom as stade_nom, s.ville
              FROM tickets t
              JOIN matchs m ON t.match_id = m.id
              JOIN stades s ON m.stade_id = s.id
              WHERE t.user_id = ?
              ORDER BY t.created_at DESC";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $tickets = [];
    while ($row = $result->fetch_assoc()) {
        $tickets[] = $row;
    }
    
    jsonResponse(true, 'Tickets récupérés', $tickets);
    
    $stmt->close();
    $conn->close();
}

function cancelTicket() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    $ticket_id = intval($_POST['ticket_id'] ?? 0);
    
    if ($ticket_id <= 0) {
        jsonResponse(false, 'Ticket invalide');
    }
    
    // Vérifier que le ticket appartient à l'utilisateur et n'est pas déjà payé
    $stmt = $conn->prepare("SELECT t.*, m.places_disponibles, m.id as match_id 
                           FROM tickets t
                           JOIN matchs m ON t.match_id = m.id
                           WHERE t.id = ? AND t.user_id = ?");
    $stmt->bind_param("ii", $ticket_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Ticket non trouvé');
    }
    
    $ticket = $result->fetch_assoc();
    
    if ($ticket['statut'] === 'paye') {
        jsonResponse(false, 'Impossible d\'annuler un ticket déjà payé');
    }
    
    if ($ticket['statut'] === 'annule') {
        jsonResponse(false, 'Ce ticket est déjà annulé');
    }
    
    // Démarrer une transaction
    $conn->begin_transaction();
    
    try {
        // Annuler le ticket
        $stmt = $conn->prepare("UPDATE tickets SET statut = 'annule' WHERE id = ?");
        $stmt->bind_param("i", $ticket_id);
        $stmt->execute();
        
        // Remettre les places disponibles
        $new_places = $ticket['places_disponibles'] + $ticket['quantite'];
        $stmt = $conn->prepare("UPDATE matchs SET places_disponibles = ? WHERE id = ?");
        $stmt->bind_param("ii", $new_places, $ticket['match_id']);
        $stmt->execute();
        
        $conn->commit();
        
        jsonResponse(true, 'Ticket annulé avec succès');
    } catch (Exception $e) {
        $conn->rollback();
        jsonResponse(false, 'Erreur lors de l\'annulation');
    }
    
    $stmt->close();
    $conn->close();
}

function getTicket() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    $ticket_id = intval($_GET['id'] ?? 0);
    
    if ($ticket_id <= 0) {
        jsonResponse(false, 'ID de ticket invalide');
    }
    
    $query = "SELECT t.*, m.equipe_domicile, m.equipe_exterieure, m.date_match, m.prix_ticket,
                     s.nom as stade_nom, s.ville, s.adresse
              FROM tickets t
              JOIN matchs m ON t.match_id = m.id
              JOIN stades s ON m.stade_id = s.id
              WHERE t.id = ? AND t.user_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("ii", $ticket_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Ticket non trouvé');
    }
    
    $ticket = $result->fetch_assoc();
    jsonResponse(true, 'Ticket récupéré', $ticket);
    
    $stmt->close();
    $conn->close();
}
?>

