import { HTTP_STATUS } from '@/shared/constants/http.constants';
import { ErrorResponse } from '@/shared/error/error.dtos';
import { logger } from '@/shared/providers/logger';
import { mongo } from 'mongoose';

// The class comes from the driver Mongoose itself uses, so errors it throws are always `instanceof` it.
type MongoError = InstanceType<typeof mongo.MongoError>;

export const instanceOfMongoError = (error: unknown): error is MongoError => error instanceof mongo.MongoError;

export const handleMongoError = (error: MongoError): ErrorResponse => {
	logger.error({ err: error }, `mongo.handleMongoError(${error.name}): ${error.code} - ${error.message}`);

	return {
		statusCode: HTTP_STATUS.internal_server_error,
		localeKey: 'apiResponses.internalServerError',
	};
};
