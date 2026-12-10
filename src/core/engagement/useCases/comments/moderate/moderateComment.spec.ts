import { CommentStatuses } from '@/core/engagement/entities/comment.entity';
import { ICommentsRepository } from '@/core/engagement/repositories/IComments.repository';
import { CommentsRepositoryInMemory } from '@/core/engagement/repositories/inMemory/Comments.repository';
import { Actor } from '@/shared/accessControl/actor.types';
import { Roles } from '@/shared/accessControl/roles';
import { ForbiddenError, NotFoundError } from '@/shared/error/error.lib';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { ModerateCommentService } from './ModerateComment.service';

let commentsRepository: ICommentsRepository;
let service: ModerateCommentService;
const ownerId = new Types.ObjectId().toString();
const drinkId = new Types.ObjectId().toString();
const admin: Actor = { id: new Types.ObjectId().toString(), role: Roles.admin };
const member: Actor = { id: new Types.ObjectId().toString(), role: Roles.member };

describe('Moderate Comment', () => {
	beforeEach(() => {
		commentsRepository = new CommentsRepositoryInMemory();
		service = new ModerateCommentService(commentsRepository);
	});

	it('allows an Admin to change only status', async () => {
		const created = await commentsRepository.create({ drinkId, userId: ownerId, content: 'a' });
		await service.execute({ id: created.id, status: CommentStatuses.hidden, actor: admin });
		const updated = await commentsRepository.findById(created.id);
		expect(updated?.status).toBe(CommentStatuses.hidden);
		expect(updated?.content).toBe('a');
	});

	it('forbids a non-admin from moderating', async () => {
		const created = await commentsRepository.create({ drinkId, userId: member.id, content: 'a' });
		await expect(
			service.execute({ id: created.id, status: CommentStatuses.hidden, actor: member }),
		).rejects.toBeInstanceOf(ForbiddenError);
	});

	it('rejects a nonexistent comment', async () => {
		await expect(
			service.execute({ id: new Types.ObjectId().toString(), status: CommentStatuses.hidden, actor: admin }),
		).rejects.toBeInstanceOf(NotFoundError);
	});
});
