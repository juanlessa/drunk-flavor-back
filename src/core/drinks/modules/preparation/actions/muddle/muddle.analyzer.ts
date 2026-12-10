import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { IssueCodes } from '@/core/drinks/modules/preparation/constants/issue.constants';
import { Intensities } from '@/core/drinks/modules/preparation/constants/technique.constants';
import {
	MixingVessels,
	MuddleSafeGlasses,
	VesselRoles,
} from '@/core/drinks/modules/preparation/constants/vessel.constants';
import { ServingGlass } from '@/core/drinks/modules/preparation/types/vessel.types';

const isMuddleSafe = (glass: ServingGlass): boolean => (MuddleSafeGlasses as readonly ServingGlass[]).includes(glass);

export const analyzeMuddle: ActionDefinition<'muddle'>['analyze'] = (action, context, actionIndex) => {
	const { plan, vessels, emit, error, warn, resolveVessel } = context;
	const vessel = resolveVessel(action.target ?? VesselRoles.mixing);

	if (vessel === MixingVessels.servingGlass && !isMuddleSafe(plan.servingGlass)) {
		error(IssueCodes.muddleUnsafeGlass, actionIndex);
	}

	if (vessels[vessel].items === 0) {
		error(IssueCodes.nothingToMuddle, actionIndex);
	}

	if (vessels[vessel].ice) {
		warn(IssueCodes.muddleWithIce, actionIndex);
	}

	emit({ type: 'muddle', vessel, intensity: action.intensity ?? Intensities.normal });
};
