# Club Manager — PWA de gestion de club

Application web progressive (PWA) pour gérer un club : adhérents, licences, paiements, certificats médicaux, fiche d'inscription, chat, actualités et notifications.

## Comptes & rôles

Deux rôles gérés depuis la page **Utilisateurs** (réservée au Bureau) :

| Rôle | Accès |
|---|---|
| 🛡️ **Bureau (admin)** | Gestion complète : adhérents, licences, paiements, certificats, inscriptions, news, chat, notifications, utilisateurs & rôles |
| 🙋 **Adhérent** | Espace personnel : mes informations (modifiables), ma licence, réinscription saison suivante, mes paiements (+ déclaration de paiement), mon certificat, ma fiche d'inscription imprimable, news (lecture), chat, notifications personnelles |

Comptes de démonstration :
- `bureau@club.fr` / `admin` — Bureau
- `lea.martin@mail.fr` / `demo` — Adhérent (un compte existe pour chaque adhérent, mot de passe `demo`)

L'écran de connexion propose des boutons de connexion démo. Depuis la fiche d'un adhérent, le Bureau peut créer un compte adhérent en un clic. Les notifications sont scopées : personnelles pour l'adhérent, globales pour le Bureau. Le canal chat `#Bureau` est visible uniquement du Bureau.

> ⚠️ Mode démo : l'authentification est locale (hash simple en `localStorage`), sans sécurité réelle. Brancher Supabase Auth pour la production.

## Modèles de sport (pluridisciplinaire)

Page **⚙️ Modèles** (Bureau) : 13 modèles génériques prêts à l'emploi — Multisports/Associatif, Judo/Jujitsu, Aïkido, Karaté, Krav-Maga, Taekwondo, Danse, Tennis, Sports collectifs, Sports de raquette, Gym/Fitness/Pilates, Athlétisme, Natation.

Appliquer un modèle reconfigure automatiquement : catégories d'âge, sections/équipes, types de licences, tarifs (cotisation + licence) et exigence/intitulé du certificat de santé — **sans toucher aux adhérents existants**. Tout est ensuite ajustable dans l'éditeur de configuration (nom du club, saison, listes éditables).

## Fonctionnalités

- **Tableau de bord** : KPIs (adhérents, licences validées, recettes, impayés) + alertes automatiques (certificats expirés/expirants, paiements en attente, licences à valider).
- **Adhérents** : création, modification, suppression, recherche, filtre par catégorie ; fiche détaillée avec licences, certificat, paiements et solde.
- **Licences** : demande → validation/refus, numérotation automatique (`LIC-2026-0001`), filtres par statut.
- **Paiements** : cotisations, licences, autres ; encaissement en un clic ; suivi encaissé / en attente.
- **Certificats médicaux** : suivi des dates d'expiration avec alertes à 30 jours.
- **Fiche d'inscription** : formulaire complet qui crée automatiquement l'adhérent + licence + lignes de paiement ; récapitulatif du total ; **fiche imprimable / export PDF** via l'impression navigateur.
- **Chat** : canaux (#Général, #Équipe 1, #Bureau), bulles, horodatage.
- **Actualités** : publications épinglables, affichées aussi sur le tableau de bord.
- **Notifications** : journal in-app avec compteur de non-lues + notifications système (Notification API) en app installée.
- **PWA** : installable sur mobile/desktop, manifest + service worker (vite-plugin-pwa), fonctionnement hors ligne (cache precache), barre "hors ligne".

## Données

Mode démo autonome : toutes les données sont stockées localement dans le navigateur (`localStorage`, clé `club-manager-state-v2`). Un jeu de données de démonstration est chargé au premier lancement ; bouton « Réinitialiser les données » dans le menu latéral.

## Démarrer

```bash
npm install
npm run dev       # développement (PWA active)
npm run build     # build production dans dist/
npm run preview   # servir le build
```

Pour tester l'installation PWA : servez le build en HTTPS (ou localhost), puis « Installer l'application » dans le navigateur.

## Évolution vers un backend multi-utilisateurs

Le store (`src/store.jsx`) est isolé dans un contexte unique : remplacer la persistance `localStorage` par Supabase (auth + Postgres + Realtime pour le chat et les notifications push) sans toucher aux pages.

## Icônes

Générées sans dépendance par `scripts/gen-icons.mjs` (`node scripts/gen-icons.mjs`).
