import {
	PreparationAmount,
	PreparationDrink,
	PreparationDrinkGarnish,
	PreparationDrinkIngredient,
	PreparationIngredient,
	PreparationQualifier,
	PreparationUnit,
} from '@/core/drinks/modules/preparation/entities/preparationDrink.entity';
import { UnitDisplay } from '@/core/drinks/modules/preparation/types/technique.types';
import { RecipeItemRef } from '@/core/drinks/modules/preparation/entities/recipeItemRef.entity';
import { Gender } from '@/shared/types/gender.types';

// Fixtures of the preparation module tests. They are plain objects shaped like the recipe lines the module reads,
// so the tests never depend on the drink entities.

export const unit = (
	id: string,
	en: [singular: string, plural: string],
	pt: [singular: string, plural: string],
	gender: Gender,
	kind: PreparationUnit['kind'] = 'count',
	options: { useIngredientName?: boolean; ingredientFirstInEnglish?: boolean } = {},
): PreparationUnit => ({
	id,
	kind,
	...(options.useIngredientName && { useIngredientName: true }),
	translations: {
		en: { name: en[0], namePlural: en[1], ...(options.ingredientFirstInEnglish && { ingredientFirst: true }) },
		pt: { name: pt[0], namePlural: pt[1], gender },
	},
});

export const units = {
	ml: unit('ml', ['milliliter', 'milliliters'], ['mililitro', 'mililitros'], 'masculine', 'volume'),
	leaf: unit('leaf', ['leaf', 'leaves'], ['folha', 'folhas'], 'feminine', 'count', {
		ingredientFirstInEnglish: true,
	}),
	bean: unit('bean', ['bean', 'beans'], ['grão', 'grãos'], 'masculine', 'count', { ingredientFirstInEnglish: true }),
	// Written as the ingredient itself ("a cherry", "2 limes").
	piece: unit('unit', ['unit', 'units'], ['unidade', 'unidades'], 'feminine', 'count', { useIngredientName: true }),
	pinch: unit('pinch', ['pinch', 'pinches'], ['pitada', 'pitadas'], 'feminine', 'informal'),
	sprig: unit('sprig', ['sprig', 'sprigs'], ['ramo', 'ramos'], 'masculine'),
	wedge: unit('wedge', ['wedge', 'wedges'], ['gomo', 'gomos'], 'masculine'),
	twist: unit('twist', ['twist', 'twists'], ['twist', 'twists'], 'masculine'),
	dash: unit('dash', ['dash', 'dashes'], ['dash', 'dashes'], 'masculine', 'informal'),
};

export const ingredient = (
	id: string,
	en: string,
	pt: string,
	gender: Gender,
	kind: PreparationIngredient['kind'] = 'generic',
	plurals?: { en: string; pt: string },
): PreparationIngredient => ({
	id,
	kind,
	translations: {
		en: { name: en, ...(plurals && { namePlural: plurals.en }) },
		pt: { name: pt, gender, ...(plurals && { namePlural: plurals.pt }) },
	},
});

export const ingredients = {
	vodka: ingredient('vodka', 'Vodka', 'Vodka', 'feminine'),
	gin: ingredient('gin', 'Gin', 'Gin', 'masculine'),
	rum: ingredient('rum', 'Rum', 'Rum', 'masculine'),
	whisky: ingredient('whisky', 'Whisky', 'Whisky', 'masculine'),
	tequila: ingredient('tequila', 'Tequila', 'Tequila', 'feminine'),
	tripleSec: ingredient('triple-sec', 'Triple sec', 'Triple sec', 'masculine'),
	vermouth: ingredient('vermouth', 'Sweet vermouth', 'Vermute doce', 'masculine'),
	campari: ingredient('campari', 'Campari', 'Campari', 'masculine', 'branded'),
	absinthe: ingredient('absinthe', 'Absinthe', 'Absinto', 'masculine'),
	limeJuice: ingredient('lime-juice', 'Lime juice', 'Suco de limão', 'masculine'),
	lemonJuice: ingredient('lemon-juice', 'Lemon juice', 'Suco de limão siciliano', 'masculine'),
	syrup: ingredient('syrup', 'Simple syrup', 'Xarope simples', 'masculine'),
	eggWhite: ingredient('egg-white', 'Egg white', 'Clara de ovo', 'feminine'),
	tonic: ingredient('tonic', 'Tonic water', 'Água tônica', 'feminine'),
	bitters: ingredient('bitters', 'Angostura bitters', 'Angostura bitters', 'masculine'),
	mint: ingredient('mint', 'Mint', 'Hortelã', 'feminine'),
	lime: ingredient('lime', 'Lime', 'Limão', 'masculine'),
	orange: ingredient('orange', 'Orange', 'Laranja', 'feminine'),
	cherry: ingredient('cherry', 'Cherry', 'Cereja', 'feminine', 'generic', { en: 'Cherries', pt: 'Cerejas' }),
	coffee: ingredient('coffee', 'Coffee', 'Café', 'masculine'),
	fleurDeSel: ingredient('fleur-de-sel', 'Fleur de sel', 'Flor de sal', 'feminine'),
	gabriela: ingredient('gabriela', 'Gabriela', 'Gabriela', 'feminine', 'branded'),
	salt: ingredient('salt', 'Salt', 'Sal', 'masculine'),
	blackberry: ingredient('blackberry', 'Blackberry', 'Amora', 'feminine'),
	cassis: ingredient('cassis', 'Blackberry liqueur', 'Licor de amora', 'masculine'),
};

export const exact = (quantity: number, measuredIn: PreparationUnit = units.ml): PreparationAmount => ({
	type: 'exact',
	quantity,
	unit: measuredIn,
});
export const noAmount: PreparationAmount = { type: 'none' };
export const qualitative = (
	qualifier: PreparationQualifier,
	quantity?: number,
	measuredIn: PreparationUnit = units.ml,
): PreparationAmount => ({
	type: 'qualitative',
	qualifier,
	...(quantity !== undefined && { quantity, unit: measuredIn }),
});

export const line = (
	item: PreparationIngredient,
	amount: PreparationAmount = exact(30),
	optional = false,
): PreparationDrinkIngredient => ({ ingredient: item, amount, optional });
export const garnishLine = (
	item: PreparationIngredient,
	amount: PreparationAmount = noAmount,
): PreparationDrinkGarnish => ({ ingredient: item, amount });

export const drink = (
	recipeIngredients: PreparationDrinkIngredient[],
	garnishes: PreparationDrinkGarnish[] = [],
): PreparationDrink => ({ ingredients: recipeIngredients, garnishes });

/** A reference to an ingredient line measured in milliliters (the default unit of the fixtures). */
export const ml = (item: PreparationIngredient): RecipeItemRef => ({
	list: 'ingredients',
	ingredientId: item.id,
	unitId: units.ml.id,
});
/** A reference to an ingredient line with no unit. */
export const bare = (item: PreparationIngredient): RecipeItemRef => ({ list: 'ingredients', ingredientId: item.id });
/** A reference to a garnish line; pass the unit it is measured in, if any. */
export const garnishRef = (
	item: PreparationIngredient,
	measuredIn?: PreparationUnit,
	unitDisplay?: UnitDisplay,
): RecipeItemRef => ({
	list: 'garnishes',
	ingredientId: item.id,
	...(measuredIn && { unitId: measuredIn.id }),
	...(unitDisplay && { unitDisplay }),
});
