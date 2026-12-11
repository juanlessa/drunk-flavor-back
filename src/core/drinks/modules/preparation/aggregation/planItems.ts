import { DrinkIngredientQualifiers } from '@/core/drinks/constants/drink.constants';
import { PreparationQualifier } from '@/core/drinks/modules/preparation/entities/preparationDrink.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { getItemQualifier } from '@/core/drinks/modules/preparation/helpers/recipe.helpers';

/**
 * Items that read the same way ("to taste", "if desired") are written together. `qualifier` is the one that
 * adds words to the item: a `top_up` line needs none, the verb already says it.
 */
export type ItemGroup = { items: UsedItem[]; qualifier?: PreparationQualifier; optional: boolean };

/** How the items of an action are split into phrases. It does not depend on the language. */
export type ItemPlan = {
	groups: ItemGroup[];
	/** A single optional item after a single required one is written in the same phrase ("X and, if desired, Y"). */
	inline: boolean;
};

const getWrittenQualifier = (used: UsedItem): PreparationQualifier | undefined => {
	const qualifier = getItemQualifier(used.item);
	return qualifier === DrinkIngredientQualifiers.topUp ? undefined : qualifier;
};

/** Groups are told apart by the qualifier itself, never by its wording, so they are the same in every language. */
const groupItems = (items: UsedItem[]): ItemGroup[] => {
	const groups = new Map<string, ItemGroup>();
	for (const used of items) {
		const qualifier = getWrittenQualifier(used);
		const key = `${used.optional}|${qualifier ?? ''}`;
		const group = groups.get(key) ?? { items: [], qualifier, optional: used.optional };
		group.items.push(used);
		groups.set(key, group);
	}
	// What the drink needs comes first, then what is measured by taste, then what the drink does not need.
	// `sort` is stable, so the order of the recipe is kept within each of them.
	const rank = ({ optional, qualifier }: ItemGroup): number => (optional ? 2 : qualifier ? 1 : 0);
	return [...groups.values()].sort((a, b) => rank(a) - rank(b));
};

const isSingle = ({ items, qualifier }: ItemGroup): boolean => items.length === 1 && qualifier === undefined;

export const planItems = (items: UsedItem[]): ItemPlan => {
	const groups = groupItems(items);
	const [first, second] = groups;
	// Longer lists would read as ambiguous ("A, B and, if desired, C"), so they get a sentence of their own.
	const inline =
		groups.length === 2 &&
		first !== undefined &&
		second !== undefined &&
		isSingle(first) &&
		isSingle(second) &&
		!first.optional &&
		second.optional;
	return { groups, inline };
};

/** How many phrases (and so sentences) the items need. */
export const countPhrases = (items: UsedItem[]): number => {
	const { groups, inline } = planItems(items);
	return inline ? 1 : groups.length;
};
