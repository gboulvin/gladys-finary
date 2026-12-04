# Finary

Suivez votre patrimoine et vos gains Finary dans Gladys (non officiel).

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Finary**, cliquez sur **Installer** et attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'**e-mail** et le **mot de passe** Finary (conservés par Gladys, jamais écrits dans les logs). Les comptes protégés par une double authentification ne sont pas pris en charge. Facultatif : le **seuil d'alerte** (en %) et l'**intervalle de rafraîchissement** (15 minutes minimum). Cliquez sur **Tester la connexion à Finary** pour tout vérifier.

## Utilisation

L'intégration crée un appareil **Portefeuille Finary** avec deux valeurs, le **patrimoine** et le **gain** (en euros, avec historique). Ajoutez-le à vos tableaux de bord et à vos scènes.

## Scènes et tableaux de bord

- **Déclencheur « Patrimoine modifié »** : se déclenche quand le patrimoine varie de plus que le seuil d'alerte depuis la dernière alerte (filtre sur le sens, hausse ou baisse ; variables : sens, patrimoine, montant et pourcentage de variation).
- **Action « Actualiser le portefeuille Finary »** : lit Finary maintenant et renvoie le patrimoine, le montant et le pourcentage de gain.
- **Widget « Portefeuille Finary »** : patrimoine en direct, variation et bouton d'actualisation.

## Limites

Cette intégration est **non officielle** : elle s'appuie sur l'API web de finary.com, qui peut changer sans préavis. Elle fonctionne uniquement dans le cloud et couvre le portefeuille total en euros.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-finary/issues).
