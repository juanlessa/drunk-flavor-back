import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { analyzePrepareGlass } from './prepareGlass.analyzer';
import { renderPrepareGlass } from './prepareGlass.renderer';

export type { PrepareGlassAction, PrepareGlassEvent } from './prepareGlass.types';

export const prepareGlassDefinition: ActionDefinition<'prepare_glass'> = {
	type: 'prepare_glass',
	analyze: analyzePrepareGlass,
	clauses: renderPrepareGlass,
	focusAfter: () => MixingVessels.servingGlass,
};
