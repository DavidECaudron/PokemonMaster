# PokéBooster API

Backend FastAPI servant de passerelle entre Angular et TCGdex.

## Prérequis

- Python 3.12+
- pip

## Installation

```bash
python -m venv .venv

# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

Copier `.env.example` vers `.env`, puis adapter la configuration si nécessaire.

## Démarrage

```bash
fastapi dev app/main.py
```

Documentation interactive : http://localhost:8000/docs

## Endpoints

| Méthode | URL | Description |
|---|---|---|
| GET | `/health` | Vérification du backend |
| GET | `/api/v1/cards` | Liste des cartes |
| GET | `/api/v1/cards?q=pikachu` | Recherche par nom |
| GET | `/api/v1/cards?set_id=sv3` | Filtre par extension |
| GET | `/api/v1/cards?page=1&page_size=50` | Pagination |
| GET | `/api/v1/cards/{card_id}` | Détail d'une carte |
| GET | `/api/v1/sets` | Liste des extensions |
| GET | `/api/v1/sets/{set_id}` | Détail d'une extension |

## Architecture

- `api/routes` : endpoints HTTP exposés à Angular.
- `schemas` : modèles Pydantic des réponses.
- `services/tcgdex_client.py` : appels vers TCGdex.
- `services/cache.py` : cache TTL en mémoire.
- `core/config.py` : configuration par variables d'environnement.

## Notes

- Le backend utilise la langue `fr` par défaut. Modifier `TCGDEX_LANGUAGE` pour changer de langue.
- La pagination et le filtre par nom sont effectués côté backend après récupération de la liste TCGdex.
- Le cache est local au processus : pour plusieurs instances, préférer Redis.
- Les données de cartes et d'extensions proviennent de TCGdex ; les boosters, probabilités, ouvertures et collections seront des fonctionnalités métier à développer séparément.
- Vérifier les champs exacts des réponses dans la documentation TCGdex et ajuster les schémas si nécessaire.
