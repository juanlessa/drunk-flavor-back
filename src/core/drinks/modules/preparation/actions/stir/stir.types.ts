import { Intensity, StirDirection } from '@/core/drinks/modules/preparation/types/technique.types';
import { PhysicalVessel, VesselRole } from '@/core/drinks/modules/preparation/types/vessel.types';

/** Stirs what is in a vessel, for a time or a number of revolutions. */
export type StirAction = {
	type: 'stir';
	/** Where the stir happens. Defaults to the mixing vessel; `serving` stirs the drink in the glass after topping up. */
	target?: VesselRole;
	intensity?: Intensity;
	direction?: StirDirection;
	seconds?: number;
	revolutions?: number;
};

export type StirEvent = {
	type: 'stir';
	vessel: PhysicalVessel;
	intensity: Intensity;
	direction?: StirDirection;
	seconds?: number;
	revolutions?: number;
};
