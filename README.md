# Mézieux — *vos yeux là-bas.*

MVP de démonstration : inspection de chantier à distance pour la diaspora.
Le client déclenche une **visite** ; un **mézieux** (inspecteur local) l'exécute via une
**check-list guidée** avec captures photo/vidéo **géo-verrouillées et horodatées** ;
le client reçoit un **rapport** structuré avec alertes automatiques.

## 📱 Tester sur iPhone

1. Ouvrir l'app dans Safari : **https://thevisitappsolution-create.github.io/mezieux/**
2. (Recommandé) Partager → **« Sur l'écran d'accueil »** pour l'installer comme une app.
3. Créer un compte (le SMS est simulé — code : **123456**).

### Scénario de test complet (10 min)

1. **Côté Client** : ajouter un chantier (capture GPS réelle ou simulée) → régler la géofence.
2. Commander une **visite** : choisir l'étape (la check-list s'affiche), fenêtre de jours, exclure un mézieux (rotation anti-collusion), payer (simulé).
3. Basculer **côté Mézieux** (bouton ⇄ en haut) : accepter la mission → consulter le **mandat de visite**.
4. Vérifier sa **position** (géofence) → dérouler la **check-list guidée** : photos via la caméra in-app (filigrane GPS + horodatage), vidéo 360°, comptages, oui/non → envoyer le rapport.
5. Rebasculer **côté Client** : consulter le rapport, voir les **alertes 🚩**, **valider** (libère le paiement mobile money simulé) → **noter** le mézieux.
6. Tester aussi : mission **Vérif prix** (tableau min/moy/max), **carte de mézieux à QR** (scanner le QR ouvre la page de vérification), **accès refusé**, mode avion (file d'upload hors-ligne).

Un chantier et un rapport de démonstration sont préchargés pour voir le résultat immédiatement.

## ⚙️ Notes techniques

- **PWA** 100 % front-end (HTML/CSS/JS vanilla), aucune donnée envoyée à un serveur :
  tout est stocké sur l'appareil (localStorage + IndexedDB pour les médias).
- Mode démo : paiements, SMS et mobile money simulés ; **mode démo GPS** activable dans
  Réglages pour simuler la présence sur site (géofence) sans être à Bamako.
- Service worker : app shell en cache (usage basse connectivité).
- Réinitialisation complète possible dans **Réglages → Réinitialiser la démo**.

## 🗺️ Périmètre MVP couvert

Sites géolocalisés + géofence · missions `VISITE_CHANTIER` & `VERIF_PRIX` ·
check-lists guidées par étape (10 étapes) · capture in-app géo-verrouillée ·
alertes automatiques · rapport structuré · validation / contestation / notation ·
carte de mézieux à QR + page de vérification publique · rotation des mézieux ·
paiement € → mobile money (simulé) · file d'upload hors-ligne.
