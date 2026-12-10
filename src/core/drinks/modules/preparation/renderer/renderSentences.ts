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
			group.flatMap((event) => definitionOf(event).clauses(event, context)),
			context.locale,
		),
	);
};
