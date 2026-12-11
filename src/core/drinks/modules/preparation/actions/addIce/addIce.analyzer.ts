import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { IssueCodes } from '@/core/drinks/modules/preparation/constants/issue.constants';
import { MixingVessels, VesselRoles } from '@/core/drinks/modules/preparation/constants/vessel.constants';

export const analyzeAddIce: ActionDefinition<'add_ice'>['analyze'] = (action, context, actionIndex) => {
	const { plan, vessels, emit, warn, resolveVessel } = context;
	const vessel = resolveVessel(action.target);
	const state = vessels[vessel];

	// Ice of another kind goes over the ice that is there ("crushed ice on top"); the same kind is a repetition.
	const onTop = state.ice && state.iceKind !== action.kind;
	if (state.ice && !onTop) {
		warn(IssueCodes.iceAlreadyPresent, actionIndex);
	}

	// The ice of the serving glass is not the ice that was shaken, whenever the plan shakes with ice at all.
	const mixingHasIce = plan.actions.some((other) => other.type === 'add_ice' && other.target === VesselRoles.mixing);
	const fresh =
		!onTop &&
		vessel === MixingVessels.servingGlass &&
		plan.mixingVessel !== MixingVessels.servingGlass &&
		mixingHasIce;

	state.ice = true;
	state.iceKind = action.kind;
	emit({ type: 'add_ice', vessel, kind: action.kind, fresh, onTop });
};
