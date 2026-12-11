import { RecipeItemRef } from '@/core/drinks/modules/preparation/entities/recipeItemRef.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
/** Sets an item whole on top of the serving glass or of its contents (half a fruit, a slice). */
export type PlaceAction = { type: 'place'; item: RecipeItemRef };
export type PlaceEvent = { type: 'place'; item: UsedItem };
