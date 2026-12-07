# TaskFlow

TaskFlow est une application web de gestion des tâches. Chaque utilisateur peut créer un compte, se connecter et gérer ses propres tâches depuis un espace personnel.

## Fonctionnalités

- Inscription, connexion et déconnexion.
- Gestion du profil et changement du mot de passe.
- Tableau de bord avec statistiques personnelles.
- Création, consultation, modification et suppression des tâches.
- Recherche, filtrage et tri des tâches.
- Consultation des tâches sous forme de calendrier.
- Visualisation des statistiques et analyses.
- Interface adaptée à différents écrans.
- Chaque utilisateur accède uniquement à ses propres tâches et données.

## Technologies utilisées

| Composant        | Technologies                               |
| ---------------- | ------------------------------------------ |
| Frontend         | React 18, TypeScript, Vite, Tailwind CSS   |
| Backend          | Python 3.12, FastAPI, SQLAlchemy, Pydantic |
| Base de données  | PostgreSQL 16                              |
| Authentification | JWT, cookies HttpOnly, Argon2              |
| Conteneurisation | Docker, Docker Compose                     |
| Serveur web      | Nginx                                      |

## Architecture

L'application repose sur trois principaux composants :

```text
Navigateur web
     |
     v
Frontend React / Nginx
     |
     v
Backend FastAPI
     |
     v
Base de données PostgreSQL
```

Les différents services communiquent à travers le réseau Docker. PostgreSQL utilise un volume Docker pour conserver les données.

## Structure du projet

```text
TaskFlow-cloud-project/
├── backend/              # API FastAPI
├── frontend/             # Application React
├── .env.example          # Exemple de configuration
├── .gitignore
├── docker-compose.yml    # Configuration Docker
└── README.md
```

## Prérequis

- Git
- Docker Desktop ou Docker Engine
- Docker Compose v2

## Installation et lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/im-asmae/TaskFlow-cloud-project.git
cd TaskFlow-cloud-project
```

### 2. Configurer les variables d'environnement

Créer le fichier `.env` à partir du modèle fourni.

Sous Windows PowerShell :

```powershell
Copy-Item .env.example .env
```

Sous Linux/macOS :

```bash
cp .env.example .env
```

Modifier ensuite le fichier `.env` et renseigner les paramètres nécessaires, notamment les identifiants de la base de données et la clé secrète JWT.

**Important :** Ne jamais publier le fichier `.env` sur GitHub.

### 3. Construire et démarrer l'application

Depuis la racine du projet :

```bash
docker compose up -d --build
```

Vérifier l'état des conteneurs :

```bash
docker compose ps
```

Consulter les logs :

```bash
docker compose logs -f
```

### 4. Accéder à l'application

- Application web : http://localhost
- Documentation de l'API : http://localhost:8000/docs

## Déploiement sur AWS EC2

L'application peut être déployée sur une instance EC2 Ubuntu disposant de Docker et Docker Compose.

Après avoir connecté l'instance en SSH :

```bash
git clone https://github.com/im-asmae/TaskFlow-cloud-project.git
cd TaskFlow-cloud-project
```

Créer et configurer le fichier `.env`, puis lancer les services :

```bash
sudo docker compose up -d --build
```

Vérifier le démarrage :

```bash
sudo docker compose ps
```

L'application est accessible depuis un navigateur à l'adresse :

```text
http://13.63.234.234
```

### Configuration du groupe de sécurité

Pour permettre l'accès à l'application, les règles suivantes ont été configurées dans le groupe de sécurité AWS :

- **Port 80 (HTTP)** : autoriser le trafic depuis toutes les adresses IP (`0.0.0.0/0`).
- **Port 22 (SSH)** : autoriser les connexions depuis toutes les adresses IP (`0.0.0.0/0`) afin de faciliter l'accès à l'instance EC2.
- **Ports 5432 (PostgreSQL) et 8000 (API)** : ne pas autoriser l'accès public direct.

**Remarque de sécurité :** l'ouverture du port SSH à toutes les adresses IP facilite la connexion, notamment lorsque l'adresse IP publique du client change. Cependant, cette configuration présente un risque de sécurité. Il est recommandé de limiter ultérieurement l'accès SSH à une adresse IP spécifique ou d'utiliser une solution d'accès sécurisée.

Le déploiement utilise HTTP. HTTPS nécessite une configuration supplémentaire avec un certificat TLS.

## Mise à jour de l'application

Après avoir envoyé les modifications sur GitHub, récupérer la dernière version sur l'instance EC2 :

```bash
git pull --ff-only origin main
```

Reconstruire et redémarrer les services :

```bash
sudo docker compose up -d --build
```

Vérifier leur état :

```bash
sudo docker compose ps
```

## Persistance des données

La base PostgreSQL utilise un volume Docker nommé afin de conserver les données même après l'arrêt ou la suppression des conteneurs.

Commandes importantes :

| Commande                 | Description                                                             |
| ------------------------ | ----------------------------------------------------------------------- |
| `docker compose stop`    | Arrête les services.                                                    |
| `docker compose down`    | Supprime les conteneurs et le réseau, mais conserve les volumes nommés. |
| `docker compose down -v` | Supprime également les volumes et peut entraîner la perte des données.  |

**Attention :** Éviter `docker compose down -v` si les données doivent être conservées.

## Tests et vérifications

Les vérifications suivantes permettent de tester le fonctionnement de l'application :

1. Vérifier que les conteneurs sont démarrés.
2. Accéder à l'application depuis le navigateur.
3. Créer un compte utilisateur et se connecter.
4. Créer une tâche et vérifier son affichage.
5. Actualiser la page et vérifier que la tâche est toujours présente.
6. Se connecter avec un deuxième compte et vérifier que ses tâches sont indépendantes de celles du premier utilisateur.
7. Modifier ou supprimer une tâche et vérifier que les changements sont pris en compte.

Ces vérifications permettent notamment de contrôler la persistance des données et l'isolation des espaces utilisateurs.

En cas de problème, consulter les logs :

```bash
docker compose logs --tail=100
```

## Équipe du projet

Projet réalisé dans le cadre du cours **Virtualisation et Cloud Computing**.

- BOUFOUL Rajae
- IMELLAL Asmae
- NAFID Ikram

**Établissement :** ENIAD  
**Année universitaire :** 2026–2027
