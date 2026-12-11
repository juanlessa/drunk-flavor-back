import { restPurposeValidation } from '@/core/drinks/modules/preparation/schemas/fields.schemas';
import { z } from 'zod/v4';
import { RestAction } from './rest.types';
export const restActionSchema = z.object({
	type: z.literal('rest'),
	purpose: restPurposeValidation,
}) satisfies z.ZodType<RestAction>;
