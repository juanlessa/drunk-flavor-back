import { RecipeItemRef } from '@/core/drinks/modules/preparation/entities/recipeItemRef.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { FloatTechnique, IceKind } from '@/core/drinks/modules/preparation/types/technique.types';
/**
 * Pours an ingredient onto the serving glass without mixing it in: as a layer that sinks or floats ("layer") or as
 * a thin stream over what is already there ("drizzle").
 */
export type FloatAction = { type: 'float'; item: RecipeItemRef; technique: FloatTechnique };
export type FloatEvent = {
	type: 'float';
	item: UsedItem;
	technique: FloatTechnique;
	/** The ice the glass holds when the item is poured, so the text can say it goes over it. */
	iceKind?: IceKind;
};
