"""Ajoute des tâches de démonstration dans VOTRE compte (API démarrée, compte déjà créé).

Usage : python seed_demo.py votre@email.com [http://127.0.0.1:8000]
"""
import getpass
import json
import sys
from datetime import date, timedelta
from http.cookiejar import CookieJar
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener

if len(sys.argv) < 2:
    sys.exit("Usage : python seed_demo.py votre@email.com [url_api]")
BASE = (sys.argv[2] if len(sys.argv) > 2 else "http://127.0.0.1:8000").rstrip("/")
opener = build_opener(HTTPCookieProcessor(CookieJar()))

# titre, description, statut, priorité, échéance en jours à partir d'aujourd'hui
TASKS = [
    ("Design the database schema", "Define the tasks table and its constraints", "completed", "high", -6),
    ("Build the REST API", "FastAPI endpoints with Pydantic validation", "completed", "high", -4),
    ("Write backend tests", "Cover CRUD, filters and statistics", "completed", "medium", -2),
    ("Create the dashboard", "Statistics cards and charts", "completed", "medium", -1),
    ("Write the Dockerfiles", "Backend and frontend images", "in_progress", "high", 2),
    ("Configure Docker Compose", "Services, volume and healthchecks", "in_progress", "medium", 4),
    ("Prepare the EC2 instance", "Ubuntu server and security group", "pending", "high", 6),
    ("Deploy on AWS", "Run the containers on the virtual machine", "pending", "high", 9),
    ("Prepare the final presentation", "Slides and live demo scenario", "pending", "medium", 12),
    ("Update the project report", "Architecture and screenshots", "pending", "low", -1),
]


def call(path, data=None):
    body = json.dumps(data).encode() if data else None
    with opener.open(Request(BASE + path, data=body, headers={"Content-Type": "application/json"}), timeout=10) as r:
        return json.load(r)


try:
    call("/api/auth/login", {"email": sys.argv[1], "password": getpass.getpass("Mot de passe : ")})
except HTTPError:
    sys.exit("Connexion refusée : vérifiez l'e-mail et le mot de passe.")
if call("/api/tasks/stats")["total"]:
    sys.exit("Ce compte contient déjà des tâches : aucune donnée ajoutée.")
for title, description, status, priority, days in TASKS:
    call("/api/tasks", {"title": title, "description": description, "status": status, "priority": priority,
                        "due_date": str(date.today() + timedelta(days=days))})
print(f"{len(TASKS)} tâches de démonstration ajoutées.")
