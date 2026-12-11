import { MixingVessels, VesselRoles } from '@/core/drinks/modules/preparation/constants/vessel.constants';
import {
	PreparationEvent,
	PreparationEventOf,
} from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';
import { countPhrases } from './planItems';

/** Tells whether `next` reads better in the same sentence as `previous`, which comes right before it. */
export type JoinRule = (previous: PreparationEvent, next: PreparationEvent) => boolean;

/** An add that needs a sentence for its optional items is not followed by anything in that sentence. */
const isWrittenInOneSentence = ({ items }: PreparationEventOf<'add'>): boolean => countPhrases(items) === 1;

/** "In a shaker, add vodka and lime juice, then add ice cubes." */
const addThenIce: JoinRule = (previous, next) =>
	previous.type === 'add' &&
	next.type === 'add_ice' &&
	previous.vessel === next.vessel &&
	isWrittenInOneSentence(previous);

/** "In a mug, add ice cubes, then add vodka and lime juice." */
const iceThenAdd: JoinRule = (previous, next) =>
	previous.type === 'add_ice' &&
	next.type === 'add' &&
	previous.vessel === next.vessel &&
	isWrittenInOneSentence(next);

/** "Top up with ginger beer, then stir gently." Topping up always happens in the serving glass. */
const topThenStir: JoinRule = (previous, next) =>
	previous.type === 'top' && next.type === 'stir' && next.vessel === MixingVessels.servingGlass;

/** "Rim the glass, then add fresh ice cubes." The ice goes to the glass that was just prepared. */
const glassThenIce: JoinRule = (previous, next) =>
	previous.type === 'prepare_glass' && next.type === 'add_ice' && next.vessel === MixingVessels.servingGlass;

/** "In a rocks glass, add fresh ice cubes, then strain the mixture over the ice." */
const iceThenStrain: JoinRule = (previous, next) =>
	previous.type === 'add_ice' &&
	previous.vessel === MixingVessels.servingGlass &&
	next.type === 'strain' &&
	next.destination === VesselRoles.serving &&
	next.overIce;

/** "Shake vigorously for 15 seconds, then strain the mixture into a martini glass." */
const shakeThenStrain: JoinRule = (previous, next) => previous.type === 'shake' && next.type === 'strain';

/**
 * The events of different types that are written in one sentence. A rule only looks at the events, never at
 * the language: how the clauses are joined is up to each locale. Events of the same type are folded by the
 * action itself (`merge`); the garnishes that share a verb are one of those.
 */
export const joinRules: JoinRule[] = [
	addThenIce,
	iceThenAdd,
	topThenStir,
	glassThenIce,
	iceThenStrain,
	shakeThenStrain,
];
