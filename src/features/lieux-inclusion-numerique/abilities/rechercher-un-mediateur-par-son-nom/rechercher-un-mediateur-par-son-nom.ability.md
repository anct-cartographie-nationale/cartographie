# Fonctionnalité: Rechercher un médiateur numérique par son nom

> La recherche interroge directement l'API des lieux d'inclusion numérique,
> qui renvoie les médiateurs dont le nom correspond et le lieu où ils
> exercent.

## Règle: La recherche transmet le nom saisi à l'API, sans autre traitement

### Scénario: Le nom saisi est transmis tel quel

* Étant donné que l'API connaît la médiatrice "Jeanne Martin", qui exerce à "Médiathèque de Bourges"
* Quand je recherche les médiateurs nommés " jeanne MARTIN"
* Alors l'API a reçu le nom " jeanne MARTIN"
* Et la recherche de médiateurs propose "Jeanne Martin", à "Médiathèque de Bourges"
