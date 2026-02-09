-- Base de données pour l'application de billets de football
-- Créer d'abord la base de données : CREATE DATABASE stade_ticket;

USE stade_ticket;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des compétitions
CREATE TABLE IF NOT EXISTS competitions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    logo VARCHAR(255) DEFAULT NULL,
    country VARCHAR(100) DEFAULT 'Maroc',
    description TEXT,
    nb_journees INT DEFAULT 1,
    type_competition ENUM('championnat', 'coupe', 'international') DEFAULT 'championnat',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des stades (MODIFIÉE)
CREATE TABLE IF NOT EXISTS stades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    ville VARCHAR(100) NOT NULL,
    capacite INT NOT NULL,
    adresse TEXT,
    annee_ouverture INT,
    description TEXT,
    image VARCHAR(255) DEFAULT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des matchs
CREATE TABLE IF NOT EXISTS matchs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stade_id INT NOT NULL,
    competition_id INT NOT NULL,
    journee VARCHAR(50),
    equipe_domicile VARCHAR(100) NOT NULL,
    equipe_exterieure VARCHAR(100) NOT NULL,
    date_match DATETIME NOT NULL,
    prix_ticket DECIMAL(10, 2) NOT NULL,
    places_disponibles INT NOT NULL,
    statut ENUM('a_venir', 'en_cours', 'termine', 'annule') DEFAULT 'a_venir',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stade_id) REFERENCES stades(id) ON DELETE CASCADE,
    FOREIGN KEY (competition_id) REFERENCES competitions(id) ON DELETE CASCADE,
    INDEX idx_competition (competition_id),
    INDEX idx_stade (stade_id),
    INDEX idx_date (date_match)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des tickets
CREATE TABLE IF NOT EXISTS tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    match_id INT NOT NULL,
    reference VARCHAR(50) UNIQUE NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    prix_total DECIMAL(10, 2) NOT NULL,
    statut ENUM('reserve', 'paye', 'annule') DEFAULT 'reserve',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (match_id) REFERENCES matchs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table des paiements
CREATE TABLE IF NOT EXISTS paiements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL,
    reference VARCHAR(50) UNIQUE NOT NULL,
    montant DECIMAL(10, 2) NOT NULL,
    methode_paiement ENUM('carte', 'especes', 'virement') NOT NULL,
    statut ENUM('en_attente', 'valide', 'refuse', 'annule') DEFAULT 'en_attente',
    date_paiement TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- INSERTION DES COMPÉTITIONS (MODIFIÉE)
-- ============================================
INSERT INTO competitions (name, logo, country, description, nb_journees, type_competition) VALUES
('Botola Pro', 'botola.png', 'Maroc', 'Championnat professionnel du Maroc - Division 1', 30, 'championnat'),
('CAN - Coupe d\'Afrique', 'can.png', 'Afrique', 'Coupe d\'Afrique des Nations', 6, 'international'),
('Coupe Arabe', 'coupe_arabe.png', 'Monde Arabe', 'Coupe des Nations Arabes', 4, 'international'),
('Coupe du Trône', 'coupe_trone.png', 'Maroc', 'Coupe du Trône du Maroc', 5, 'coupe'),
('Super Coupe', 'super_coupe.png', 'Maroc', 'Super Coupe du Maroc', 1, 'coupe'),
('CAF Champions League', 'caf_champions.png', 'Afrique', 'Ligue des Champions de la CAF', 6, 'international'),
('CAF Confederation Cup', 'caf_confederation.png', 'Afrique', 'Coupe de la Confédération CAF', 6, 'international');

-- ============================================
-- INSERTION DES STADES (DONNÉES COMPLÈTES)
-- ============================================
INSERT INTO stades (nom, ville, capacite, adresse, annee_ouverture, description, image, latitude, longitude) VALUES
(
    'Stade Mohammed V',
    'Casablanca',
    67000,
    'Boulevard Zerktouni, Casablanca',
    1955,
    'Le plus grand stade du Maroc, situé au cœur de Casablanca. Construit en 1955, il a été rénové en 2016 pour accueillir la CAN 2015. Temple du Raja et du Wydad.',
    'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800',
    33.5731,
    -7.6298
),
(
    'Stade Moulay Abdellah',
    'Rabat',
    53000,
    'Avenue Moulay Abdellah, Rabat',
    1983,
    'Stade emblématique de la capitale marocaine, connu pour accueillir les grands matchs de l\'équipe nationale et du FUS Rabat. Rénové en 2008.',
    'https://images.unsplash.com/photo-1624880357913-a8539238245b?w=800',
    33.9716,
    -6.8498
),
(
    'Stade Ibn Battouta',
    'Tanger',
    45000,
    'Boulevard Mohammed VI, Tanger',
    2011,
    'Stade moderne inauguré en 2011, situé dans le nord du Maroc. Il porte le nom du célèbre explorateur marocain Ibn Battouta.',
    'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800',
    35.7595,
    -5.8337
),
(
    'Stade Adrar',
    'Agadir',
    45380,
    'Boulevard Hassan II, Agadir',
    2013,
    'Joyau architectural du sud marocain, ce stade ultramoderne a été inauguré en 2013. Il accueille l\'Hassania d\'Agadir et de nombreux matchs internationaux.',
    'https://images.unsplash.com/photo-1522778526097-ce0a22ceb253?w=800',
    30.4278,
    -9.5981
),
(
    'Grand Stade de Marrakech',
    'Marrakech',
    45240,
    'Route de Safi, Marrakech',
    2011,
    'Complexe sportif moderne inauguré en 2011, offrant une vue spectaculaire sur l\'Atlas. Domicile du Kawkab de Marrakech.',
    'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800',
    31.6295,
    -7.9811
),
(
    'Stade d\'Honneur d\'Oujda',
    'Oujda',
    35000,
    'Boulevard Mohammed V, Oujda',
    1976,
    'Situé à l\'est du Maroc, ce stade historique construit en 1976 a accueilli de nombreux matchs mémorables. Fief du MCO.',
    'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800',
    34.6814,
    -1.9086
),
(
    'Complexe Sportif de Fès',
    'Fès',
    45000,
    'Route de Sefrou, Fès',
    2003,
    'Grand complexe sportif de la ville impériale, rénové en 2011 pour accueillir la Coupe du Monde des Clubs. Stade du MAS de Fès.',
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800',
    34.0181,
    -5.0078
),
(
    'Stade Saniat Rmel',
    'Tétouan',
    15000,
    'Avenue Hassan II, Tétouan',
    1996,
    'Petit stade chaleureux du nord, rénové en 2006. Il abrite le Moghreb Athlétique de Tétouan, club légendaire de la région.',
    'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=800',
    35.5889,
    -5.3626
);

-- ============================================
-- INSERTION DES MATCHS (PLANNING COMPLET)
-- ============================================

-- Variables pour les dates
SET @base_date = DATE_ADD(NOW(), INTERVAL 1 DAY);

-- ============================================
-- BOTOLA PRO - 30 JOURNÉES
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
-- Journée 1
(1, 1, 'J1', 'Raja Casablanca', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 0 DAY), 100.00, 5000, 'a_venir'),
(2, 1, 'J1', 'FUS Rabat', 'MAS Fès', DATE_ADD(@base_date, INTERVAL 0 DAY), 50.00, 3000, 'a_venir'),
(3, 1, 'J1', 'Ittihad Tanger', 'ASFAR', DATE_ADD(@base_date, INTERVAL 1 DAY), 45.00, 3500, 'a_venir'),
(4, 1, 'J1', 'Hassania Agadir', 'Kawkab Marrakech', DATE_ADD(@base_date, INTERVAL 1 DAY), 40.00, 4000, 'a_venir'),

-- Journée 2
(1, 1, 'J2', 'Wydad Casablanca', 'FUS Rabat', DATE_ADD(@base_date, INTERVAL 7 DAY), 90.00, 4500, 'a_venir'),
(2, 1, 'J2', 'MAS Fès', 'Raja Casablanca', DATE_ADD(@base_date, INTERVAL 7 DAY), 55.00, 3500, 'a_venir'),
(5, 1, 'J2', 'Kawkab Marrakech', 'Ittihad Tanger', DATE_ADD(@base_date, INTERVAL 8 DAY), 42.00, 3000, 'a_venir'),
(4, 1, 'J2', 'Hassania Agadir', 'ASFAR', DATE_ADD(@base_date, INTERVAL 8 DAY), 40.00, 3800, 'a_venir'),

-- Journée 3
(1, 1, 'J3', 'Raja Casablanca', 'Hassania Agadir', DATE_ADD(@base_date, INTERVAL 14 DAY), 85.00, 5000, 'a_venir'),
(2, 1, 'J3', 'FUS Rabat', 'ASFAR', DATE_ADD(@base_date, INTERVAL 14 DAY), 48.00, 3200, 'a_venir'),
(3, 1, 'J3', 'Ittihad Tanger', 'MAS Fès', DATE_ADD(@base_date, INTERVAL 15 DAY), 45.00, 3500, 'a_venir'),
(1, 1, 'J3', 'Wydad Casablanca', 'Kawkab Marrakech', DATE_ADD(@base_date, INTERVAL 15 DAY), 88.00, 4800, 'a_venir'),

-- Journée 4
(2, 1, 'J4', 'FUS Rabat', 'Raja Casablanca', DATE_ADD(@base_date, INTERVAL 21 DAY), 92.00, 4000, 'a_venir'),
(4, 1, 'J4', 'Hassania Agadir', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 21 DAY), 95.00, 4200, 'a_venir'),
(7, 1, 'J4', 'MAS Fès', 'Kawkab Marrakech', DATE_ADD(@base_date, INTERVAL 22 DAY), 40.00, 3000, 'a_venir'),
(3, 1, 'J4', 'Ittihad Tanger', 'ASFAR', DATE_ADD(@base_date, INTERVAL 22 DAY), 43.00, 3400, 'a_venir'),

-- Journée 5
(1, 1, 'J5', 'Raja Casablanca', 'Ittihad Tanger', DATE_ADD(@base_date, INTERVAL 28 DAY), 82.00, 5200, 'a_venir'),
(1, 1, 'J5', 'Wydad Casablanca', 'MAS Fès', DATE_ADD(@base_date, INTERVAL 28 DAY), 86.00, 4700, 'a_venir'),
(4, 1, 'J5', 'ASFAR', 'Hassania Agadir', DATE_ADD(@base_date, INTERVAL 29 DAY), 38.00, 3600, 'a_venir'),
(5, 1, 'J5', 'Kawkab Marrakech', 'FUS Rabat', DATE_ADD(@base_date, INTERVAL 29 DAY), 40.00, 3000, 'a_venir'),

-- Journées 6-10 (échantillon)
(1, 1, 'J6', 'Raja Casablanca', 'ASFAR', DATE_ADD(@base_date, INTERVAL 35 DAY), 75.00, 5000, 'a_venir'),
(2, 1, 'J7', 'FUS Rabat', 'Ittihad Tanger', DATE_ADD(@base_date, INTERVAL 42 DAY), 45.00, 3200, 'a_venir'),
(1, 1, 'J8', 'Wydad Casablanca', 'Raja Casablanca', DATE_ADD(@base_date, INTERVAL 49 DAY), 105.00, 4500, 'a_venir'),
(4, 1, 'J9', 'Hassania Agadir', 'MAS Fès', DATE_ADD(@base_date, INTERVAL 56 DAY), 42.00, 3800, 'a_venir'),
(5, 1, 'J10', 'Kawkab Marrakech', 'Raja Casablanca', DATE_ADD(@base_date, INTERVAL 63 DAY), 80.00, 3500, 'a_venir');

-- ============================================
-- CAN - 6 JOURNÉES
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
-- Phase de groupes
(1, 2, 'Groupe A - J1', 'Maroc', 'Sénégal', DATE_ADD(@base_date, INTERVAL 10 DAY), 150.00, 3000, 'a_venir'),
(2, 2, 'Groupe A - J2', 'Maroc', 'Égypte', DATE_ADD(@base_date, INTERVAL 14 DAY), 160.00, 2500, 'a_venir'),
(1, 2, 'Groupe A - J3', 'Maroc', 'Côte d\'Ivoire', DATE_ADD(@base_date, INTERVAL 18 DAY), 155.00, 2800, 'a_venir'),
-- Phases finales
(1, 2, 'Quart de finale', 'Maroc', 'Algérie', DATE_ADD(@base_date, INTERVAL 25 DAY), 180.00, 2000, 'a_venir'),
(2, 2, 'Demi-finale', 'Maroc', 'Tunisie', DATE_ADD(@base_date, INTERVAL 29 DAY), 200.00, 1800, 'a_venir'),
(1, 2, 'Finale', 'Maroc', 'Nigeria', DATE_ADD(@base_date, INTERVAL 33 DAY), 250.00, 1500, 'a_venir');

-- ============================================
-- COUPE ARABE - 4 JOURNÉES
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
(1, 3, 'Quarts', 'Maroc', 'Algérie', DATE_ADD(@base_date, INTERVAL 40 DAY), 120.00, 3500, 'a_venir'),
(2, 3, 'Demi-finale', 'Maroc', 'Tunisie', DATE_ADD(@base_date, INTERVAL 47 DAY), 140.00, 3000, 'a_venir'),
(1, 3, 'Finale', 'Maroc', 'Arabie Saoudite', DATE_ADD(@base_date, INTERVAL 54 DAY), 180.00, 2500, 'a_venir'),
(3, 3, 'Match pour la 3e place', 'Maroc B', 'Émirats', DATE_ADD(@base_date, INTERVAL 54 DAY), 80.00, 3000, 'a_venir');

-- ============================================
-- COUPE DU TRÔNE - 5 TOURS
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
(1, 4, '8èmes de finale', 'Raja Casablanca', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 60 DAY), 110.00, 4000, 'a_venir'),
(2, 4, 'Quarts de finale', 'FUS Rabat', 'ASFAR', DATE_ADD(@base_date, INTERVAL 67 DAY), 75.00, 3500, 'a_venir'),
(3, 4, 'Demi-finale', 'Raja Casablanca', 'FUS Rabat', DATE_ADD(@base_date, INTERVAL 74 DAY), 95.00, 3800, 'a_venir'),
(1, 4, 'Finale', 'Raja Casablanca', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 81 DAY), 150.00, 3000, 'a_venir'),
(4, 4, 'Match pour la 3e place', 'ASFAR', 'Ittihad Tanger', DATE_ADD(@base_date, INTERVAL 81 DAY), 50.00, 3000, 'a_venir');

-- ============================================
-- SUPER COUPE - 1 MATCH
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
(1, 5, 'Finale', 'Raja Casablanca', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 88 DAY), 130.00, 5000, 'a_venir');

-- ============================================
-- CAF CHAMPIONS LEAGUE - 6 JOURNÉES
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
(1, 6, 'Phase de groupes J1', 'Wydad Casablanca', 'Al Ahly', DATE_ADD(@base_date, INTERVAL 5 DAY), 120.00, 4000, 'a_venir'),
(1, 6, 'Phase de groupes J2', 'Wydad Casablanca', 'Mamelodi Sundowns', DATE_ADD(@base_date, INTERVAL 19 DAY), 110.00, 4200, 'a_venir'),
(1, 6, 'Quarts de finale', 'Wydad Casablanca', 'Espérance Tunis', DATE_ADD(@base_date, INTERVAL 95 DAY), 130.00, 3800, 'a_venir'),
(1, 6, 'Demi-finale', 'Wydad Casablanca', 'TP Mazembe', DATE_ADD(@base_date, INTERVAL 102 DAY), 150.00, 3500, 'a_venir'),
(1, 6, 'Finale Aller', 'Wydad Casablanca', 'Al Ahly', DATE_ADD(@base_date, INTERVAL 109 DAY), 200.00, 3000, 'a_venir'),
(1, 6, 'Finale Retour', 'Al Ahly', 'Wydad Casablanca', DATE_ADD(@base_date, INTERVAL 116 DAY), 180.00, 2500, 'a_venir');

-- ============================================
-- CAF CONFEDERATION CUP - 6 JOURNÉES
-- ============================================
INSERT INTO matchs (stade_id, competition_id, journee, equipe_domicile, equipe_exterieure, date_match, prix_ticket, places_disponibles, statut) VALUES
(1, 7, 'Phase de groupes J1', 'Raja Casablanca', 'RS Berkane', DATE_ADD(@base_date, INTERVAL 12 DAY), 90.00, 4500, 'a_venir'),
(2, 7, 'Phase de groupes J2', 'FUS Rabat', 'Simba SC', DATE_ADD(@base_date, INTERVAL 26 DAY), 70.00, 3500, 'a_venir'),
(1, 7, 'Quarts de finale', 'Raja Casablanca', 'ASEC Mimosas', DATE_ADD(@base_date, INTERVAL 98 DAY), 100.00, 4000, 'a_venir'),
(1, 7, 'Demi-finale', 'Raja Casablanca', 'CS Sfaxien', DATE_ADD(@base_date, INTERVAL 105 DAY), 115.00, 3700, 'a_venir'),
(1, 7, 'Finale Aller', 'Raja Casablanca', 'Orlando Pirates', DATE_ADD(@base_date, INTERVAL 112 DAY), 140.00, 3200, 'a_venir'),
(1, 7, 'Finale Retour', 'Orlando Pirates', 'Raja Casablanca', DATE_ADD(@base_date, INTERVAL 119 DAY), 130.00, 2800, 'a_venir');

-- ============================================
-- COMPTE DE TEST
-- ============================================
INSERT INTO users (nom, prenom, email, password, telephone) VALUES
('Test', 'User', 'test@example.com', '$2y$10$B0cw68AH6HV5lQZCLd/GF.TCp5lSQ351f3huZM00x6sPQkXgEPEti', '0612345678');