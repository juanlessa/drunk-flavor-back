import { ICommentsRepository } from '@/core/engagement/repositories/IComments.repository';
import { CommentsRepositoryInMemory } from '@/core/engagement/repositories/inMemory/Comments.repository';
import { Actor } from '@/shared/accessControl/actor.types';
import { Roles } from '@/shared/accessControl/roles';
import { ForbiddenError, NotFoundError } from '@/shared/error/error.lib';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { DeleteCommentService } from './DeleteComment.service';

let commentsRepository: ICommentsRepository;
let service: DeleteCommentService;
const ownerId = new Types.ObjectId().toString();
const drinkId = new Types.ObjectId().toString();
const owner: Actor = { id: ownerId, role: Roles.member };
const admin: Actor = { id: new Types.ObjectId().toString(), role: Roles.admin };
const foreignMember: Actor = { id: new Types.ObjectId().toString(), role: Roles.member };

describe('Delete Comment', () => {
	beforeEach(() => {
		commentsRepository = new CommentsRepositoryInMemory();
		service = new DeleteCommentService(commentsRepository);
	});

	it('allows an owner to delete its comment', async () => {
		const created = await commentsRepository.create({ drinkId, userId: ownerId, content: 'a' });
		await service.execute({ id: created.id, actor: owner });
		expect(await commentsRepository.findById(created.id)).toBeNull();
	});

	it('allows an Admin to delete a foreign comment', async () => {
		const created = await commentsRepository.create({ drinkId, userId: ownerId, content: 'a' });
		await service.execute({ id: created.id, actor: admin });
		expect(await commentsRepository.findById(created.id)).toBeNull();
	});

	it('forbids a non-owner from deleting a foreign comment', async () => {
		const created = await commentsRepository.create({ drinkId, userId: ownerId, content: 'a' });
		await expect(service.execute({ id: created.id, actor: foreignMember })).rejects.toBeInstanceOf(ForbiddenError);
	});

	it('rejects a nonexistent comment', async () => {
		await expect(service.execute({ id: new Types.ObjectId().toString(), actor: owner })).rejects.toBeInstanceOf(
			NotFoundError,
		);
	});
});
