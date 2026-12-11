import {
	GarnishStyles,
	GlassPreparationModes,
	IceKinds,
	Intensities,
	FloatTechniques,
	RecipeLists,
	RestPurposes,
	RimCoverages,
	StirDirections,
	StrainKinds,
	UnitDisplays,
} from '@/core/drinks/modules/preparation/constants/technique.constants';

export type IceKind = (typeof IceKinds)[keyof typeof IceKinds];
export type Intensity = (typeof Intensities)[keyof typeof Intensities];
export type StrainKind = (typeof StrainKinds)[keyof typeof StrainKinds];
export type GarnishStyle = (typeof GarnishStyles)[keyof typeof GarnishStyles];
export type GlassPreparationMode = (typeof GlassPreparationModes)[keyof typeof GlassPreparationModes];
export type RimCoverage = (typeof RimCoverages)[keyof typeof RimCoverages];
export type RecipeList = (typeof RecipeLists)[keyof typeof RecipeLists];
export type UnitDisplay = (typeof UnitDisplays)[keyof typeof UnitDisplays];
export type StirDirection = (typeof StirDirections)[keyof typeof StirDirections];
export type FloatTechnique = (typeof FloatTechniques)[keyof typeof FloatTechniques];
export type RestPurpose = (typeof RestPurposes)[keyof typeof RestPurposes];
