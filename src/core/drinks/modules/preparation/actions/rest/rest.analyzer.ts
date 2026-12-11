import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { IssueCodes } from '@/core/drinks/modules/preparation/constants/issue.constants';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
export const analyzeRest: ActionDefinition<'rest'>['analyze'] = (action, context, actionIndex) => {
	const { vessels, emit, warn } = context;
	if (vessels[MixingVessels.servingGlass].items === 0) {
		warn(IssueCodes.restOnEmptyGlass, actionIndex);
	}
	emit({ type: 'rest', purpose: action.purpose });
};
