import { Intensity } from '@/core/drinks/modules/preparation/types/technique.types';
import { PhysicalVessel, VesselRole } from '@/core/drinks/modules/preparation/types/vessel.types';

/** Muddles what is in a vessel: the mixing vessel by default, or the serving glass with `target: 'serving'`. */
export type MuddleAction = { type: 'muddle'; target?: VesselRole; intensity?: Intensity };

export type MuddleEvent = { type: 'muddle'; vessel: PhysicalVessel; intensity: Intensity };
