import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { toSentence } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { writeItems } from '@/core/drinks/modules/preparation/renderer/writeItems';
import { topSentences } from './top.locale';

export const renderTop: ActionDefinition<'top'>['render'] = (event, context) => {
	context.narrator.focusOn(MixingVessels.servingGlass);
	const [phrase = ''] = writeItems([event.item], context, 'definite');
	return toSentence(topSentences[context.language](phrase));
};
