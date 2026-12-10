import { resolveFavoritesRepository } from '@/core/engagement/infra/mongo/container';
import { Types } from 'mongoose';

export const createFavoriteRecord = async (options?: { drinkId?: string; userId?: string }) => {
	const favorite = await resolveFavoritesRepository().add({
		drinkId: options?.drinkId ?? new Types.ObjectId().toString(),
		userId: options?.userId ?? new Types.ObjectId().toString(),
	});
	return { favorite, id: favorite.id };
};
