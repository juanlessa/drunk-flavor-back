import { PreparationRecipeItem } from './preparationDrink.entity';

/**
 * A recipe line used by an action, plus how the action wants it written. `optional` is true for an ingredient
 * the drink does not need; garnishes are optional by nature and never marked.
 */
export type UsedItem = { item: PreparationRecipeItem; withUnit: boolean; optional: boolean };
