import { PreparationEvent } from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';

/** Tells whether `next` reads better in the same sentence as `previous`, which comes right before it. */
export type JoinRule = (previous: PreparationEvent, next: PreparationEvent) => boolean;

/**
 * The events of different types that are written in one sentence. A rule only looks at the events, never at
 * the language: how the clauses are joined is up to each locale.
 */
export const joinRules: JoinRule[] = [];
