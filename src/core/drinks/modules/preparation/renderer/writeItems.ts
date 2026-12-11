import { planItems } from '@/core/drinks/modules/preparation/aggregation/planItems';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { ArticleKind } from '@/core/drinks/modules/preparation/locale/types';
import { RenderContext } from './renderContext';

/**
 * Writes what an action takes from the recipe, as one phrase per sentence it needs ("vodka and lime juice",
 * "simple syrup to taste", "a pinch of salt, if desired"). The action adds its verb to each phrase.
 *
 * Which items go together, and whether an optional one shares the phrase of a required one, is decided by
 * `planItems`; this only writes it in the language of the context.
 */
export const writeItems = (items: UsedItem[], context: RenderContext, kind: ArticleKind): string[] => {
	const { locale, formatItem } = context;
	const { groups, inline } = planItems(items);
	const write = (group: (typeof groups)[number]): string =>
		locale.list(group.items.map((used) => formatItem(used, kind)));

	const [first, second] = groups;
	if (inline && first && second) {
		return [`${write(first)} ${locale.and}, ${locale.ifDesired}, ${write(second)}`];
	}

	return groups.map((group) => {
		const phrase = words(write(group), group.qualifier && locale.qualifiers[group.qualifier]);
		return group.optional ? `${phrase}, ${locale.ifDesired}` : phrase;
	});
};
