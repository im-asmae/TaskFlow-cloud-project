# TaskFlow

Application web de gestion des tâches, réalisée pour le module **Cloud Computing et Virtualisation**.

| Membre | Responsabilité |
|---|---|
| Ikram | Application web |
| Rajae | Docker, Docker Compose, virtualisation |
| Asmae | Déploiement Cloud |

## Mise à jour vers la version 4 (Docker)
Copier le `.env` existant dans le nouveau dossier `taskflow`, puis `docker compose up -d --build`. Le volume de la base est conservé (aucune migration nouvelle).

## Fonctionnalités
- Tableau de bord : ajout rapide, tâches prioritaires, semaine à venir
- Pages Calendar et Analytics, export CSV
- Comptes : inscription, connexion, déconnexion, profil, changement de mot de passe
- Chaque utilisateur ne voit que ses tâches et ses statistiques
- Tableau de bord : totaux par statut, progression, graphique de répartition, tâches récentes
- Ajout, consultation, modification, suppression (avec confirmation) et changement rapide de statut
- Recherche par titre et description, filtres par statut et priorité, tri par date de création ou date limite
- Notifications, états de chargement et d'erreur, interface adaptée au téléphone

L'interface est en anglais.

## Technologies
- **Frontend :** React 18, TypeScript, Vite 6, Tailwind CSS 3, Axios, React Router 7 (la version 6 faisait l'objet d'alertes `npm audit`), Lucide React
- **Backend :** Python 3.12, FastAPI, SQLAlchemy 2, Pydantic 2, Uvicorn, Alembic, PyJWT, Argon2
- **Base de données :** PostgreSQL 16
- **Infrastructure :** Docker, Docker Compose, Nginx

## Architecture
```text
Navigateur ──► Nginx (frontend, port 80) ──/api──► FastAPI (port 8000) ──► PostgreSQL (volume)
```
En développement, le serveur Vite (port 5173) remplace Nginx et redirige `/api` vers FastAPI.

```text
taskflow/
├── backend/app/
│   ├── api/        routes HTTP
│   ├── core/       configuration
│   ├── db/         connexion et sessions
│   ├── models/     tables SQLAlchemy
│   ├── schemas/    validation Pydantic
│   ├── services/   logique métier et requêtes
│   └── main.py     point d'entrée
├── backend/migrations/   migrations Alembic
├── backend/tests/
├── frontend/src/   components, pages, layouts, hooks, services, types, utils
├── docker-compose.yml
└── .env.example
```

La table `users` contient `id`, `full_name`, `email` (unique), `password_hash`, `token_version`, `created_at`. La table `tasks` contient : `id`, `owner_id` (clé étrangère), `title` (150 caractères max), `description`, `status`, `priority`, `due_date`, `created_at`, `updated_at`.

## Sécurité
Mots de passe hachés avec Argon2. Jeton JWT dans un cookie `HttpOnly`, `SameSite=Lax` (`Secure` avec `COOKIE_SECURE=true` en HTTPS). Le propriétaire est toujours déduit du jeton. Les écritures provenant d'une autre origine sont refusées.
Limites : pas de limitation des tentatives de connexion, pas de vérification d'e-mail ni de mot de passe oublié, pas de HTTPS configuré.

## Prérequis
Python 3.12, Node.js 20 ou plus, PostgreSQL (lancement local) ; Docker Desktop (lancement conteneurisé).

## Configuration
À la racine `taskflow` :
```powershell
copy .env.example .env
notepad .env
```
Renseigner `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL` (adresse au format réel, par ex. `ikram@example.com`) et `ADMIN_PASSWORD` (8 caractères minimum).
Générer un secret :
```powershell
py -3.12 -c "import secrets; print(secrets.token_hex(32))"
```

## Mise à jour d'une base existante (lancement local)
Sauvegarder d'abord (adapter utilisateur et base) :
```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -U taskflowcloud -h localhost -p 5432 -d taskflowcloud -f sauvegarde.sql
```
Puis dans `taskflow\backend` :
```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```
Les anciennes tâches sont attribuées au compte `ADMIN_EMAIL`. Sur une base vide, la même commande crée les tables (aucun compte admin n'est alors créé : utiliser « Create account »).
Retour arrière : `alembic downgrade 0001` conserve les tâches mais **supprime les comptes et la répartition par propriétaire**.

Frontend, dans un second terminal, dossier `taskflow\frontend` : `npm.cmd ci` puis `npm.cmd run dev` (http://localhost:5173).
Tests, dossier `taskflow\backend` : `.\.venv\Scripts\python.exe -m pytest`
Données de démonstration (compte vide) : `.\.venv\Scripts\python.exe seed_demo.py votre@email.com`

## Docker
Docker Desktop démarré, `.env` rempli, à la racine `taskflow` :
```powershell
docker compose up --build -d
docker compose ps
docker compose logs backend
```
Application : http://localhost, Swagger : http://localhost:8000/docs. La base Docker est **distincte** de celle installée sur Windows.

### Copier les anciennes tâches de Windows vers Docker
À faire sur un volume Docker neuf, **avant** le premier `up`, et à partir d'une base Windows pas encore migrée (version 2). Faire la copie Docker **avant** la mise à jour locale.
```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -U taskflowcloud -h localhost -p 5432 -d taskflowcloud --data-only --column-inserts -t public.tasks -t public.tasks_id_seq -E UTF8 -f taskflow_data.sql
docker compose build
docker compose up -d db
docker compose run --rm backend alembic upgrade 0001
docker compose cp taskflow_data.sql db:/tmp/data.sql
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /tmp/data.sql'
docker compose up -d
```
Les commandes `docker compose exec ... sh -c` sont à lancer dans PowerShell. Un avertissement sur `transaction_timeout` (dump de PostgreSQL 17 vers 16) est sans conséquence ; vérifier la présence des lignes `INSERT`.
Si la base Windows est déjà migrée (version 3), ne pas utiliser cette procédure.

`docker compose down` conserve les données. **`docker compose down -v` les supprime.**

### Transmettre les images à Asmae
```powershell
docker compose build
docker pull postgres:16-alpine
docker save -o taskflow-images.tar taskflow-backend:4.0 taskflow-frontend:4.0 postgres:16-alpine
```
Envoyer `taskflow-images.tar`, `docker-compose.yml` et `.env.example` (jamais `.env`). Sur sa machine :
```bash
docker load -i taskflow-images.tar
cp .env.example .env    # remplir les secrets
docker compose up -d --no-build
```
Les images contiennent l'application, pas les données. Une image construite sur un PC Intel/AMD vise l'architecture `amd64`.

## API
| Méthode | Endpoint | Rôle | Réponses |
|---|---|---|---|
| GET | `/health` | État de l'API et de la base | 200, 503 |
| POST | `/api/auth/register` | Inscription | 201, 409, 422 |
| POST | `/api/auth/login` | Connexion | 200, 401 |
| POST | `/api/auth/logout` | Déconnexion (toutes les sessions) | 204, 401 |
| GET, PATCH | `/api/auth/me` | Profil | 200, 400, 401, 409 |
| PUT | `/api/auth/password` | Mot de passe | 204, 400, 401 |
| GET | `/api/tasks` | Liste | 200, 422 |
| POST | `/api/tasks` | Création | 201, 422 |
| GET | `/api/tasks/stats` | Statistiques | 200 |
| GET | `/api/tasks/{id}` | Détails | 200, 404 |
| PATCH | `/api/tasks/{id}` | Modification partielle, dont le statut | 200, 404, 422 |
| DELETE | `/api/tasks/{id}` | Suppression | 204, 404 |

Paramètres de la liste : `search`, `status` (`pending`, `in_progress`, `completed`), `priority` (`low`, `medium`, `high`), `sort_by` (`created_at`, `due_date`), `order` (`asc`, `desc`), `limit` (1 à 100).

```json
{ "title": "Rédiger le rapport", "description": "Partie architecture",
  "status": "pending", "priority": "high", "due_date": "2026-12-15" }
```

Toutes les routes `/api/tasks` exigent une connexion (401). La tâche d'un autre compte répond 404.

## Dépannage
| Problème | Solution |
|---|---|
| `need an owner: set ADMIN_EMAIL` | Renseigner `ADMIN_EMAIL` et `ADMIN_PASSWORD`, relancer la migration |
| `JWT_SECRET must be set` | Ajouter un secret d'au moins 32 caractères dans `.env` |
| `column tasks.owner_id does not exist` | Exécuter `alembic upgrade head` |
| Connexion qui ne reste pas ouverte en HTTP | `COOKIE_SECURE=false` |
| `password authentication failed` | Vérifier les identifiants PostgreSQL dans `.env` |
| `Origin not allowed` | Ajouter l'adresse du site à `CORS_ORIGINS` |
| Port 80 ou 8000 occupé | Modifier `FRONTEND_PORT` ou `BACKEND_PORT` |
