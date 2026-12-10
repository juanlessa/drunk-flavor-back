import { CommentStatuses } from '@/core/engagement/entities/comment.entity';
import { ICommentsRepository } from '@/core/engagement/repositories/IComments.repository';
import { CommentsRepositoryInMemory } from '@/core/engagement/repositories/inMemory/Comments.repository';
import { NotFoundError } from '@/shared/error/error.lib';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { GetCommentService } from './GetComment.service';

let commentsRepository: ICommentsRepository;
let service: GetCommentService;
const drinkId = new Types.ObjectId().toString();
const userId = new Types.ObjectId().toString();

describe('Get Comment', () => {
	beforeEach(() => {
		commentsRepository = new CommentsRepositoryInMemory();
		service = new GetCommentService(commentsRepository);
	});

	it('returns a visible comment', async () => {
		const created = await commentsRepository.create({ drinkId, userId, content: 'hi' });
		const found = await service.execute({ id: created.id });
		expect(found.id).toBe(created.id);
	});

	it.each([CommentStatuses.hidden, CommentStatuses.flagged])('treats a %s comment as missing', async (status) => {
		const created = await commentsRepository.create({ drinkId, userId, content: 'hi' });
		await commentsRepository.updateStatus({ id: created.id, status });
		await expect(service.execute({ id: created.id })).rejects.toBeInstanceOf(NotFoundError);
	});

	it('rejects a nonexistent comment', async () => {
		await expect(service.execute({ id: new Types.ObjectId().toString() })).rejects.toBeInstanceOf(NotFoundError);
	});
});
