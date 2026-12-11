import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { analyzeFloat } from './float.analyzer';
import { renderFloat } from './float.renderer';
export type { FloatAction, FloatEvent } from './float.types';
export const floatDefinition: ActionDefinition<'float'> = {
	type: 'float',
	analyze: analyzeFloat,
	clauses: renderFloat,
};
