<?php
require_once 'config.php';
requireLogin();

header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'pay':
        processPayment();
        break;
    case 'history':
        getPaymentHistory();
        break;
    case 'get':
        getPayment();
        break;
    default:
        jsonResponse(false, 'Action non valide');
}

function processPayment() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    $ticket_id = intval($_POST['ticket_id'] ?? 0);
    $methode = cleanInput($_POST['methode_paiement'] ?? '');
    
    if ($ticket_id <= 0) {
        jsonResponse(false, 'Ticket invalide');
    }
    
    $allowed_methods = ['carte', 'especes', 'virement'];
    if (!in_array($methode, $allowed_methods)) {
        jsonResponse(false, 'Méthode de paiement invalide');
    }
    
    // Vérifier que le ticket appartient à l'utilisateur et est réservé
    $stmt = $conn->prepare("SELECT * FROM tickets WHERE id = ? AND user_id = ? AND statut = 'reserve'");
    $stmt->bind_param("ii", $ticket_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Ticket non trouvé ou déjà payé/annulé');
    }
    
    $ticket = $result->fetch_assoc();
    
    // Vérifier si un paiement existe déjà
    $stmt = $conn->prepare("SELECT id FROM paiements WHERE ticket_id = ? AND statut = 'valide'");
    $stmt->bind_param("i", $ticket_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        jsonResponse(false, 'Ce ticket a déjà été payé');
    }
    
    $reference = generateReference('PAY');
    
    // Démarrer une transaction
    $conn->begin_transaction();
    
    try {
        // Créer le paiement
        $stmt = $conn->prepare("INSERT INTO paiements (ticket_id, reference, montant, methode_paiement, statut, date_paiement) 
                               VALUES (?, ?, ?, ?, 'valide', NOW())");
        $stmt->bind_param("isds", $ticket_id, $reference, $ticket['prix_total'], $methode);
        $stmt->execute();
        $paiement_id = $conn->insert_id;
        
        // Mettre à jour le statut du ticket
        $stmt = $conn->prepare("UPDATE tickets SET statut = 'paye' WHERE id = ?");
        $stmt->bind_param("i", $ticket_id);
        $stmt->execute();
        
        $conn->commit();
        
        jsonResponse(true, 'Paiement effectué avec succès', [
            'paiement_id' => $paiement_id,
            'reference' => $reference,
            'montant' => $ticket['prix_total']
        ]);
    } catch (Exception $e) {
        $conn->rollback();
        jsonResponse(false, 'Erreur lors du paiement');
    }
    
    $stmt->close();
    $conn->close();
}

function getPaymentHistory() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    
    $query = "SELECT p.*, t.reference as ticket_reference, t.quantite,
                     m.equipe_domicile, m.equipe_exterieure, m.date_match
              FROM paiements p
              JOIN tickets t ON p.ticket_id = t.id
              JOIN matchs m ON t.match_id = m.id
              WHERE t.user_id = ?
              ORDER BY p.created_at DESC";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $paiements = [];
    while ($row = $result->fetch_assoc()) {
        $paiements[] = $row;
    }
    
    jsonResponse(true, 'Historique récupéré', $paiements);
    
    $stmt->close();
    $conn->close();
}

function getPayment() {
    $conn = getDBConnection();
    
    $user_id = $_SESSION['user_id'];
    $paiement_id = intval($_GET['id'] ?? 0);
    
    if ($paiement_id <= 0) {
        jsonResponse(false, 'ID de paiement invalide');
    }
    
    $query = "SELECT p.*, t.reference as ticket_reference, t.quantite, t.prix_total,
                     m.equipe_domicile, m.equipe_exterieure, m.date_match,
                     s.nom as stade_nom
              FROM paiements p
              JOIN tickets t ON p.ticket_id = t.id
              JOIN matchs m ON t.match_id = m.id
              JOIN stades s ON m.stade_id = s.id
              WHERE p.id = ? AND t.user_id = ?";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("ii", $paiement_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Paiement non trouvé');
    }
    
    $paiement = $result->fetch_assoc();
    jsonResponse(true, 'Paiement récupéré', $paiement);
    
    $stmt->close();
    $conn->close();
}
?>

