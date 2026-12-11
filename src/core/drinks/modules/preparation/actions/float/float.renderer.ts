import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { writeItems } from '@/core/drinks/modules/preparation/renderer/writeItems';
import { floatSentences } from './float.locale';
export const renderFloat: ActionDefinition<'float'>['clauses'] = (event, context) => {
	const { language, locale, narrator } = context;
	narrator.focusOn(MixingVessels.servingGlass);
	const [item = ''] = writeItems([event.item], context, 'definite');
	const over = event.iceKind ? locale.over.ice[event.iceKind] : locale.over.drink;
	return [{ text: floatSentences[language][event.technique]({ item, over }) }];
};
