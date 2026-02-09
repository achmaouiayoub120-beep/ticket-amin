<?php
/**
 * Fichier de test pour vérifier la connexion à la base de données
 * Accédez à : http://localhost/stade_ticket/backend/test_connection.php
 */

require_once 'config.php';

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Test de connexion - Stade Ticket</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .success {
            background: #d4edda;
            color: #155724;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <h1>🔍 Test de connexion - Stade Ticket</h1>
    
    <?php
    // Test 1: Connexion à la base de données
    echo "<h2>Test 1 : Connexion à la base de données</h2>";
    try {
        $conn = getDBConnection();
        echo "<div class='success'>✅ Connexion à la base de données réussie !</div>";
        
        // Test 2: Vérifier les tables
        echo "<h2>Test 2 : Vérification des tables</h2>";
        $tables = ['users', 'stades', 'matchs', 'tickets', 'paiements'];
        $allTablesExist = true;
        
        foreach ($tables as $table) {
            $result = $conn->query("SHOW TABLES LIKE '$table'");
            if ($result->num_rows > 0) {
                echo "<div class='success'>✅ Table '$table' existe</div>";
            } else {
                echo "<div class='error'>❌ Table '$table' n'existe pas</div>";
                $allTablesExist = false;
            }
        }
        
        // Test 3: Compter les données de test
        if ($allTablesExist) {
            echo "<h2>Test 3 : Données de test</h2>";
            
            $result = $conn->query("SELECT COUNT(*) as count FROM stades");
            $row = $result->fetch_assoc();
            echo "<div class='info'>📊 Nombre de stades : " . $row['count'] . "</div>";
            
            $result = $conn->query("SELECT COUNT(*) as count FROM matchs");
            $row = $result->fetch_assoc();
            echo "<div class='info'>📊 Nombre de matchs : " . $row['count'] . "</div>";
            
            $result = $conn->query("SELECT COUNT(*) as count FROM users");
            $row = $result->fetch_assoc();
            echo "<div class='info'>📊 Nombre d'utilisateurs : " . $row['count'] . "</div>";
        }
        
        $conn->close();
        
    } catch (Exception $e) {
        echo "<div class='error'>❌ Erreur de connexion : " . $e->getMessage() . "</div>";
        echo "<div class='info'>💡 Vérifiez :</div>";
        echo "<ul>";
        echo "<li>Que MySQL est démarré dans XAMPP</li>";
        echo "<li>Que la base de données 'stade_ticket' existe</li>";
        echo "<li>Les identifiants dans backend/config.php</li>";
        echo "</ul>";
    }
    
    // Test 4: Configuration PHP
    echo "<h2>Test 4 : Configuration PHP</h2>";
    echo "<div class='info'>PHP Version : " . phpversion() . "</div>";
    echo "<div class='info'>Sessions activées : " . (function_exists('session_start') ? '✅ Oui' : '❌ Non') . "</div>";
    echo "<div class='info'>Extension MySQLi : " . (extension_loaded('mysqli') ? '✅ Oui' : '❌ Non') . "</div>";
    ?>
    
    <hr style="margin: 30px 0;">
    <p><a href="../frontend/index.html">← Retour à l'application</a></p>
</body>
</html>


