import { planSentences } from '@/core/drinks/modules/preparation/aggregation/planSentences';
import { definitionOf } from '@/core/drinks/modules/preparation/aggregation/planSentences';
import { PreparationEvent } from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';
import { PreparationPlan } from '@/core/drinks/modules/preparation/entities/preparationPlan.entity';
import { Language } from '@/core/drinks/types/translations';
import { composeSentences } from './composeSentences';
import { createRenderContext } from './renderContext';

/** Writes the events of a plan as sentences, one per entry, in one language. */
export const renderSentences = (events: PreparationEvent[], plan: PreparationPlan, language: Language): string[] => {
	const context = createRenderContext(plan, language);
	return planSentences(events).flatMap((group) =>
		// The clauses are written in order, because writing one can change what the next one names.
		composeSentences(
			group.flatMap((event, index) => {
				// What the previous event of the sentence was about is what this one is about, unless it says otherwise.
				const previous = group[index - 1];
				const focus = previous && definitionOf(previous).focusAfter?.(previous);
				if (focus) context.narrator.focusOn(focus);
				return definitionOf(event).clauses(event, context);
			}),
			context.locale,
		),
	);
};
