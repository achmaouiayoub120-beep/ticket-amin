# 📘 Guide d'Installation - Stade Ticket

## 🎯 Prérequis

- **XAMPP** (ou WAMP/MAMP) installé
- **PHP 7.4+**
- **MySQL 5.7+**
- Navigateur web moderne (Chrome, Firefox, Edge)

---

## 📦 Installation Étape par Étape

### Étape 1 : Installation de XAMPP

1. Téléchargez XAMPP depuis : https://www.apachefriends.org/
2. Installez XAMPP (choisissez Apache, MySQL, PHP)
3. Lancez le **XAMPP Control Panel**
4. Démarrez **Apache** et **MySQL**

---

### Étape 2 : Copier les fichiers du projet

1. Copiez le dossier `stade_ticket/` dans :
   ```
   C:\xampp\htdocs\stade_ticket\
   ```

2. Vérifiez que la structure est correcte :
   ```
   C:\xampp\htdocs\stade_ticket\
   ├── backend/
   ├── frontend/
   ├── assets/
   ├── db.sql
   └── INSTALLATION.md
   ```

---

### Étape 3 : Créer la base de données

#### Méthode 1 : Via phpMyAdmin (Recommandé)

1. Ouvrez phpMyAdmin : http://localhost/phpmyadmin
2. Cliquez sur **"Nouvelle base de données"**
3. Nom : `stade_ticket`
4. Interclassement : `utf8mb4_general_ci`
5. Cliquez sur **"Créer"**
6. Sélectionnez la base `stade_ticket`
7. Cliquez sur l'onglet **"Importer"**
8. Choisissez le fichier `db.sql`
9. Cliquez sur **"Exécuter"**

#### Méthode 2 : Via ligne de commande

```bash
# Ouvrir le terminal XAMPP
cd C:\xampp\mysql\bin

# Se connecter à MySQL
mysql -u root -p

# Créer la base
CREATE DATABASE stade_ticket CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

# Importer le fichier SQL
USE stade_ticket;
SOURCE C:/xampp/htdocs/stade_ticket/db.sql;

# Quitter
EXIT;
```

---

### Étape 4 : Configuration de la connexion

Ouvrez `backend/config.php` et vérifiez :

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');          // Vide par défaut
define('DB_NAME', 'stade_ticket');
```

**Si vous avez un mot de passe MySQL :**
```php
define('DB_PASS', 'votre_mot_de_passe');
```

---

### Étape 5 : Test de connexion

1. Ouvrez : http://localhost/stade_ticket/backend/test_connection.php
2. Vous devez voir :
   - ✅ Connexion à la base de données réussie
   - ✅ Toutes les tables existent
   - 📊 Nombre de stades : 8
   - 📊 Nombre de matchs : 40+
   - 📊 Nombre d'utilisateurs : 1

**Si erreur :**
- Vérifiez que MySQL est démarré dans XAMPP
- Vérifiez les identifiants dans `config.php`
- Vérifiez que la base `stade_ticket` existe

---

### Étape 6 : Créer les dossiers pour les logos

```
stade_ticket/assets/logos/
├── competitions/
│   ├── botola.png
│   ├── can.png
│   ├── coupe_arabe.png
│   ├── coupe_trone.png
│   ├── super_coupe.png
│   ├── caf_champions.png
│   ├── caf_confederation.png
│   └── default.png
└── clubs/
    ├── raja.png
    ├── wydad.png
    ├── asfar.png
    ├── fus.png
    ├── mas.png
    ├── hassania.png
    ├── ittihad.png
    ├── kawkab.png
    ├── maroc.png
    ├── senegal.png
    ├── egypte.png
    ├── algerie.png
    ├── tunisie.png
    └── default.png
```

**Note :** Les images peuvent être téléchargées ou utilisées via des placeholders.

---

### Étape 7 : Lancer l'application

1. Ouvrez : http://localhost/stade_ticket/frontend/index.html
2. Cliquez sur **"Se connecter"**
3. Utilisez le compte de test :
   - **Email :** test@example.com
   - **Mot de passe :** test123

---

## 🎮 Utilisation de l'Application

### Page d'Accueil
- Design moderne avec effet terrain de football
- Boutons "Se connecter" et "S'inscrire"

### Page Compétitions
- Affichage de toutes les compétitions
- Bouton **"Voir les matchs"** → filtre par compétition
- Bouton **"📋 Planning complet"** → modal avec planning par journées

### Page Matchs
- Affiche tous les matchs disponibles
- **Filtrage automatique** si vous venez depuis :
  - Une compétition → matchs de cette compétition uniquement
  - Un stade → matchs de ce stade uniquement
- Carte de match avec :
  - Logo de la compétition
  - Journée (J1, J2, etc.)
  - Logos des équipes
  - Stade et ville
  - Date et heure
  - Prix et places disponibles

### Page Stades
- Liste de tous les stades marocains avec :
  - Photo HD
  - Nom, ville, capacité, année
  - Description
  - Carte Google Maps intégrée
  - Adresse
  - Bouton "Voir les matchs" → filtre par stade

### Réservation
1. Cliquez sur un match
2. Choisissez la quantité de billets (1-10)
3. Cliquez sur "Réserver"
4. Choisissez le mode de paiement
5. Validez le paiement

### Mes Tickets
- Liste de tous vos tickets
- Statuts : Réservé, Payé, Annulé
- Actions : Payer, Annuler

---

## 🛠️ Fonctionnalités Principales

### ✅ Fonctionnalités Implémentées

1. **Authentification**
   - Inscription
   - Connexion
   - Déconnexion
   - Session sécurisée

2. **Compétitions**
   - Liste des compétitions
   - Planning par journées
   - Modal interactif
   - Filtrage des matchs

3. **Matchs**
   - Liste complète
   - Filtrage par compétition
   - Filtrage par stade
   - Affichage par journée
   - Logos des équipes et compétitions

4. **Stades**
   - Liste des 8 stades marocains
   - Photos HD
   - Informations complètes
   - Google Maps intégré
   - Filtrage des matchs

5. **Réservation**
   - Sélection de la quantité
   - Calcul automatique du prix
   - Validation des places disponibles

6. **Paiement**
   - Plusieurs modes de paiement
   - Confirmation de paiement
   - Historique

7. **Tickets**
   - Liste des tickets
   - Gestion des statuts
   - Annulation possible

---

## 🎨 Personnalisation

### Modifier les couleurs

Dans `assets/style.css`, modifiez les variables :

```css
:root {
    --primary-color: #0A1A3A;        /* Bleu nuit */
    --secondary-color: #1CA351;      /* Vert terrain */
    --accent-color: #FFD43B;         /* Or/Jaune */
}
```

### Ajouter des matchs

1. Ouvrez phpMyAdmin
2. Sélectionnez la table `matchs`
3. Cliquez sur "Insérer"
4. Remplissez les champs :
   - `stade_id` : ID du stade (1-8)
   - `competition_id` : ID de la compétition (1-7)
   - `journee` : Ex: "J1", "Quarts", "Finale"
   - `equipe_domicile` : Nom de l'équipe à domicile
   - `equipe_exterieure` : Nom de l'équipe extérieure
   - `date_match` : Format: YYYY-MM-DD HH:MM:SS
   - `prix_ticket` : Prix en MAD
   - `places_disponibles` : Nombre de places

---

## 📊 Structure de la Base de Données

### Tables Principales

```sql
users               -- Utilisateurs
competitions        -- Compétitions (Botola, CAN, etc.)
stades              -- Stades marocains
matchs              -- Matchs disponibles
tickets             -- Tickets réservés
paiements           -- Historique des paiements
```

### Relations

```
users (1) → (N) tickets
matchs (1) → (N) tickets
stades (1) → (N) matchs
competitions (1) → (N) matchs
tickets (1) → (N) paiements
```

---

## 🐛 Résolution des Problèmes

### Erreur : "Connexion refusée"
- Vérifiez que MySQL est démarré dans XAMPP
- Vérifiez les identifiants dans `config.php`

### Erreur : "Base de données non trouvée"
- Créez la base via phpMyAdmin
- Importez le fichier `db.sql`

### Page blanche
- Vérifiez les erreurs PHP : `C:\xampp\apache\logs\error.log`
- Activez l'affichage des erreurs dans `config.php` :
  ```php
  error_reporting(E_ALL);
  ini_set('display_errors', 1);
  ```

### Images ne s'affichent pas
- Vérifiez que les dossiers `assets/logos/` existent
- Vérifiez les chemins des images

### Session ne fonctionne pas
- Vérifiez que `session.save_path` est accessible dans `php.ini`
- Redémarrez Apache dans XAMPP

---

## 📱 Test sur Mobile

Pour tester sur mobile (même réseau WiFi) :

1. Trouvez votre adresse IP locale :
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```

2. Sur mobile, accédez à :
   ```
   http://[VOTRE_IP]:80/stade_ticket/frontend/index.html
   Exemple: http://192.168.1.10/stade_ticket/frontend/index.html
   ```

---

## 🔐 Sécurité

### Compte de Test
- **Email :** test@example.com
- **Mot de passe :** test123

### Mot de passe admin MySQL
Pour sécuriser MySQL :

```sql
mysqladmin -u root password NOUVEAU_MOT_DE_PASSE
```

Puis mettez à jour `config.php`

---

## 📞 Support

Pour toute question ou problème :

1. Vérifiez d'abord `test_connection.php`
2. Consultez les logs Apache/PHP
3. Vérifiez la console du navigateur (F12)

---

## 🚀 Prochaines Étapes

1. Ajouter plus de matchs
2. Télécharger les vrais logos
3. Personnaliser les couleurs
4. Ajouter plus d'équipes
5. Configurer l'email pour notifications

---

## ✅ Checklist d'Installation

- [ ] XAMPP installé et démarré
- [ ] Fichiers copiés dans `htdocs/stade_ticket/`
- [ ] Base de données `stade_ticket` créée
- [ ] Fichier `db.sql` importé
- [ ] `config.php` configuré
- [ ] `test_connection.php` fonctionne
- [ ] Dossiers logos créés
- [ ] Page d'accueil accessible
- [ ] Connexion avec compte test OK
- [ ] Navigation entre pages OK

---

**Félicitations ! Votre application Stade Ticket est maintenant fonctionnelle ! ⚽🎉**