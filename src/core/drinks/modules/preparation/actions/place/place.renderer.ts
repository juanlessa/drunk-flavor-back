import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { placeSentences } from './place.locale';
export const renderPlace: ActionDefinition<'place'>['clauses'] = (event, { language, formatItem, narrator }) => {
	narrator.focusOn(MixingVessels.servingGlass);
	return [{ text: placeSentences[language](formatItem(event.item, 'indefinite')) }];
};
