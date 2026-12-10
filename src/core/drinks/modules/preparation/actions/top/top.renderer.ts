import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { writeItems } from '@/core/drinks/modules/preparation/renderer/writeItems';
import { topSentences } from './top.locale';

export const renderTop: ActionDefinition<'top'>['clauses'] = (event, context) => {
	context.narrator.focusOn(MixingVessels.servingGlass);
	const [phrase = ''] = writeItems([event.item], context, 'definite');
	return [{ text: topSentences[context.language](phrase) }];
};
