import { FavoritesRepositoryInMemory } from '@/core/engagement/repositories/inMemory/Favorites.repository';
import { Actor } from '@/shared/accessControl/actor.types';
import { Roles } from '@/shared/accessControl/roles';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { ListMyFavoriteDrinkIdsService } from './ListMyFavoriteDrinkIds.service';

let favoritesRepository: FavoritesRepositoryInMemory;
let service: ListMyFavoriteDrinkIdsService;
const actor: Actor = { id: new Types.ObjectId().toString(), role: Roles.member };

describe('List My Favorite Drink Ids', () => {
	beforeEach(() => {
		favoritesRepository = new FavoritesRepositoryInMemory();
		service = new ListMyFavoriteDrinkIdsService(favoritesRepository);
	});

	it('lists only the drink ids the actor saved', async () => {
		const mine = new Types.ObjectId().toString();
		await favoritesRepository.add({ drinkId: mine, userId: actor.id });
		await favoritesRepository.add({
			drinkId: new Types.ObjectId().toString(),
			userId: new Types.ObjectId().toString(),
		});

		await expect(service.execute({ actor })).resolves.toEqual({ drinkIds: [mine] });
	});
});
