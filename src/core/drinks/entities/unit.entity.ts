import { UnitKinds } from '@/core/drinks/constants/unit.constants';
import { Translations } from '@/core/drinks/types/translations';
import { AuthoredEntityMetadata } from '@/shared/types/entity.types';
import { Gender } from '@/shared/types/gender.types';

export type UnitKind = (typeof UnitKinds)[keyof typeof UnitKinds];

export type UnitTranslation = {
	name: string;
	namePlural: string;
	/** Grammatical gender of the name in this language. Not every language needs it (e.g. English). */
	gender?: Gender;
	/**
	 * In this language the unit follows the ingredient name ("basil leaves", "coffee beans") instead of the
	 * "wedge of lime" pattern. Only used when a method writes the unit next to the ingredient.
	 */
	ingredientFirst?: boolean;
};

export type Unit = AuthoredEntityMetadata & {
	translations: Translations<UnitTranslation>;
	symbol?: string;
	spaceBeforeSymbol?: boolean;
	allowDecimal: boolean;
	kind: UnitKind;
	useIngredientName?: boolean;
};
