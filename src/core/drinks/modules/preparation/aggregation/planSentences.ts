import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { actionDefinitions } from '@/core/drinks/modules/preparation/actions';
import { PreparationActionType } from '@/core/drinks/modules/preparation/entities/preparationAction.entity';
import { PreparationEvent } from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';
import { JoinRule, joinRules } from './joinRules';

/** The definition of the action an event belongs to. */
export const definitionOf = (event: PreparationEvent) =>
	actionDefinitions[event.type] as ActionDefinition<PreparationActionType>;

/**
 * Folds consecutive events of the same type that read better as one ("add A", "add B" -> "add A and B").
 * Which events can be folded, and how, is decided by the action itself.
 */
const mergeEvents = (events: PreparationEvent[]): PreparationEvent[] =>
	events.reduce<PreparationEvent[]>((merged, event) => {
		const previous = merged[merged.length - 1];
		const folded = previous?.type === event.type ? definitionOf(event).merge?.(previous, event) : undefined;
		if (folded) merged[merged.length - 1] = folded;
		else merged.push(event);
		return merged;
	}, []);

/** A sentence with more than two actions is hard to follow. */
const MAX_EVENTS_PER_SENTENCE = 2;

/** Text written by the author, and the wait before serving, are sentences of their own: nothing is joined to them. */
const isJoinable = (event: PreparationEvent): boolean => event.type !== 'custom' && event.type !== 'rest';

/**
 * Decides which events share a sentence. Each group is written as one sentence (or more, when an action needs
 * them). The order of the events never changes. It does not depend on the language.
 */
export const planSentences = (events: PreparationEvent[], rules: JoinRule[] = joinRules): PreparationEvent[][] =>
	mergeEvents(events).reduce<PreparationEvent[][]>((groups, event) => {
		const group = groups[groups.length - 1];
		const previous = group?.[group.length - 1];
		const joins =
			group !== undefined &&
			group.length < MAX_EVENTS_PER_SENTENCE &&
			previous !== undefined &&
			isJoinable(previous) &&
			isJoinable(event) &&
			rules.some((rule) => rule(previous, event));
		if (joins) group.push(event);
		else groups.push([event]);
		return groups;
	}, []);
