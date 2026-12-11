import { IceKind } from '@/core/drinks/modules/preparation/types/technique.types';
import { PhysicalVessel, VesselRole } from '@/core/drinks/modules/preparation/types/vessel.types';

/** Adds ice to a vessel. */
export type AddIceAction = { type: 'add_ice'; target: VesselRole; kind: IceKind };

export type AddIceEvent = {
	type: 'add_ice';
	vessel: PhysicalVessel;
	kind: IceKind;
	/** Ice for the serving glass, when the ice of the mixing vessel is used up: not the ice that was shaken. */
	fresh: boolean;
	/** The vessel already holds ice of another kind, and this one goes over it. */
	onTop: boolean;
};
