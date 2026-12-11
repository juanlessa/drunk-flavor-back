import { PreparationAction } from '@/core/drinks/modules/preparation/entities/preparationAction.entity';
import { PreparationDrink } from '@/core/drinks/modules/preparation/entities/preparationDrink.entity';
import { PreparationPlan } from '@/core/drinks/modules/preparation/entities/preparationPlan.entity';
import { RecipeItemRef } from '@/core/drinks/modules/preparation/entities/recipeItemRef.entity';
import { GarnishStyle } from '@/core/drinks/modules/preparation/types/technique.types';
import {
	bare,
	drink,
	exact,
	garnishLine,
	garnishRef,
	ingredients as i,
	line,
	ml,
	qualitative,
	unit,
	units,
} from './preparation.fixtures';

export type WordingCase = { title: string; drink: PreparationDrink; plan: PreparationPlan };

const ounce = unit('oz', ['ounce', 'ounces'], ['onça', 'onças'], 'feminine', 'volume');

/** A drink built in a rocks glass, which keeps the cases below short. */
const built = (
	actions: PreparationAction[],
	recipe: PreparationDrink,
): WordingCase['plan'] & { recipe: PreparationDrink } => ({
	mixingVessel: 'serving_glass',
	servingGlass: 'rocks',
	actions,
	recipe,
});

const withRecipe = (title: string, actions: PreparationAction[], recipe: PreparationDrink): WordingCase => {
	const { recipe: _recipe, ...plan } = built(actions, recipe);
	return { title, drink: recipe, plan };
};

const twistRecipe = drink([line(i.whisky, exact(60))], [garnishLine(i.orange, exact(1, units.twist))]);
const garnishStyles: Array<GarnishStyle | undefined> = [
	undefined,
	'express',
	'express_and_discard',
	'flame',
	'flame_and_discard',
	'skewer',
	'rim_perch',
	'float',
	'sprinkle',
];
const garnishCases = garnishStyles.map((style) =>
	withRecipe(
		`garnish style ${style ?? 'default'}`,
		[
			{ type: 'add', target: 'mixing', items: [ml(i.whisky)] },
			{ type: 'garnish', items: [garnishRef(i.orange, units.twist)], ...(style && { style }) },
		],
		twistRecipe,
	),
);

const shakerRecipe = drink([line(i.gin, exact(60))]);
const shakerPlan = (...rest: PreparationAction[]): PreparationPlan => ({
	mixingVessel: 'shaker',
	servingGlass: 'coupe',
	actions: [
		{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
		...rest,
	],
});
const strainCases: WordingCase[] = (['single', 'double', 'fine', 'none'] as const).flatMap((kind) => [
	{ title: `strain ${kind}`, drink: shakerRecipe, plan: shakerPlan({ type: 'shake' }, { type: 'strain', kind }) },
	{
		title: `strain ${kind} over ice`,
		drink: shakerRecipe,
		plan: {
			...shakerPlan(),
			actions: [
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				...shakerPlan({ type: 'shake' }, { type: 'strain', kind, overIce: true }).actions,
			],
		},
	},
]);

const intensityCases: WordingCase[] = (['gentle', 'normal', 'vigorous'] as const).flatMap((intensity) => [
	{
		title: `shake ${intensity}`,
		drink: shakerRecipe,
		plan: shakerPlan({ type: 'shake', intensity }, { type: 'strain', kind: 'single' }),
	},
	{
		title: `muddle ${intensity}`,
		drink: drink([line(i.mint, exact(8, units.leaf)), line(i.gin)]),
		plan: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [{ list: 'ingredients', ingredientId: 'mint', unitId: 'leaf' }],
				},
				{ type: 'muddle', intensity },
				{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
				{ type: 'strain', kind: 'single' },
			],
		},
	},
]);

const durationCases: WordingCase[] = [
	{
		title: 'shake for one second',
		drink: shakerRecipe,
		plan: shakerPlan({ type: 'shake', seconds: 1 }, { type: 'strain', kind: 'single' }),
	},
	{
		title: 'shake for several seconds',
		drink: shakerRecipe,
		plan: shakerPlan({ type: 'shake', seconds: 15 }, { type: 'strain', kind: 'single' }),
	},
	withRecipe(
		'stir for one revolution',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'stir', revolutions: 1 },
		],
		shakerRecipe,
	),
	withRecipe(
		'stir for several seconds, gently',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'stir', seconds: 20, intensity: 'gentle' },
		],
		shakerRecipe,
	),
];

const glassCases: WordingCase[] = [
	{ title: 'chill the glass', mode: 'chill' as const },
	{ title: 'warm the glass', mode: 'warm' as const },
].map(({ title, mode }) =>
	withRecipe(
		title,
		[
			{ type: 'prepare_glass', mode },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		],
		shakerRecipe,
	),
);
const saltRecipe = drink([line(i.gin, exact(60)), line(i.absinthe, exact(5))], [garnishLine(i.salt)]);
glassCases.push(
	withRecipe(
		'rinse the glass',
		[
			{ type: 'prepare_glass', mode: 'rinse', item: ml(i.absinthe) },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		],
		drink([line(i.gin, exact(60)), line(i.absinthe, exact(5))]),
	),
	withRecipe(
		'rim the whole glass',
		[
			{ type: 'prepare_glass', mode: 'rim', item: garnishRef(i.salt) },
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.absinthe)] },
		],
		saltRecipe,
	),
	withRecipe(
		'rim half of the glass',
		[
			{ type: 'prepare_glass', mode: 'rim', item: garnishRef(i.salt), coverage: 'half' },
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.absinthe)] },
		],
		saltRecipe,
	),
);

const iceCases: WordingCase[] = (['cubes', 'crushed', 'large_cube', 'sphere'] as const).map((kind) =>
	withRecipe(
		`ice ${kind}`,
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind },
		],
		shakerRecipe,
	),
);

const mergeRecipe = drink(
	[line(i.gin, exact(60)), line(i.syrup, exact(10)), line(i.limeJuice, exact(20))],
	[garnishLine(i.mint, exact(1, units.sprig)), garnishLine(i.lime, exact(1, units.wedge))],
);
const itemCases: WordingCase[] = [
	withRecipe(
		'consecutive adds are written as one sentence',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add', target: 'mixing', items: [ml(i.syrup)] },
			{ type: 'add', target: 'mixing', items: [ml(i.limeJuice)] },
		],
		drink([line(i.gin, exact(60)), line(i.syrup, exact(10)), line(i.limeJuice, exact(20))]),
	),
	withRecipe(
		'consecutive garnishes of the same style are written as one sentence',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup), ml(i.limeJuice)] },
			{ type: 'garnish', items: [garnishRef(i.mint, units.sprig)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge)] },
		],
		mergeRecipe,
	),
	withRecipe(
		'garnishes of different styles stay apart',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup), ml(i.limeJuice)] },
			{ type: 'garnish', items: [garnishRef(i.mint, units.sprig)], style: 'float' },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge)], style: 'skewer' },
		],
		mergeRecipe,
	),
	withRecipe(
		'a unit is named only when asked, and takes the plural of the quantity',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup), ml(i.limeJuice)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge), garnishRef(i.mint, units.sprig, 'hide')] },
		],
		drink(
			[line(i.gin, exact(60)), line(i.syrup, exact(10)), line(i.limeJuice, exact(20))],
			[garnishLine(i.lime, exact(2, units.wedge)), garnishLine(i.mint, exact(1, units.sprig))],
		),
	),
	withRecipe(
		'the english article is "an" before a vowel',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.orange, ounce, 'show')] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.orange, exact(1, ounce))]),
	),
];

const pinchRef = (): RecipeItemRef => ({
	list: 'ingredients',
	ingredientId: i.fleurDeSel.id,
	unitId: units.pinch.id,
});
const pinchCases: WordingCase[] = [1, 2].map((quantity) =>
	withRecipe(
		quantity === 1 ? 'a unit in an add takes an indefinite article' : 'a plural unit in an add takes no article',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), pinchRef()] }],
		drink([line(i.gin, exact(60)), line(i.fleurDeSel, exact(quantity, units.pinch))]),
	),
);

const countedItemCases: WordingCase[] = [
	withRecipe(
		'a unit that follows the ingredient in english, singular',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.coffee, units.bean)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.coffee, exact(1, units.bean))]),
	),
	withRecipe(
		'a unit that follows the ingredient in english, plural',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.coffee, units.bean)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.coffee, exact(3, units.bean))]),
	),
	withRecipe(
		'a unit that follows the ingredient takes "an" before a vowel',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.orange, units.leaf)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.orange, exact(1, units.leaf))]),
	),
	withRecipe(
		'a unit written as the ingredient, singular',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.cherry, units.piece)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.cherry, exact(1, units.piece))]),
	),
	withRecipe(
		'a unit written as the ingredient, plural',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.cherry, units.piece)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.cherry, exact(2, units.piece))]),
	),
	withRecipe(
		'a branded ingredient keeps its capital letter',
		[{ type: 'add', target: 'mixing', items: [ml(i.gabriela), ml(i.gin)] }],
		drink([line(i.gabriela, exact(60)), line(i.gin, exact(30))]),
	),
	...pinchCases,
];

const optionalCases: WordingCase[] = [
	withRecipe(
		'optional ingredients after the required ones get a sentence of their own',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.limeJuice), ml(i.syrup), pinchRef()] }],
		drink([
			line(i.gin, exact(60)),
			line(i.limeJuice, exact(20)),
			line(i.syrup, exact(10), true),
			line(i.fleurDeSel, exact(1, units.pinch), true),
		]),
	),
	withRecipe(
		'a single optional ingredient after a single required one is written in the same sentence',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.limeJuice)] }],
		drink([line(i.gin, exact(60)), line(i.limeJuice, exact(20), true)]),
	),
	withRecipe(
		'an optional ingredient comes after the required ones of adds that are written together',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add', target: 'mixing', items: [ml(i.syrup)] },
			{ type: 'add', target: 'mixing', items: [ml(i.limeJuice)] },
		],
		drink([line(i.gin, exact(60)), line(i.syrup, exact(10), true), line(i.limeJuice, exact(20))]),
	),
	withRecipe(
		'an optional ingredient on its own',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'add', target: 'mixing', items: [ml(i.syrup)] },
		],
		drink([line(i.gin, exact(60)), line(i.syrup, exact(10), true)]),
	),
	withRecipe(
		'an ingredient to taste',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup)] }],
		drink([line(i.gin, exact(60)), line(i.syrup, qualitative('to_taste', 10))]),
	),
	withRecipe(
		'an ingredient as needed',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), bare(i.limeJuice)] }],
		drink([line(i.gin, exact(60)), line(i.limeJuice, qualitative('as_needed'))]),
	),
	withRecipe(
		'an optional ingredient to taste',
		[{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup)] }],
		drink([line(i.gin, exact(60)), line(i.syrup, qualitative('to_taste', 10), true)]),
	),
	withRecipe(
		'topping up',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'top', item: ml(i.tonic) },
		],
		drink([line(i.gin, exact(60)), line(i.tonic, qualitative('top_up', 120))]),
	),
	withRecipe(
		'topping up to taste',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'top', item: ml(i.tonic) },
		],
		drink([line(i.gin, exact(60)), line(i.tonic, qualitative('to_taste', 30))]),
	),
	withRecipe(
		'topping up with an optional ingredient',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'top', item: ml(i.tonic) },
		],
		drink([line(i.gin, exact(60)), line(i.tonic, qualitative('top_up', 120), true)]),
	),
];

const rimRecipe = drink([line(i.gin, exact(60))], [garnishLine(i.salt, exact(1, units.pinch))]);
const unitDisplayCases: WordingCase[] = [
	withRecipe(
		'a measure is not named, a count is',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge)] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.lime, exact(2, units.wedge))]),
	),
	withRecipe(
		'a counted unit is left out when hidden',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge, 'hide')] },
		],
		drink([line(i.gin, exact(60))], [garnishLine(i.lime, exact(2, units.wedge))]),
	),
	withRecipe(
		'rimming a glass does not name a counted unit on its own',
		[
			{ type: 'prepare_glass', mode: 'rim', item: garnishRef(i.salt, units.pinch) },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		],
		rimRecipe,
	),
	withRecipe(
		'rimming a glass names a counted unit when shown',
		[
			{ type: 'prepare_glass', mode: 'rim', item: garnishRef(i.salt, units.pinch, 'show') },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		],
		rimRecipe,
	),
];

const shakenWithSalt = drink([line(i.gin, exact(60))], [garnishLine(i.salt)]);
const iceReferenceCases: WordingCase[] = [
	{
		title: 'a rimmed glass and its ice are written in the same sentence',
		drink: shakenWithSalt,
		plan: {
			...shakerPlan(),
			actions: [
				...shakerPlan().actions,
				{ type: 'shake' },
				{ type: 'prepare_glass', mode: 'rim', item: garnishRef(i.salt), coverage: 'half' },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'single', overIce: true },
			],
		},
	},
	{
		title: 'the ice of the serving glass and the strain over it are written in the same sentence',
		drink: shakerRecipe,
		plan: {
			...shakerPlan(),
			actions: [
				...shakerPlan().actions,
				{ type: 'shake' },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double', overIce: true },
			],
		},
	},
	withRecipe(
		'ice of another kind goes on top of the ice already there',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'add_ice', target: 'mixing', kind: 'crushed' },
		],
		shakerRecipe,
	),
];

const joinedCases: WordingCase[] = [
	withRecipe(
		'ice before the ingredients is written in the same sentence',
		[
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
		],
		shakerRecipe,
	),
	withRecipe(
		'an add with one optional item shares its sentence with the ice',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.limeJuice)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
		],
		drink([line(i.gin, exact(60)), line(i.limeJuice, exact(20), true)]),
	),
	withRecipe(
		'an add with several optional items does not share its sentence with the ice',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.limeJuice), ml(i.syrup)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
		],
		drink([line(i.gin, exact(60)), line(i.limeJuice, exact(20)), line(i.syrup, exact(10), true)]),
	),
	withRecipe(
		'topping up and stirring are written in the same sentence',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
			{ type: 'top', item: ml(i.tonic) },
			{ type: 'stir', intensity: 'gentle' },
		],
		drink([line(i.gin, exact(60)), line(i.tonic, qualitative('top_up', 120))]),
	),
	withRecipe(
		'text written by the author is not joined to the actions around it',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'custom', text: { en: 'Wait a moment.', pt: 'Aguarde um instante.' } },
			{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
		],
		shakerRecipe,
	),
	withRecipe(
		'garnishes that differ only in where they go are written in the same sentence',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup), ml(i.limeJuice)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge)], style: 'rim_perch' },
			{ type: 'garnish', items: [garnishRef(i.mint, units.sprig)] },
		],
		mergeRecipe,
	),
	withRecipe(
		'three garnishes of different placements are written in the same sentence',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'garnish', items: [garnishRef(i.lime, units.wedge)], style: 'skewer' },
			{ type: 'garnish', items: [garnishRef(i.orange, units.twist)] },
			{ type: 'garnish', items: [garnishRef(i.mint, units.sprig)], style: 'rim_perch' },
		],
		drink(
			[line(i.gin, exact(60))],
			[
				garnishLine(i.lime, exact(1, units.wedge)),
				garnishLine(i.orange, exact(1, units.twist)),
				garnishLine(i.mint, exact(1, units.sprig)),
			],
		),
	),
];

const ginRecipe = drink([line(i.gin, exact(60))], []);
const layerRecipe = drink([line(i.gin, exact(60)), line(i.cassis, exact(15))], []);
const placeRecipe = drink([line(i.gin, exact(60))], [garnishLine(i.lime, exact(1, units.piece))]);
const restRecipe = drink(
	[line(i.gin, exact(60)), line(i.cassis, exact(15))],
	[garnishLine(i.lime, exact(1, units.piece))],
);
const finishingCases: WordingCase[] = [
	withRecipe(
		'stir from bottom to top',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'stir', intensity: 'gentle', direction: 'bottom_to_top' },
		],
		ginRecipe,
	),
	withRecipe(
		'a layer poured into the glass',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'float', item: ml(i.cassis), technique: 'layer' },
		],
		layerRecipe,
	),
	withRecipe(
		'a drizzle over the ice',
		[
			{ type: 'add_ice', target: 'serving', kind: 'crushed' },
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'float', item: ml(i.cassis), technique: 'drizzle' },
		],
		layerRecipe,
	),
	withRecipe(
		'a drizzle over a drink without ice',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'float', item: ml(i.cassis), technique: 'drizzle' },
		],
		layerRecipe,
	),
	withRecipe(
		'an item placed on top',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
			{ type: 'place', item: garnishRef(i.lime, units.piece) },
		],
		placeRecipe,
	),
	withRecipe(
		'a wait for the foam to settle',
		[
			{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.cassis)] },
			{ type: 'rest', purpose: 'foam_settle' },
			{ type: 'garnish', items: [garnishRef(i.lime, units.piece)] },
		],
		restRecipe,
	),
];
export const wordingCases: WordingCase[] = [
	...garnishCases,
	...strainCases,
	...intensityCases,
	...durationCases,
	...glassCases,
	...iceCases,
	...itemCases,
	...countedItemCases,
	...optionalCases,
	...unitDisplayCases,
	...joinedCases,
	...iceReferenceCases,
	...finishingCases,
];
