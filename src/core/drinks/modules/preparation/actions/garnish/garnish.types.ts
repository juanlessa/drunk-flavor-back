import { RecipeItemRef } from '@/core/drinks/modules/preparation/entities/recipeItemRef.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { GarnishStyle } from '@/core/drinks/modules/preparation/types/technique.types';

/** Finishes the drink with garnishes, in a given style. */
export type GarnishAction = { type: 'garnish'; items: RecipeItemRef[]; style?: GarnishStyle };

/** Garnishes put on the drink in the same style. */
export type GarnishGroup = { style?: GarnishStyle; items: UsedItem[] };
/** Garnishes in more than one group are written in a sentence together (see `isGarnishWithStyle`). */
export type GarnishEvent = { type: 'garnish'; groups: GarnishGroup[] };
