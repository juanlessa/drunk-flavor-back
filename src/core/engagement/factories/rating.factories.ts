import { CreateRating } from '@/core/engagement/dtos/rating.dtos';
import { Types } from 'mongoose';

export const createRatingFactory = (rating?: Partial<CreateRating>): CreateRating => ({
	drinkId: rating?.drinkId ?? new Types.ObjectId().toString(),
	userId: rating?.userId ?? new Types.ObjectId().toString(),
	value: rating?.value ?? 4,
});
