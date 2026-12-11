import {
	floatTechniqueValidation,
	recipeItemRefValidation,
} from '@/core/drinks/modules/preparation/schemas/fields.schemas';
import { z } from 'zod/v4';
import { FloatAction } from './float.types';
export const floatActionSchema = z.object({
	type: z.literal('float'),
	item: recipeItemRefValidation,
	technique: floatTechniqueValidation,
}) satisfies z.ZodType<FloatAction>;
