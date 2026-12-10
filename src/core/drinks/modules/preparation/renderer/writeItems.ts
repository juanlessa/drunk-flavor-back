import { DrinkIngredientQualifiers } from '@/core/drinks/constants/drink.constants';
import { PreparationQualifier } from '@/core/drinks/modules/preparation/entities/preparationDrink.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { getItemQualifier } from '@/core/drinks/modules/preparation/helpers/recipe.helpers';
import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { ArticleKind } from '@/core/drinks/modules/preparation/locale/types';
import { RenderContext } from './renderContext';

/**
 * Items that read the same way ("to taste", "if desired") are written together. `qualifier` is the one that
 * adds words to the item: a `top_up` line needs none, the verb already says it. Groups are told apart by the
 * qualifier itself, never by its wording, so they are the same in every language.
 */
type ItemGroup = { items: string[]; qualifier?: PreparationQualifier; optional: boolean };

const getWrittenQualifier = (used: UsedItem): PreparationQualifier | undefined => {
	const qualifier = getItemQualifier(used.item);
	return qualifier === DrinkIngredientQualifiers.topUp ? undefined : qualifier;
};

const groupItems = (items: UsedItem[], { formatItem }: RenderContext, kind: ArticleKind): ItemGroup[] => {
	const groups = new Map<string, ItemGroup>();
	for (const used of items) {
		const qualifier = getWrittenQualifier(used);
		const key = `${used.optional}|${qualifier ?? ''}`;
		const group = groups.get(key) ?? { items: [], qualifier, optional: used.optional };
		group.items.push(formatItem(used, kind));
		groups.set(key, group);
	}
	// What the drink needs comes first, then what is measured by taste, then what the drink does not need.
	// `sort` is stable, so the order of the recipe is kept within each of them.
	const rank = ({ optional, qualifier }: ItemGroup): number => (optional ? 2 : qualifier ? 1 : 0);
	return [...groups.values()].sort((a, b) => rank(a) - rank(b));
};

/**
 * Writes what an action takes from the recipe, as one phrase per sentence it needs ("vodka and lime juice",
 * "simple syrup to taste", "a pinch of salt, if desired"). The action adds its verb to each phrase.
 *
 * An optional item stands on its own, except when it is the only one and follows a single required item:
 * "white rum and, if desired, lime juice". Longer lists would read as ambiguous, so they get a sentence.
 */
export const writeItems = (items: UsedItem[], context: RenderContext, kind: ArticleKind): string[] => {
	const { locale } = context;
	const groups = groupItems(items, context, kind);
	const [first, second, ...rest] = groups;

	const isSingle = (group: ItemGroup | undefined): group is ItemGroup =>
		group !== undefined && group.items.length === 1 && group.qualifier === undefined;
	if (rest.length === 0 && isSingle(first) && isSingle(second) && !first.optional && second.optional) {
		return [`${first.items[0]} ${locale.and}, ${locale.ifDesired}, ${second.items[0]}`];
	}

	return groups.map(({ items: written, qualifier, optional }) => {
		const phrase = words(locale.list(written), qualifier && locale.qualifiers[qualifier]);
		return optional ? `${phrase}, ${locale.ifDesired}` : phrase;
	});
};
