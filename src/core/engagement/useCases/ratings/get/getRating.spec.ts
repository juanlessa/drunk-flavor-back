import { IRatingsRepository } from '@/core/engagement/repositories/IRatings.repository';
import { RatingsRepositoryInMemory } from '@/core/engagement/repositories/inMemory/Ratings.repository';
import { NotFoundError } from '@/shared/error/error.lib';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { GetRatingService } from './GetRating.service';

let ratingsRepository: IRatingsRepository;
let service: GetRatingService;

describe('Get Rating', () => {
	beforeEach(() => {
		ratingsRepository = new RatingsRepositoryInMemory();
		service = new GetRatingService(ratingsRepository);
	});

	it('returns a stored rating', async () => {
		const created = await ratingsRepository.create({
			drinkId: new Types.ObjectId().toString(),
			userId: new Types.ObjectId().toString(),
			value: 4,
		});
		const found = await service.execute({ id: created.id });
		expect(found.id).toBe(created.id);
	});

	it('rejects a nonexistent rating', async () => {
		await expect(service.execute({ id: new Types.ObjectId().toString() })).rejects.toBeInstanceOf(NotFoundError);
	});
});
