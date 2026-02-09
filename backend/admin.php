<?php
/**
 * ADMIN API ENDPOINTS
 * Dashboard stats, CRUD matchs, stades, tickets, users
 */
require_once 'admin_config.php';

header('Content-Type: application/json');

// Vérifier l'accès admin
if (!isLoggedIn() || !isAdmin()) {
    jsonResponse(false, 'Accès non autorisé');
}

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    // Dashboard
    case 'dashboard_stats':
        getDashboardStats();
        break;
    case 'recent_tickets':
        getRecentTickets();
        break;
    case 'tickets_per_match':
        getTicketsPerMatch();
        break;
    case 'tickets_per_day':
        getTicketsPerDay();
        break;
    
    // Matchs CRUD
    case 'list_matchs':
        adminListMatchs();
        break;
    case 'get_match':
        adminGetMatch();
        break;
    case 'create_match':
        adminCreateMatch();
        break;
    case 'update_match':
        adminUpdateMatch();
        break;
    case 'delete_match':
        adminDeleteMatch();
        break;
    
    // Stades CRUD
    case 'list_stades':
        adminListStades();
        break;
    case 'create_stade':
        adminCreateStade();
        break;
    case 'update_stade':
        adminUpdateStade();
        break;
    case 'delete_stade':
        adminDeleteStade();
        break;
    
    // Tickets
    case 'list_tickets':
        adminListTickets();
        break;
    case 'update_ticket_status':
        adminUpdateTicketStatus();
        break;
    
    // Users
    case 'list_users':
        adminListUsers();
        break;
    case 'update_user_role':
        adminUpdateUserRole();
        break;
    case 'toggle_user_status':
        adminToggleUserStatus();
        break;
    
    // Competitions
    case 'list_competitions':
        adminListCompetitions();
        break;
    
    default:
        jsonResponse(false, 'Action admin non valide');
}

/* ============================================
   DASHBOARD
   ============================================ */

function getDashboardStats() {
    $conn = getDBConnection();
    
    // Total tickets vendus (payés)
    $result = $conn->query("SELECT COUNT(*) as total, COALESCE(SUM(prix_total), 0) as revenue FROM tickets WHERE statut = 'paye'");
    $tickets = $result->fetch_assoc();
    
    // Total tickets réservés
    $result = $conn->query("SELECT COUNT(*) as total FROM tickets WHERE statut = 'reserve'");
    $reserved = $result->fetch_assoc();
    
    // Total matchs
    $result = $conn->query("SELECT COUNT(*) as total FROM matchs");
    $matchs = $result->fetch_assoc();
    
    // Matchs à venir
    $result = $conn->query("SELECT COUNT(*) as total FROM matchs WHERE statut = 'a_venir'");
    $upcoming = $result->fetch_assoc();
    
    // Total utilisateurs
    $result = $conn->query("SELECT COUNT(*) as total FROM users");
    $users = $result->fetch_assoc();
    
    // Total stades
    $result = $conn->query("SELECT COUNT(*) as total FROM stades");
    $stades = $result->fetch_assoc();
    
    // Revenus totaux
    $result = $conn->query("SELECT COALESCE(SUM(montant), 0) as total FROM paiements WHERE statut = 'valide'");
    $revenue = $result->fetch_assoc();
    
    jsonResponse(true, 'Statistiques récupérées', [
        'tickets_payes' => (int)$tickets['total'],
        'tickets_reserves' => (int)$reserved['total'],
        'revenue' => (float)$revenue['total'],
        'total_matchs' => (int)$matchs['total'],
        'matchs_a_venir' => (int)$upcoming['total'],
        'total_users' => (int)$users['total'],
        'total_stades' => (int)$stades['total']
    ]);
    
    $conn->close();
}

function getRecentTickets() {
    $conn = getDBConnection();
    
    $query = "SELECT t.*, u.nom as user_nom, u.prenom as user_prenom, u.email as user_email,
                     m.equipe_domicile, m.equipe_exterieure, m.date_match,
                     s.nom as stade_nom
              FROM tickets t
              JOIN users u ON t.user_id = u.id
              JOIN matchs m ON t.match_id = m.id
              JOIN stades s ON m.stade_id = s.id
              ORDER BY t.created_at DESC
              LIMIT 10";
    
    $result = $conn->query($query);
    $tickets = [];
    while ($row = $result->fetch_assoc()) {
        $tickets[] = $row;
    }
    
    jsonResponse(true, 'Tickets récents récupérés', $tickets);
    $conn->close();
}

function getTicketsPerMatch() {
    $conn = getDBConnection();
    
    $query = "SELECT m.equipe_domicile, m.equipe_exterieure, 
                     COUNT(t.id) as nb_tickets,
                     COALESCE(SUM(t.prix_total), 0) as revenue
              FROM matchs m
              LEFT JOIN tickets t ON m.id = t.match_id AND t.statut != 'annule'
              GROUP BY m.id
              ORDER BY nb_tickets DESC
              LIMIT 10";
    
    $result = $conn->query($query);
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    
    jsonResponse(true, 'Billets par match', $data);
    $conn->close();
}

function getTicketsPerDay() {
    $conn = getDBConnection();
    
    $query = "SELECT DATE(created_at) as date_jour, COUNT(*) as nb_tickets
              FROM tickets
              WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
              GROUP BY DATE(created_at)
              ORDER BY date_jour ASC";
    
    $result = $conn->query($query);
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    
    jsonResponse(true, 'Billets par jour', $data);
    $conn->close();
}

/* ============================================
   MATCHS CRUD
   ============================================ */

function adminListMatchs() {
    $conn = getDBConnection();
    
    $search = cleanInput($_GET['search'] ?? '');
    $status = cleanInput($_GET['status'] ?? '');
    $competition = intval($_GET['competition_id'] ?? 0);
    $page = max(1, intval($_GET['page'] ?? 1));
    $limit = 15;
    $offset = ($page - 1) * $limit;
    
    $where = "1=1";
    $params = [];
    $types = "";
    
    if (!empty($search)) {
        $where .= " AND (m.equipe_domicile LIKE ? OR m.equipe_exterieure LIKE ?)";
        $searchTerm = "%$search%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $types .= "ss";
    }
    
    if (!empty($status)) {
        $where .= " AND m.statut = ?";
        $params[] = $status;
        $types .= "s";
    }
    
    if ($competition > 0) {
        $where .= " AND m.competition_id = ?";
        $params[] = $competition;
        $types .= "i";
    }
    
    // Count total
    $countQuery = "SELECT COUNT(*) as total FROM matchs m WHERE $where";
    if (!empty($params)) {
        $stmt = $conn->prepare($countQuery);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $totalResult = $stmt->get_result()->fetch_assoc();
    } else {
        $totalResult = $conn->query($countQuery)->fetch_assoc();
    }
    
    // Fetch data
    $query = "SELECT m.*, s.nom as stade_nom, s.ville, c.name as competition_name,
                     (SELECT COUNT(*) FROM tickets WHERE match_id = m.id AND statut != 'annule') as nb_tickets
              FROM matchs m 
              JOIN stades s ON m.stade_id = s.id
              JOIN competitions c ON m.competition_id = c.id
              WHERE $where
              ORDER BY m.date_match DESC
              LIMIT $limit OFFSET $offset";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    $matchs = [];
    while ($row = $result->fetch_assoc()) {
        $matchs[] = $row;
    }
    
    jsonResponse(true, 'Matchs récupérés', [
        'matchs' => $matchs,
        'total' => (int)$totalResult['total'],
        'page' => $page,
        'pages' => ceil($totalResult['total'] / $limit)
    ]);
    
    $conn->close();
}

function adminGetMatch() {
    $conn = getDBConnection();
    $id = intval($_GET['id'] ?? 0);
    
    $stmt = $conn->prepare("SELECT m.*, s.nom as stade_nom, c.name as competition_name 
                           FROM matchs m 
                           JOIN stades s ON m.stade_id = s.id
                           JOIN competitions c ON m.competition_id = c.id
                           WHERE m.id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        jsonResponse(false, 'Match non trouvé');
    }
    
    jsonResponse(true, 'Match récupéré', $result->fetch_assoc());
    $stmt->close();
    $conn->close();
}

function adminCreateMatch() {
    $conn = getDBConnection();
    
    $stade_id = intval($_POST['stade_id'] ?? 0);
    $competition_id = intval($_POST['competition_id'] ?? 0);
    $journee = cleanInput($_POST['journee'] ?? '');
    $equipe_domicile = cleanInput($_POST['equipe_domicile'] ?? '');
    $equipe_exterieure = cleanInput($_POST['equipe_exterieure'] ?? '');
    $date_match = cleanInput($_POST['date_match'] ?? '');
    $prix_ticket = floatval($_POST['prix_ticket'] ?? 0);
    $places_disponibles = intval($_POST['places_disponibles'] ?? 0);
    $statut = cleanInput($_POST['statut'] ?? 'a_venir');
    
    if (empty($equipe_domicile) || empty($equipe_exterieure) || empty($date_match) || $stade_id <= 0 || $competition_id <= 0) {
        jsonResponse(false, 'Tous les champs obligatoires doivent etre remplis');
    }
    
    $stmt = $conn->prepare("INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("iissssdis", $stade_id, $competition_id, $journee, $equipe_domicile, $equipe_exterieure, $date_match, $prix_ticket, $places_disponibles, $statut);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Match cree avec succes', ['id' => $conn->insert_id]);
    } else {
        jsonResponse(false, 'Erreur lors de la creation du match');
    }
    
    $stmt->close();
    $conn->close();
}

function adminUpdateMatch() {
    $conn = getDBConnection();
    
    $id = intval($_POST['id'] ?? 0);
    $stade_id = intval($_POST['stade_id'] ?? 0);
    $competition_id = intval($_POST['competition_id'] ?? 0);
    $journee = cleanInput($_POST['journee'] ?? '');
    $equipe_domicile = cleanInput($_POST['equipe_domicile'] ?? '');
    $equipe_exterieure = cleanInput($_POST['equipe_exterieure'] ?? '');
    $date_match = cleanInput($_POST['date_match'] ?? '');
    $prix_ticket = floatval($_POST['prix_ticket'] ?? 0);
    $places_disponibles = intval($_POST['places_disponibles'] ?? 0);
    $statut = cleanInput($_POST['statut'] ?? 'a_venir');
    
    if ($id <= 0) {
        jsonResponse(false, 'ID match invalide');
    }
    
    $stmt = $conn->prepare("UPDATE matchs SET stade_id=?, competition_id=?, journee=?, equipe_domicile=?, equipe_exterieure=?, date_match=?, prix_ticket=?, places_disponibles=?, statut=? WHERE id=?");
    $stmt->bind_param("iissssdisi", $stade_id, $competition_id, $journee, $equipe_domicile, $equipe_exterieure, $date_match, $prix_ticket, $places_disponibles, $statut, $id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Match mis a jour avec succes');
    } else {
        jsonResponse(false, 'Erreur lors de la mise a jour');
    }
    
    $stmt->close();
    $conn->close();
}

function adminDeleteMatch() {
    $conn = getDBConnection();
    $id = intval($_POST['id'] ?? 0);
    
    if ($id <= 0) {
        jsonResponse(false, 'ID match invalide');
    }
    
    // Verifier s'il y a des tickets payes
    $stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM tickets WHERE match_id = ? AND statut = 'paye'");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    
    if ($result['cnt'] > 0) {
        jsonResponse(false, 'Impossible de supprimer : des tickets payes existent pour ce match');
    }
    
    $stmt = $conn->prepare("DELETE FROM matchs WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Match supprime avec succes');
    } else {
        jsonResponse(false, 'Erreur lors de la suppression');
    }
    
    $stmt->close();
    $conn->close();
}

/* ============================================
   STADES CRUD
   ============================================ */

function adminListStades() {
    $conn = getDBConnection();
    
    $query = "SELECT s.*, 
                     (SELECT COUNT(*) FROM matchs WHERE stade_id = s.id) as nb_matchs
              FROM stades s ORDER BY s.nom ASC";
    $result = $conn->query($query);
    
    $stades = [];
    while ($row = $result->fetch_assoc()) {
        $stades[] = $row;
    }
    
    jsonResponse(true, 'Stades recuperes', $stades);
    $conn->close();
}

function adminCreateStade() {
    $conn = getDBConnection();
    
    $nom = cleanInput($_POST['nom'] ?? '');
    $ville = cleanInput($_POST['ville'] ?? '');
    $capacite = intval($_POST['capacite'] ?? 0);
    $adresse = cleanInput($_POST['adresse'] ?? '');
    $annee_ouverture = intval($_POST['annee_ouverture'] ?? 0);
    $description = cleanInput($_POST['description'] ?? '');
    
    if (empty($nom) || empty($ville) || $capacite <= 0) {
        jsonResponse(false, 'Nom, ville et capacite sont obligatoires');
    }
    
    $stmt = $conn->prepare("INSERT INTO stades (nom, ville, capacite, adresse, annee_ouverture, description) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssisss", $nom, $ville, $capacite, $adresse, $annee_ouverture, $description);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Stade cree avec succes', ['id' => $conn->insert_id]);
    } else {
        jsonResponse(false, 'Erreur lors de la creation');
    }
    
    $stmt->close();
    $conn->close();
}

function adminUpdateStade() {
    $conn = getDBConnection();
    
    $id = intval($_POST['id'] ?? 0);
    $nom = cleanInput($_POST['nom'] ?? '');
    $ville = cleanInput($_POST['ville'] ?? '');
    $capacite = intval($_POST['capacite'] ?? 0);
    $adresse = cleanInput($_POST['adresse'] ?? '');
    $annee_ouverture = intval($_POST['annee_ouverture'] ?? 0);
    $description = cleanInput($_POST['description'] ?? '');
    
    if ($id <= 0) jsonResponse(false, 'ID stade invalide');
    
    $stmt = $conn->prepare("UPDATE stades SET nom=?, ville=?, capacite=?, adresse=?, annee_ouverture=?, description=? WHERE id=?");
    $stmt->bind_param("ssisssi", $nom, $ville, $capacite, $adresse, $annee_ouverture, $description, $id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Stade mis a jour');
    } else {
        jsonResponse(false, 'Erreur lors de la mise a jour');
    }
    
    $stmt->close();
    $conn->close();
}

function adminDeleteStade() {
    $conn = getDBConnection();
    $id = intval($_POST['id'] ?? 0);
    
    if ($id <= 0) jsonResponse(false, 'ID stade invalide');
    
    // Verifier les matchs lies
    $stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM matchs WHERE stade_id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result()->fetch_assoc();
    
    if ($result['cnt'] > 0) {
        jsonResponse(false, 'Impossible de supprimer : des matchs sont lies a ce stade');
    }
    
    $stmt = $conn->prepare("DELETE FROM stades WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Stade supprime');
    } else {
        jsonResponse(false, 'Erreur lors de la suppression');
    }
    
    $stmt->close();
    $conn->close();
}

/* ============================================
   TICKETS ADMIN
   ============================================ */

function adminListTickets() {
    $conn = getDBConnection();
    
    $search = cleanInput($_GET['search'] ?? '');
    $status = cleanInput($_GET['status'] ?? '');
    $page = max(1, intval($_GET['page'] ?? 1));
    $limit = 20;
    $offset = ($page - 1) * $limit;
    
    $where = "1=1";
    $params = [];
    $types = "";
    
    if (!empty($search)) {
        $where .= " AND (t.reference LIKE ? OR u.nom LIKE ? OR u.email LIKE ?)";
        $searchTerm = "%$search%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $types .= "sss";
    }
    
    if (!empty($status)) {
        $where .= " AND t.statut = ?";
        $params[] = $status;
        $types .= "s";
    }
    
    $countQuery = "SELECT COUNT(*) as total FROM tickets t JOIN users u ON t.user_id = u.id WHERE $where";
    if (!empty($params)) {
        $stmt = $conn->prepare($countQuery);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $totalResult = $stmt->get_result()->fetch_assoc();
    } else {
        $totalResult = $conn->query($countQuery)->fetch_assoc();
    }
    
    $query = "SELECT t.*, u.nom as user_nom, u.prenom as user_prenom, u.email as user_email,
                     m.equipe_domicile, m.equipe_exterieure, m.date_match,
                     s.nom as stade_nom
              FROM tickets t
              JOIN users u ON t.user_id = u.id
              JOIN matchs m ON t.match_id = m.id
              JOIN stades s ON m.stade_id = s.id
              WHERE $where
              ORDER BY t.created_at DESC
              LIMIT $limit OFFSET $offset";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    $tickets = [];
    while ($row = $result->fetch_assoc()) {
        $tickets[] = $row;
    }
    
    jsonResponse(true, 'Tickets recuperes', [
        'tickets' => $tickets,
        'total' => (int)$totalResult['total'],
        'page' => $page,
        'pages' => ceil($totalResult['total'] / $limit)
    ]);
    
    $conn->close();
}

function adminUpdateTicketStatus() {
    $conn = getDBConnection();
    
    $ticket_id = intval($_POST['ticket_id'] ?? 0);
    $new_status = cleanInput($_POST['statut'] ?? '');
    
    if ($ticket_id <= 0) jsonResponse(false, 'ID ticket invalide');
    
    $allowed = ['reserve', 'paye', 'annule'];
    if (!in_array($new_status, $allowed)) {
        jsonResponse(false, 'Statut invalide');
    }
    
    $conn->begin_transaction();
    
    try {
        // Get current ticket
        $stmt = $conn->prepare("SELECT t.*, m.places_disponibles, m.id as mid FROM tickets t JOIN matchs m ON t.match_id = m.id WHERE t.id = ?");
        $stmt->bind_param("i", $ticket_id);
        $stmt->execute();
        $ticket = $stmt->get_result()->fetch_assoc();
        
        if (!$ticket) {
            jsonResponse(false, 'Ticket non trouve');
        }
        
        $old_status = $ticket['statut'];
        
        // Update ticket status
        $stmt = $conn->prepare("UPDATE tickets SET statut = ? WHERE id = ?");
        $stmt->bind_param("si", $new_status, $ticket_id);
        $stmt->execute();
        
        // If cancelling, restore places
        if ($new_status === 'annule' && $old_status !== 'annule') {
            $new_places = $ticket['places_disponibles'] + $ticket['quantite'];
            $stmt = $conn->prepare("UPDATE matchs SET places_disponibles = ? WHERE id = ?");
            $stmt->bind_param("ii", $new_places, $ticket['mid']);
            $stmt->execute();
        }
        
        // If marking as paid, create payment record if none exists
        if ($new_status === 'paye' && $old_status === 'reserve') {
            $ref = generateReference('PAY');
            $stmt = $conn->prepare("INSERT INTO paiements (ticket_id, reference, montant, methode_paiement, statut, date_paiement) VALUES (?, ?, ?, 'especes', 'valide', NOW())");
            $stmt->bind_param("isd", $ticket_id, $ref, $ticket['prix_total']);
            $stmt->execute();
        }
        
        $conn->commit();
        jsonResponse(true, 'Statut du ticket mis a jour');
    } catch (Exception $e) {
        $conn->rollback();
        jsonResponse(false, 'Erreur lors de la mise a jour');
    }
    
    $conn->close();
}

/* ============================================
   USERS ADMIN
   ============================================ */

function adminListUsers() {
    $conn = getDBConnection();
    
    $search = cleanInput($_GET['search'] ?? '');
    
    $where = "1=1";
    $params = [];
    $types = "";
    
    if (!empty($search)) {
        $where .= " AND (u.nom LIKE ? OR u.email LIKE ? OR u.prenom LIKE ?)";
        $searchTerm = "%$search%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $types .= "sss";
    }
    
    $query = "SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.role, u.status, u.created_at,
                     (SELECT COUNT(*) FROM tickets WHERE user_id = u.id) as nb_tickets
              FROM users u
              WHERE $where
              ORDER BY u.created_at DESC";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($query);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($query);
    }
    
    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }
    
    jsonResponse(true, 'Utilisateurs recuperes', $users);
    $conn->close();
}

function adminUpdateUserRole() {
    $conn = getDBConnection();
    
    $user_id = intval($_POST['user_id'] ?? 0);
    $role = cleanInput($_POST['role'] ?? '');
    
    if ($user_id <= 0) jsonResponse(false, 'ID utilisateur invalide');
    if (!in_array($role, ['user', 'admin'])) jsonResponse(false, 'Role invalide');
    
    // Protection: ne pas modifier l'admin principal (ID=1)
    if ($user_id === 1 && $role !== 'admin') {
        jsonResponse(false, 'Impossible de retirer le role admin du compte principal');
    }
    
    $stmt = $conn->prepare("UPDATE users SET role = ? WHERE id = ?");
    $stmt->bind_param("si", $role, $user_id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Role mis a jour');
    } else {
        jsonResponse(false, 'Erreur');
    }
    
    $stmt->close();
    $conn->close();
}

function adminToggleUserStatus() {
    $conn = getDBConnection();
    
    $user_id = intval($_POST['user_id'] ?? 0);
    
    if ($user_id <= 0) jsonResponse(false, 'ID invalide');
    if ($user_id === 1) jsonResponse(false, 'Impossible de bloquer le compte principal');
    
    // Toggle status
    $stmt = $conn->prepare("UPDATE users SET status = IF(status = 'active', 'blocked', 'active') WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    
    if ($stmt->execute()) {
        jsonResponse(true, 'Statut utilisateur mis a jour');
    } else {
        jsonResponse(false, 'Erreur');
    }
    
    $stmt->close();
    $conn->close();
}

/* ============================================
   COMPETITIONS
   ============================================ */

function adminListCompetitions() {
    $conn = getDBConnection();
    
    $query = "SELECT c.*, (SELECT COUNT(*) FROM matchs WHERE competition_id = c.id) as nb_matchs FROM competitions c ORDER BY c.name ASC";
    $result = $conn->query($query);
    
    $competitions = [];
    while ($row = $result->fetch_assoc()) {
        $competitions[] = $row;
    }
    
    jsonResponse(true, 'Competitions recuperees', $competitions);
    $conn->close();
}
?>
