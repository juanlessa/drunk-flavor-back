import { recipeItemRefValidation } from '@/core/drinks/modules/preparation/schemas/fields.schemas';
import { z } from 'zod/v4';
import { PlaceAction } from './place.types';
export const placeActionSchema = z.object({
	type: z.literal('place'),
	item: recipeItemRefValidation,
}) satisfies z.ZodType<PlaceAction>;
