import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { GlassPreparationModes } from '@/core/drinks/modules/preparation/constants/technique.constants';
import { MixingVessels } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { prepareGlassSentences } from './prepareGlass.locale';

export const renderPrepareGlass: ActionDefinition<'prepare_glass'>['clauses'] = (
	event,
	{ language, narrator, formatItem },
) => {
	const sentences = prepareGlassSentences[language];
	const servingGlass = MixingVessels.servingGlass;
	switch (event.mode) {
		case GlassPreparationModes.chill:
			return [{ text: sentences.chill(narrator.mention(servingGlass, 'the')) }];
		case GlassPreparationModes.warm:
			return [{ text: sentences.warm(narrator.mention(servingGlass, 'the')) }];
		case GlassPreparationModes.rinse:
			return [
				{
					text: sentences.rinse(
						(form) => narrator.mention(servingGlass, form),
						formatItem(event.item, 'definite'),
					),
				},
			];
		case GlassPreparationModes.rim:
			return [
				{
					text: sentences.rim({
						glass: (form) => narrator.mention(servingGlass, form),
						item: formatItem(event.item, 'definite'),
						half: event.half,
					}),
				},
			];
	}
};
