import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { analyzeRest } from './rest.analyzer';
import { renderRest } from './rest.renderer';
export type { RestAction, RestEvent } from './rest.types';
export const restDefinition: ActionDefinition<'rest'> = {
	type: 'rest',
	analyze: analyzeRest,
	clauses: renderRest,
};
