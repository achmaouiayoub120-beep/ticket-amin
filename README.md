<<<<<<< HEAD
# ⚽ Stade Ticket - Système de Réservation de Billets de Football

## 📝 Description

**Stade Ticket** est une application web complète de réservation de billets pour les matchs de football au Maroc. Elle permet aux utilisateurs de consulter les compétitions, les stades, les matchs disponibles, de réserver des places et de gérer leurs billets.

---

## ✨ Fonctionnalités Principales

### 🎫 Pour les Utilisateurs

- ✅ **Authentification sécurisée** (inscription, connexion, déconnexion)
- ✅ **Navigation intuitive** entre compétitions, matchs, stades
- ✅ **Filtrage intelligent** des matchs par compétition ou par stade
- ✅ **Planning détaillé** des compétitions organisé par journées
- ✅ **Réservation en ligne** de 1 à 10 billets par match
- ✅ **Paiement multi-modes** (carte, espèces, virement)
- ✅ **Gestion des tickets** (réservés, payés, annulés)
- ✅ **Interface responsive** (mobile, tablette, desktop)

### 🏆 Compétitions Disponibles

1. **Botola Pro** (30 journées)
2. **CAN - Coupe d'Afrique** (6 journées)
3. **Coupe Arabe** (4 journées)
4. **Coupe du Trône** (5 tours)
5. **Super Coupe** (1 match)
6. **CAF Champions League** (6 journées)
7. **CAF Confederation Cup** (6 journées)

### 🏟️ Stades du Maroc

1. **Stade Mohammed V** - Casablanca (67 000 places)
2. **Stade Moulay Abdellah** - Rabat (53 000 places)
3. **Stade Ibn Battouta** - Tanger (45 000 places)
4. **Stade Adrar** - Agadir (45 380 places)
5. **Grand Stade de Marrakech** - Marrakech (45 240 places)
6. **Stade d'Honneur d'Oujda** - Oujda (35 000 places)
7. **Complexe Sportif de Fès** - Fès (45 000 places)
8. **Stade Saniat Rmel** - Tétouan (15 000 places)

---

## 🛠️ Technologies Utilisées

### Frontend
- **HTML5** - Structure
- **CSS3** - Design moderne et responsive
- **JavaScript (Vanilla)** - Interactivité
- **AJAX** - Communication avec le backend

### Backend
- **PHP 7.4+** - Logique serveur
- **MySQL** - Base de données
- **Sessions PHP** - Gestion de l'authentification

### Design
- **Design moderne** avec effets glassmorphism
- **Animations CSS** fluides
- **Thème football** (terrain, couleurs stade)
- **Cartes interactives** avec hover effects

---

## 📂 Structure du Projet

```
stade_ticket/
├── backend/
│   ├── config.php              # Configuration BDD et sessions
│   ├── auth.php                # Authentification (login/register)
│   ├── competitions.php        # Gestion des compétitions
│   ├── matchs.php              # Gestion des matchs (avec filtres)
│   ├── stades.php              # Gestion des stades
│   ├── tickets.php             # Gestion des tickets
│   ├── paiements.php           # Gestion des paiements
│   └── test_connection.php     # Test de connexion BDD
│
├── frontend/
│   ├── index.html              # Page d'accueil
│   ├── login.html              # Connexion
│   ├── register.html           # Inscription
│   ├── competitions.html       # Liste + planning compétitions
│   ├── matchs.html             # Liste des matchs (filtrable)
│   ├── stades.html             # Liste des stades marocains
│   ├── reservation.html        # Réservation de billets
│   ├── paiement.html           # Page de paiement
│   └── tickets.html            # Gestion des tickets
│
├── assets/
│   ├── style.css               # Styles CSS complets
│   ├── script.js               # Scripts JavaScript
    ├── stade-details.js
    ├── stades-premium.css
    ├──   stades-premium.js
│   ├── logos/
│   │   ├── competitions/       # Logos des compétitions
│   │   └── clubs/              # Logos des équipes
│   └── images/
│       └── stades/             # Photos des stades
│
├── db.sql                      # Script SQL complet
├── INSTALLATION.md             # Guide d'installation détaillé
└── README.md                   # Ce fichier
```

---

## 🚀 Installation Rapide
=======
>>>>>>> ce57b09dad9d9418b22f719515ab8f288d5d81d5

### Prérequis
- XAMPP (ou WAMP/MAMP)
- Navigateur web moderne

### Étapes

1. **Copier les fichiers**
   ```bash
   # Copier dans
   C:\xampp\htdocs\stade_ticket\
   ```

2. **Démarrer XAMPP**
   - Lancer Apache
   - Lancer MySQL

3. **Créer la base de données**
   - Ouvrir phpMyAdmin : http://localhost/phpmyadmin
   - Créer la base `stade_ticket`
   - Importer le fichier `db.sql`

4. **Accéder à l'application**
   - Ouvrir : http://localhost/stade_ticket/frontend/index.html

5. **Se connecter avec le compte test**
   - Email : `test@example.com`
   - Mot de passe : `test123`

📖 **Guide complet** → Voir `INSTALLATION.md`

---

## 🎨 Design & Interface

### Thème Visuel
- **Couleurs principales :**
  - Bleu nuit (#0A1A3A) - Stade
  - Vert terrain (#1CA351) - Football
  - Jaune or (#FFD43B) - Accents

### Features Design
- ✨ Glassmorphism cards
- 🎭 Animations fluides
- 📱 100% responsive
- 🌙 Effet terrain de football en background
- ⚡ Transitions douces

### Pages Principales

#### 🏠 Page d'Accueil
- Hero section avec terrain de football réel
- Effet particules flottantes
- Boutons d'action animés
- Section "Comment ça marche"

#### 🏆 Page Compétitions
- Grille de cartes compétitions
- Bouton "Voir les matchs" → filtre
- Bouton "📋 Planning complet" → modal interactif
- Planning organisé par journées

#### ⚽ Page Matchs
- Cartes de matchs modernes
- Logos équipes + compétitions
- Filtrage automatique (compétition/stade)
- Badge journée (J1, J2, etc.)
- Prix + places disponibles

#### 🏟️ Page Stades
- Photos HD des stades
- Informations complètes (capacité, année, description)
- Google Maps intégré
- Bouton "Voir les matchs dans ce stade"

#### 🎫 Réservation & Paiement
- Interface claire et intuitive
- Résumé de la réservation
- Plusieurs modes de paiement
- Confirmation immédiate

---

## 📊 Base de Données

### Tables

```sql
users           -- Utilisateurs inscrits
competitions    -- 7 compétitions
stades          -- 8 stades marocains
matchs          -- 40+ matchs disponibles
tickets         -- Tickets réservés/payés
paiements       -- Historique paiements
```

### Relations

- Un match appartient à une compétition et un stade
- Un ticket est lié à un match et un utilisateur
- Un paiement est lié à un ticket

---

## 🔐 Sécurité

- ✅ **Mots de passe hashés** (password_hash PHP)
- ✅ **Protection SQL injection** (prepared statements)
- ✅ **Sessions sécurisées** PHP
- ✅ **Validation des entrées** (frontend + backend)
- ✅ **Protection XSS** (htmlspecialchars)

---

## 🎯 Workflow Utilisateur

1. **Inscription/Connexion**
2. **Navigation** → Compétitions, Matchs ou Stades
3. **Sélection d'un match**
   - Via compétition
   - Via stade
   - Via liste complète
4. **Réservation** (1-10 billets)
5. **Paiement** (carte/espèces/virement)
6. **Confirmation** → Ticket dans "Mes Tickets"

---

## 📱 Responsive Design

### Points de rupture

- **Desktop** : 1200px+
- **Tablette** : 768px - 1199px
- **Mobile** : < 768px

### Optimisations Mobile

- Navigation adaptative
- Cards en colonne unique
- Boutons pleine largeur
- Texte redimensionné
- Images optimisées

---

## 🌟 Points Forts

1. ✅ **Interface moderne** et professionnelle
2. ✅ **Filtrage intelligent** des matchs
3. ✅ **Planning par journées** pour chaque compétition
4. ✅ **Données réelles** des stades marocains
5. ✅ **Google Maps** intégré
6. ✅ **40+ matchs** pré-configurés
7. ✅ **Code propre** et commenté
8. ✅ **100% fonctionnel** et testé

---

## 🔧 Configuration

### Connexion Base de Données

Fichier : `backend/config.php`

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'stade_ticket');
```

### URL de Base

```php
define('BASE_URL', 'http://localhost/stade_ticket');
```

---

## 📈 Données de Test

### Compte Utilisateur
- **Email :** test@example.com
- **Mot de passe :** test123

### Matchs Disponibles
- **Botola Pro :** 10+ matchs
- **CAN :** 6 matchs
- **Coupe Arabe :** 4 matchs
- **Coupe du Trône :** 5 matchs
- **Super Coupe :** 1 match
- **CAF Champions League :** 6 matchs
- **CAF Confederation Cup :** 6 matchs

---

## 🐛 Débogage

### Test de Connexion
```
http://localhost/stade_ticket/backend/test_connection.php
```

### Logs Apache
```
C:\xampp\apache\logs\error.log
```

### Console Navigateur
```
F12 → Console
```

---

## 📝 TODO / Améliorations Futures

- [ ] Ajouter notifications email
- [ ] Système de fidélité/points
- [ ] QR Code sur les billets
- [ ] Historique des paiements
- [ ] Statistiques utilisateur
- [ ] Multi-langue (FR/AR/EN)
- [ ] Export PDF des billets
- [ ] API REST pour mobile
- [ ] Panel admin
- [ ] Recherche avancée

---

## 👨‍💻 Développement

### Ajouter un Match

1. Ouvrir phpMyAdmin
2. Table `matchs` → Insérer
3. Remplir les champs
4. Enregistrer

### Ajouter une Compétition

1. Ouvrir phpMyAdmin
2. Table `competitions` → Insérer
3. Ajouter le logo dans `assets/logos/competitions/`

### Ajouter un Stade

1. Ouvrir phpMyAdmin
2. Table `stades` → Insérer
3. Ajouter l'image dans `assets/images/stades/`

---

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créer une branche (`feature/nouvelle-fonctionnalite`)
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est développé à des fins éducatives.

---

## 📞 Support

Pour toute question ou problème :

1. Consultez `INSTALLATION.md`
2. Vérifiez `test_connection.php`
3. Consultez les logs Apache/PHP

---

## 🎉 Crédits

- **Images de stades** : Unsplash
- **Icons** : Emojis Unicode
- **Fonts** : System fonts (Inter, Segoe UI)
- **Design inspiré** : Plateformes de ticketing modernes

---

**Développé avec ❤️ pour les passionnés de football marocain** ⚽🇲🇦

---

## 📸 Screenshots

### Page d'Accueil
![Hero Section avec terrain de football réel]

### Page Compétitions
![Grille de compétitions avec modal planning]

### Page Matchs
![Liste de matchs avec filtres]

### Page Stades
![Cards stades avec Google Maps]

### Page Réservation
![Interface de réservation]

---

**Version :** 2.0  
**Dernière mise à jour :** Décembre 2024