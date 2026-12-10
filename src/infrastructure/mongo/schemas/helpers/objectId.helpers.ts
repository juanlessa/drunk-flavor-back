import { z } from 'zod/v4';
import { Types } from 'mongoose';
import { LocaleKey } from '@/shared/types/locale.types';

type ObjectIdSchemaMessages = {
	required: LocaleKey;
	invalid: LocaleKey;
};

/**
 * Creates a Zod schema to validate MongoDB Types.ObjectId strings with custom error messages.
 *
 * @param messages - Object containing custom error messages for validation.
 * @param messages.required - Message shown when the field is required but missing.
 * @param messages.invalid - Message shown when the field is not a valid Types.ObjectId.
 *
 * @returns A Zod string schema that validates Types.ObjectId strings.
 */
export const getObjectIdSchema = ({ required, invalid }: ObjectIdSchemaMessages) => {
	return z.string({ error: required }).refine((val) => Types.ObjectId.isValid(val), {
		message: invalid,
	});
};
