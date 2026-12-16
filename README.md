# TaskFlow
TaskFlow est une application web front-end pour organiser des tâches. Elle permet de créer, modifier, terminer, rechercher, filtrer, trier, importer et exporter des tâches.

## Lancer le projet
Le projet utilise des modules JavaScript natifs. Il doit être servi par un serveur HTTP local ; ne pas ouvrir `HTML/index.html` directement avec une adresse `file://`.

### Avec WAMP
1. Place le projet dans le dossier servi par Apache. Dans cette installation, le chemin du projet est `C:\wamp64\www\STAGE\TASKFLOW`.
2. Démarre Apache depuis WAMP.
3. Ouvre `http://localhost/STAGE/TASKFLOW/HTML/index.html` dans ton navigateur.
Si le dossier racine de ton serveur Apache est différent, adapte le chemin dans l’adresse.

### Autre serveur HTTP local
Tu peux aussi utiliser un serveur statique local qui sert les fichiers HTML, CSS et JavaScript avec les bons types MIME et prend en charge les modules ES.

## Fonctionnalités
- Création, modification et suppression de tâches.
- Statuts « En attente », « En cours » et « Terminée ».
- Priorités et catégories.
- Recherche dans le titre et la description, avec délai anti-rebond de 300 ms.
- Filtres par statut, priorité et catégorie, et tri par titre ou échéance.
- Conservation de la recherche, des filtres et du tri dans les paramètres de l’URL.
- Tableau de bord avec compteurs, tâches en retard et progression.
- Sauvegarde locale dans le `localStorage` du navigateur.
- Import et export des tâches au format JSON.

## Structure du projet
```text
TASKFLOW/
├── CSS/
│   └── style.css
├── HTML/
│   └── index.html
├── js/
│   ├── app.js
│   ├── state.js
│   ├── storage.js
│   ├── tasks.js
│   ├── ui.js
│   └── utils.js
└── README.md
```

## Organisation et choix techniques
- **Modules** : `app.js` importe les fonctions dont il a besoin ; chaque fichier JavaScript a une responsabilité ciblée.
- **Etat** : `state.js` contient la liste des tâches, les filtres et les informations temporaires des modales.
- **Logique métier séparée du DOM** : `tasks.js` valide, crée, modifie, filtre, trie et calcule les statistiques sans manipuler l’interface.
- **Rendu DOM explicite** : `ui.js` construit les cartes et compteurs avec les méthodes DOM et `textContent`, sans injecter les textes des tâches avec `innerHTML`.
- **Persistance locale** : `storage.js` sérialise les tâches en JSON dans le stockage du navigateur. Les données restent propres au navigateur et à son origine.
- **Fonctions utilitaires** : `utils.js` fournit la génération d’identifiants, le formatage des dates et `debounce`.
- **Accessibilité et responsive** : les modales ont des rôles et libellés accessibles, gèrent le focus et se ferment avec Échap ; le CSS suit une mise en page mobile first.

## Format d’export
L’export produit un fichier JSON contenant une version de format et le tableau `tasks` :
```json
{
  "version": 2,
  "tasks": []
}
```
Lors de l’import, le fichier doit contenir un tableau `tasks`. Chaque tâche est vérifiée par la validation du titre et du statut avant de remplacer les données courantes.
