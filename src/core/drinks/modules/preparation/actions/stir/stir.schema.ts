import {
	durationValidation,
	intensityValidation,
	stirDirectionValidation,
	vesselRoleValidation,
} from '@/core/drinks/modules/preparation/schemas/fields.schemas';
import { z } from 'zod/v4';
import { StirAction } from './stir.types';

export const stirActionSchema = z.object({
	type: z.literal('stir'),
	target: vesselRoleValidation.optional(),
	intensity: intensityValidation.optional(),
	direction: stirDirectionValidation.optional(),
	seconds: durationValidation.optional(),
	revolutions: durationValidation.optional(),
}) satisfies z.ZodType<StirAction>;
