import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { isGarnishWithStyle } from './garnish.helpers';
import { garnishSentences, garnishWith } from './garnish.locale';
import { GarnishGroup } from './garnish.types';

export const renderGarnish: ActionDefinition<'garnish'>['clauses'] = (event, { language, locale, formatItem }) => {
	const write = ({ items }: GarnishGroup): string => locale.list(items.map((item) => formatItem(item, 'indefinite')));

	if (event.groups.every(({ style }) => isGarnishWithStyle(style))) {
		const { sentence, placement } = garnishWith[language];
		const parts = event.groups.map((group) => words(write(group), placement(group.style)));
		return [{ text: sentence(locale.list(parts)) }];
	}
	return event.groups.map((group, index) => ({
		text: garnishSentences[language]({ style: group.style, items: write(group) }),
		...(index > 0 && { breaksSentence: true }),
	}));
};

/** Garnishes of neighbouring groups with the same style become one group. */
const coalesce = (groups: GarnishGroup[]): GarnishGroup[] =>
	groups.reduce<GarnishGroup[]>((merged, group) => {
		const last = merged[merged.length - 1];
		if (last && last.style === group.style)
			merged[merged.length - 1] = { ...last, items: [...last.items, ...group.items] };
		else merged.push(group);
		return merged;
	}, []);

/**
 * Two garnish actions in a row read better as one sentence when they share a style, or when both only differ
 * in where the garnish goes ("Garnish with a wedge on the rim and a sprig of mint").
 */
export const mergeGarnish: NonNullable<ActionDefinition<'garnish'>['merge']> = (previous, next) => {
	const groups = [...previous.groups, ...next.groups];
	const sameStyle = groups.every(({ style }) => style === groups[0]?.style);
	const sameFamily = groups.every(({ style }) => isGarnishWithStyle(style));
	return sameStyle || sameFamily ? { ...previous, groups: coalesce(groups) } : undefined;
};
