import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { analyzePlace } from './place.analyzer';
import { renderPlace } from './place.renderer';
export type { PlaceAction, PlaceEvent } from './place.types';
export const placeDefinition: ActionDefinition<'place'> = {
	type: 'place',
	analyze: analyzePlace,
	clauses: renderPlace,
};
