import { CreateComment } from '@/core/engagement/dtos/comment.dtos';
import { Types } from 'mongoose';

export const createCommentFactory = (comment?: Partial<CreateComment>): CreateComment => ({
	drinkId: comment?.drinkId ?? new Types.ObjectId().toString(),
	userId: comment?.userId ?? new Types.ObjectId().toString(),
	content: comment?.content ?? 'I swapped the lime for tahiti and it turned out great',
});
