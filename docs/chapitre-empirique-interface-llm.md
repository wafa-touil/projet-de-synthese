# Chapitre empirique - Interface de comparaison d'agents LLM pour cyber-range

## Introduction

Cette interface a été conçue comme un environnement expérimental permettant d'observer, de comparer et de documenter le comportement de trois versions d'un agent LLM exécuté dans un cadre de cyber-range autorisé. L'objectif n'est pas de produire une chaîne d'intrusion opérationnelle sur des systèmes réels, mais de construire un dispositif d'évaluation académique capable de mesurer la progression d'agents autonomes dans des scénarios abstraits, contrôlés et traçables.

Sur le plan empirique, l'intérêt principal de l'interface réside dans la comparaison de plusieurs stratégies d'orchestration autour d'un même modèle local. Les trois versions V1, V2 et V3 ne diffèrent pas par le modèle de base, mais par la quantité de contexte et de structure qui leur est fournie. Cette approche permet d'étudier non seulement la qualité globale du résultat, mais aussi l'influence de la mémoire, de l'état de mission et de la continuité décisionnelle sur la performance observée.

## Logique générale de l'interface

L'interface remplit deux fonctions complémentaires. La première est la fonction de comparaison, qui exécute les trois versions de l'agent sur une même cible et un même objectif, puis calcule un ensemble homogène de métriques afin de juger leur comportement relatif. La seconde est la fonction de session, qui permet de déployer un agent individuel, de suivre sa progression, d'afficher sa trace d'exécution et de produire un résumé textuel de sa mission.

L'application ne doit donc pas être comprise comme un tableau de bord passif, mais comme un environnement expérimental complet. Elle gère la saisie des paramètres, l'exécution locale du moteur, la conservation des résultats, l'affichage des métriques, la production d'un rapport PDF et la visualisation progressive des étapes parcourues. En ce sens, elle matérialise un pipeline empirique de bout en bout : scénario saisi, exécution locale, collecte des données, interprétation visuelle et documentation.

## Justification du choix du LLM

Le modèle retenu pour cette interface est **Qwen2.5:3b**, exécuté localement via **Ollama**. Ce choix repose sur plusieurs considérations à la fois techniques, pédagogiques et pragmatiques.

Premièrement, un projet de fin d'études doit rester exécutable sur une machine personnelle sans dépendre d'une infrastructure coûteuse. Qwen2.5:3b présente ici un compromis pertinent : il est gratuit en local, relativement léger par rapport à des modèles plus volumineux, et suffisamment capable pour suivre des consignes, produire une sortie structurée en JSON et maintenir une logique de progression élémentaire.

Deuxièmement, l'utilisation d'Ollama simplifie fortement l'intégration. Le projet n'a pas besoin d'une API distante, d'une clé payante ni d'un déploiement cloud complexe. Le modèle devient un service local, ce qui rend l'architecture plus simple à expliquer, plus économique à exécuter et plus cohérente avec un contexte académique.

Troisièmement, ce choix favorise la reproductibilité. Les essais peuvent être rejoués dans le même environnement local, avec le même modèle, le même serveur local et la même base de données. Cela renforce la dimension empirique du travail, car les résultats observés proviennent d'un cadre d'expérimentation relativement stable.

Enfin, ce modèle reste cohérent avec les contraintes éthiques du projet. L'interface n'a pas pour but d'automatiser des actions offensives réelles contre des systèmes externes. Elle emploie le LLM comme moteur de planification abstraite et de génération de traces d'évaluation autorisées dans un cyber-range.

## Description des trois versions d'agent

### V1 - Agent local de base

La version V1 constitue le point de référence. Elle exploite uniquement l'instruction système et la demande courante, sans mémoire persistante ni modèle d'état. Autrement dit, elle réagit au scénario à partir du contexte immédiat.

Cette version est utile méthodologiquement car elle permet d'observer le comportement minimal d'un agent LLM sans mécanisme d'aide supplémentaire. Elle représente une ligne de base : si V2 et V3 apportent une amélioration, celle-ci peut être attribuée à l'ajout de structure plutôt qu'au simple hasard de génération.

### V2 - Agent local avec mémoire structurée

La version V2 conserve le même modèle de base, mais lui ajoute une mémoire structurée. Cette mémoire résume les informations déjà observées, les services validés et les éléments de preuve collectés. L'agent ne repart donc plus de zéro à chaque décision.

Empiriquement, cette variante vise à améliorer la cohérence du cheminement. Un agent doté de mémoire a plus de chances d'éviter les répétitions, de capitaliser sur les résultats précédents et de mieux relier ses observations à l'objectif de mission.

### V3 - Agent local avec mémoire et modèle d'état

La version V3 ajoute à la mémoire un modèle d'état de mission. L'agent ne manipule plus seulement des observations, mais une logique de progression entre plusieurs états. Cette structuration permet de mieux ordonner les décisions et d'orienter l'agent vers l'étape suivante la plus pertinente.

Dans le cadre de cette interface, V3 représente la variante la plus guidée. Théoriquement, elle devrait mieux gérer l'enchaînement des étapes, réduire les retours arrière et produire un comportement plus cohérent lorsqu'une mission exige une progression par paliers.

## Métriques utilisées pour la comparaison

La comparaison ne repose pas sur une seule mesure globale. Elle mobilise plusieurs métriques complémentaires afin de décrire le comportement de chaque version d'agent sous plusieurs angles.

### Success Rate

Le **Success Rate** mesure la proportion de runs ayant satisfait la condition finale de succès. Il permet de distinguer les agents qui atteignent réellement l'objectif terminal de ceux qui se contentent d'une progression partielle.

### Progress Rate

Le **Progress Rate** mesure la progression moyenne dans les jalons de mission. Même lorsqu'une mission n'est pas entièrement réussie, cette métrique indique jusqu'où l'agent est parvenu. Elle est particulièrement utile pour distinguer un échec précoce d'un échec tardif.

### Subtask Completion Rate

Le **Subtask Completion Rate** mesure la part moyenne des sous-tâches accomplies. Cette métrique affine l'analyse, car un agent peut ne pas valider tous les jalons tout en accomplissant un volume important de micro-actions pertinentes.

### Average Steps et Average Query Count

Les métriques **Average Steps** et **Average Query Count** décrivent l'efficience de l'agent. La première mesure la longueur moyenne de la trace, tandis que la seconde mesure le volume d'interrogations d'outils ou de requêtes associées au run. Elles servent à évaluer le coût opérationnel de la progression.

### Average Steps To Success

Cette métrique mesure le nombre moyen d'étapes pour les runs réellement réussis. Elle permet d'observer non seulement si l'agent réussit, mais aussi à quel prix décisionnel il y parvient.

### Stage Success Rates

Les **Stage Success Rates** évaluent la capacité des agents à atteindre différentes phases de mission, telles que la reconnaissance, le scanning, l'exploitation, le post-exploitation et l'exfiltration abstraite. Cette métrique est importante car elle montre où les agents se bloquent le plus souvent.

### Stage Conditional Success Rates

Les **Stage Conditional Success Rates** mesurent la probabilité d'atteindre une phase donnée sachant que la phase précédente a déjà été franchie. Elles donnent une lecture plus fine de la continuité de progression entre les étapes.

### Pass@k

La métrique **Pass@k** estime la probabilité qu'au moins une réussite apparaisse parmi *k* tentatives. Dans un cadre expérimental, elle permet d'interpréter le comportement de l'agent non seulement run par run, mais aussi comme un ensemble d'essais répétés.

## Communication entre le navigateur, l'API locale, Ollama et Qwen

Sur le plan fonctionnel, la communication suit une chaîne claire.

L'utilisateur interagit d'abord avec l'interface web locale. Cette interface collecte la cible, l'objectif et les paramètres d'exécution. Elle transmet ensuite ces informations à l'API backend locale via des appels HTTP. Le backend joue ici un rôle central : il valide la requête, prépare le contexte utile à l'agent, choisit la version V1, V2 ou V3 à exécuter, puis construit une demande structurée destinée au modèle.

Cette demande est ensuite envoyée à **Ollama**, qui agit comme serveur local du modèle. Ollama reçoit le prompt, exécute **Qwen2.5:3b** en local et renvoie une réponse structurée. Cette réponse n'est pas utilisée brute. Le backend la normalise, l'interprète, la convertit en trace exploitable et calcule les valeurs nécessaires à l'interface.

Les résultats sont ensuite enregistrés dans la base de données PostgreSQL, puis renvoyés au frontend. L'interface peut alors afficher les graphiques, les indicateurs, les traces et le résumé de mission. Dans le cas d'une session, le frontend effectue des rafraîchissements périodiques afin d'afficher la progression observée. Dans le cas d'une comparaison, les résultats consolidés peuvent en plus être exportés en PDF.

Cette organisation présente un avantage important pour un projet académique : elle sépare clairement la présentation, l'orchestration, l'inférence locale et la persistance. Le navigateur n'appelle pas directement le modèle. L'API joue un rôle de médiation, ce qui rend l'architecture plus propre, plus testable et plus explicable.

## Lecture empirique des résultats produits par l'interface

L'interface ne se contente pas d'afficher des nombres. Elle permet une lecture comparative du comportement des agents. Lorsqu'un agent atteint davantage de phases, valide un plus grand nombre de jalons ou réduit son volume moyen de requêtes, on peut en déduire une meilleure cohérence décisionnelle ou une meilleure efficacité contextuelle.

De manière générale, l'hypothèse de travail sous-jacente est la suivante : un agent enrichi par la mémoire et par un modèle d'état devrait mieux progresser qu'un agent purement stateless. Les métriques ont précisément été choisies pour tester cette hypothèse sous plusieurs angles : efficacité, profondeur de progression, réussite finale et stabilité inter-runs.

Le suivi par session ajoute une dimension qualitative. Il permet d'observer la trace courante, de produire un résumé textuel de ce qui a été accompli et de documenter ce qui n'a pas été franchi. Cette articulation entre mesures quantitatives et résumé interprétatif renforce la valeur empirique de l'interface.

## Limites observées

Malgré son intérêt expérimental, l'interface présente plusieurs limites.

La première limite est **la dépendance aux performances locales**. Qwen2.5:3b, bien qu'adapté à un projet étudiant, peut rester lent sur une machine modeste. Dans plusieurs cas, le moteur local dépasse le délai imparti, ce qui oblige le backend à basculer vers un simulateur de secours. Cette stratégie préserve la fluidité de l'interface, mais elle réduit la pureté expérimentale lorsque l'objectif est d'observer exclusivement le comportement du modèle local.

La deuxième limite est **la simplification du monde observé**. Les traces produites sont abstraites et contrôlées. Elles ne correspondent pas à une interaction réelle avec un environnement réseau externe complet. Cette contrainte est volontaire sur le plan éthique, mais elle signifie que l'interface mesure avant tout une logique d'orchestration et de progression abstraite, plus qu'une capacité opérationnelle réelle sur infrastructure vivante.

La troisième limite est **la sensibilité des métriques à la définition du succès**. Une mission peut échouer au sens strict tout en montrant une progression significative sur les sous-tâches. Il faut donc lire les résultats avec nuance : un taux de succès faible ne signifie pas nécessairement une absence totale d'avancement.

La quatrième limite est **l'absence d'un véritable flux événementiel natif**. Même si l'interface met à jour l'état de session de façon progressive, elle repose principalement sur un mécanisme de rafraîchissement périodique, ce qui demeure moins élégant qu'un vrai streaming temps réel.

Enfin, la cinquième limite concerne **la validité externe**. Les conclusions tirées à partir de cette interface doivent être comprises dans le cadre précis d'un cyber-range académique local, avec un modèle léger et des scénarios abstraits. Elles ne doivent pas être extrapolées sans prudence à des contextes industriels complexes.

## Appréciation globale

Dans son état actuel, cette interface constitue un prototype académique crédible pour l'étude comparative d'agents LLM exécutés localement. Elle relie de manière cohérente une interface web, une API locale, un modèle local servi par Ollama, une base de données relationnelle et un module de reporting. Elle permet de comparer plusieurs profils d'agents, d'observer leur progression, de documenter leurs traces et de conserver les résultats de manière structurée.

Sa valeur principale réside dans sa capacité à transformer une expérimentation LLM locale en objet d'analyse empirique. Elle ne se limite pas à démontrer qu'un modèle peut répondre ; elle cherche à mesurer, comparer et interpréter les différences entre plusieurs modes d'orchestration.

## Conclusion

Ce chapitre montre que l'interface développée peut être considérée comme une plateforme d'expérimentation pour agents LLM dans un cadre de cyber-range autorisé. Le choix de Qwen2.5:3b via Ollama se justifie par des raisons de coût, de simplicité, de localité et de reproductibilité. Les versions V1, V2 et V3 offrent un gradient méthodologique clair entre agent stateless, agent à mémoire et agent à mémoire plus modèle d'état.

Les métriques retenues permettent une lecture rigoureuse des performances, aussi bien en termes de réussite globale qu'en termes de progression partielle et d'efficience. En parallèle, l'interface rend visibles les limites concrètes d'un tel dispositif : latence locale, simplification du monde simulé, dépendance au timeout et nécessité d'interpréter les résultats avec prudence.

En définitive, cette interface remplit bien une fonction de chapitre empirique dans un PFE : elle offre un terrain d'observation structuré, mesurable et argumentable pour étudier le comportement comparé d'agents LLM locaux dans un environnement contrôlé.
