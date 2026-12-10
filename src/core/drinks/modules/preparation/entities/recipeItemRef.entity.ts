import { RecipeList, UnitDisplay } from '@/core/drinks/modules/preparation/types/technique.types';

/** Points at one recipe line: the ingredient plus the unit it is measured in, in one of the drink's lists. */
export type RecipeItemRef = {
	list: RecipeList;
	ingredientId: string;
	unitId?: string;
	/**
	 * Whether the text names the item through its unit ("os gomos de limão") or by name alone ("o limão").
	 * Defaults to `auto`: units that count things are named, measures are not. `show` on a line with no
	 * unit is reported as a warning, and the item is written by name.
	 */
	unitDisplay?: UnitDisplay;
};
