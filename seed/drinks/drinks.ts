import { CreateDrinkCommand } from '@/core/drinks/useCases/drinks/create/createDrink.dtos';
import { resolveCreateDrinkService } from '@/core/drinks/useCases/drinks/create/createDrink.container';
import { DrinkGarnishInput, DrinkIngredientInput } from '@/core/drinks/dtos/drink.dtos';
import { DrinkIngredientQualifier } from '@/core/drinks/entities/drink.entity';
import { PreparationPlan } from '@/core/drinks/modules/preparation';
import { DrinkIngredientAmountTypes } from '@/core/drinks/constants/drink.constants';
import { Actor } from '@/shared/accessControl/actor.types';
import { logger } from '@/shared/providers/logger';
import { ingredientsMap } from './ingredients';

/**
 * A recipe line described by the ingredient's English name and the unit's English name.
 * They are resolved to ids when the seed runs.
 */
type SeedExactAmount = {
	type: typeof DrinkIngredientAmountTypes.exact;
	quantity: number;
	unit: string;
};
/** How much to use when there is no exact amount (top up, to taste), with an approximate hint. */
type SeedQualitativeAmount = {
	type: typeof DrinkIngredientAmountTypes.qualitative;
	qualifier: DrinkIngredientQualifier;
	quantity?: number;
	unit?: string;
};
type SeedNoneAmount = { type: typeof DrinkIngredientAmountTypes.none };
type SeedAmount = SeedExactAmount | SeedQualitativeAmount | SeedNoneAmount;

type SeedRecipeItem = {
	ingredient: string;
	amount: SeedAmount;
};
type SeedDrinkIngredient = SeedRecipeItem & { optional?: boolean };
/** A garnish is always optional by nature, so it has no `optional` flag. */
type SeedDrinkGarnish = SeedRecipeItem;

/** A reference to a recipe line from a preparation plan, by English names; resolved to ids when the seed runs. */
type SeedRef = {
	list: 'ingredients' | 'garnishes';
	ingredient: string;
	unit?: string;
	/** Defaults to `auto`: units that count things are named in the method, measures are not. */
	unitDisplay?: 'auto' | 'show' | 'hide';
};

/** The preparation plan with every reference to a recipe line written as a `SeedRef`. */
type WithSeedRefs<T> = T extends { list: string; ingredientId: string }
	? SeedRef
	: T extends (infer Item)[]
		? WithSeedRefs<Item>[]
		: T extends object
			? { [Key in keyof T]: WithSeedRefs<T[Key]> }
			: T;
type SeedPlan = WithSeedRefs<PreparationPlan>;

type SeedDrink = {
	names: { en: string; pt: string };
	ingredients: readonly SeedDrinkIngredient[];
	garnishes?: readonly SeedDrinkGarnish[];
	/** The method of both languages is written from the plan. */
	preparation: SeedPlan;
};

const exact = (quantity: number, unit = 'milliliter'): SeedExactAmount => ({
	type: DrinkIngredientAmountTypes.exact,
	quantity,
	unit,
});
const qualitative = (
	qualifier: DrinkIngredientQualifier,
	quantity?: number,
	unit = 'milliliter',
): SeedQualitativeAmount => ({
	type: DrinkIngredientAmountTypes.qualitative,
	qualifier,
	...(quantity === undefined ? {} : { quantity, unit }),
});
const none: SeedNoneAmount = { type: DrinkIngredientAmountTypes.none };

// Plan helpers: the recipe lines of these drinks are measured in milliliters unless said otherwise.
const ml = (ingredient: string): SeedRef => ({ list: 'ingredients', ingredient, unit: 'milliliter' });
const leaves = (ingredient: string): SeedRef => ({ list: 'ingredients', ingredient, unit: 'leaf' });
const pinch = (ingredient: string): SeedRef => ({ list: 'ingredients', ingredient, unit: 'pinch' });
/** An ingredient line counted in a unit, such as blackberries. */
const unitOf = (ingredient: string, unit: string): SeedRef => ({ list: 'ingredients', ingredient, unit });
/** An ingredient line with no unit, such as a foam. */
const bare = (ingredient: string): SeedRef => ({ list: 'ingredients', ingredient });
const garnish = (ingredient: string, unit?: string): SeedRef => ({
	list: 'garnishes',
	ingredient,
	...(unit === undefined ? {} : { unit }),
});

const SHAKE_SECONDS = 15;

const drinks: readonly SeedDrink[] = [
	{
		names: { en: 'Carajillo', pt: 'Carajillo' },
		ingredients: [
			{ ingredient: 'Licor 43', amount: exact(75) },
			{ ingredient: 'Espresso', amount: exact(75) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'add', target: 'mixing', items: [ml('Licor 43'), ml('Espresso')] },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'single', overIce: true },
				{
					type: 'custom',
					text: {
						en: 'Let the foam settle on top before serving.',
						pt: 'Deixe a espuma assentar no topo antes de servir.',
					},
				},
			],
		},
	},
	{
		names: { en: 'Basil smash', pt: 'Basil smash' },
		ingredients: [
			{ ingredient: 'Gin', amount: exact(60) },
			{ ingredient: 'Lime juice', amount: exact(25) },
			{ ingredient: 'Simple syrup', amount: exact(20) },
			{ ingredient: 'Basil', amount: exact(10, 'leaf') },
			{ ingredient: 'Tonic water', amount: qualitative('to_taste', 30) },
		],
		garnishes: [{ ingredient: 'Basil', amount: exact(3, 'leaf') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{ type: 'add', target: 'mixing', items: [leaves('Basil'), ml('Lime juice')] },
				{ type: 'muddle', intensity: 'gentle' },
				{ type: 'add', target: 'mixing', items: [ml('Gin'), ml('Simple syrup')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double', overIce: true },
				{ type: 'top', item: ml('Tonic water') },
				{
					type: 'custom',
					text: {
						en: 'Gently stir from bottom to top to combine.',
						pt: 'Mexa gentilmente de baixo para cima para integrar.',
					},
				},
				{ type: 'garnish', items: [garnish('Basil', 'leaf')] },
			],
		},
	},
	{
		names: { en: 'Jorge amado', pt: 'Jorge amado' },
		ingredients: [
			{ ingredient: 'Gabriela', amount: exact(60) },
			{ ingredient: 'Passion fruit purée', amount: exact(40) },
			{ ingredient: 'Lime juice', amount: exact(20) },
			{ ingredient: 'Simple syrup', amount: exact(10) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'wedge') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Passion fruit purée'), ml('Lime juice'), ml('Simple syrup'), ml('Gabriela')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				// Poured whole, seeds included, without a strainer.
				{ type: 'strain', kind: 'none' },
				{ type: 'garnish', items: [garnish('Lime', 'wedge')], style: 'rim_perch' },
			],
		},
	},
	{
		names: { en: 'Sex on the beach', pt: 'Sex on the beach' },
		ingredients: [
			{ ingredient: 'Vodka', amount: exact(60) },
			{ ingredient: 'Peach liqueur', amount: exact(30) },
			{ ingredient: 'Orange juice', amount: exact(90) },
			{ ingredient: 'Grenadine', amount: exact(10) },
		],
		garnishes: [
			{ ingredient: 'Cherry', amount: exact(1, 'unit') },
			{ ingredient: 'Mint', amount: exact(1, 'sprig') },
		],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'hurricane',
			actions: [
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'add', target: 'mixing', items: [ml('Vodka'), ml('Peach liqueur'), ml('Orange juice')] },
				{ type: 'stir', intensity: 'gentle' },
				{
					type: 'custom',
					items: [ml('Grenadine')],
					into: 'serving',
					text: {
						en: 'Slowly pour the grenadine down the inside wall of the glass or over the back of a bar spoon, so it sinks to the bottom and forms the layered gradient.',
						pt: 'Despeje o grenadine lentamente pelas laterais do copo ou pelo dorso da colher de bar, para que ele desça até o fundo e forme o gradiente em camadas.',
					},
				},
				{ type: 'garnish', items: [garnish('Cherry', 'unit'), garnish('Mint', 'sprig')] },
			],
		},
	},
	{
		names: { en: 'Passion fruit margarita', pt: 'Margarita de maracujá' },
		ingredients: [
			{ ingredient: 'Blanco tequila', amount: exact(50) },
			{ ingredient: 'Triple sec', amount: exact(25) },
			{ ingredient: 'Passion fruit purée', amount: exact(30) },
			{ ingredient: 'Lime juice', amount: exact(20) },
			{ ingredient: 'Simple syrup', amount: exact(10) },
		],
		garnishes: [
			{ ingredient: 'Chili salt', amount: none },
			{ ingredient: 'Passion fruit', amount: none },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [
						ml('Blanco tequila'),
						ml('Triple sec'),
						ml('Passion fruit purée'),
						ml('Lime juice'),
						ml('Simple syrup'),
					],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'prepare_glass', mode: 'rim', item: garnish('Chili salt'), coverage: 'half' },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'single', overIce: true },
				{
					type: 'custom',
					items: [garnish('Passion fruit')],
					into: 'serving',
					text: {
						en: 'Finish by placing half a fresh passion fruit on top.',
						pt: 'Finalize apoiando meio maracujá fresco por cima.',
					},
				},
			],
		},
	},
	{
		names: { en: 'Watermelon kiss', pt: 'Watermelon kiss' },
		ingredients: [
			{ ingredient: 'Blanco tequila', amount: exact(50) },
			{ ingredient: 'Limoncello', amount: exact(30) },
			{ ingredient: 'Watermelon juice', amount: exact(90) },
			{ ingredient: 'Simple syrup', amount: exact(10) },
		],
		garnishes: [
			{ ingredient: 'Watermelon', amount: exact(1, 'wedge') },
			{ ingredient: 'Mint', amount: exact(1, 'sprig') },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Blanco tequila'), ml('Limoncello'), ml('Watermelon juice'), ml('Simple syrup')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double', overIce: true },
				{ type: 'garnish', items: [garnish('Watermelon', 'wedge')], style: 'rim_perch' },
				{ type: 'garnish', items: [garnish('Mint', 'sprig')] },
			],
		},
	},
	{
		names: { en: 'Espresso martini', pt: 'Espresso martini' },
		ingredients: [
			{ ingredient: 'Vodka', amount: exact(50) },
			{ ingredient: 'Coffee liqueur', amount: exact(30) },
			{ ingredient: 'Espresso', amount: exact(30) },
			{ ingredient: 'Simple syrup', amount: exact(10), optional: true },
			{ ingredient: 'Fleur de sel', amount: exact(1, 'pinch'), optional: true },
		],
		garnishes: [{ ingredient: 'Coffee', amount: exact(3, 'bean') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'martini',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [
						ml('Vodka'),
						ml('Coffee liqueur'),
						ml('Espresso'),
						ml('Simple syrup'),
						pinch('Fleur de sel'),
					],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Coffee', 'bean')] },
			],
		},
	},
	{
		names: { en: 'Moscow mule', pt: 'Moscow mule' },
		ingredients: [
			{ ingredient: 'Vodka', amount: exact(45) },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Ginger beer', amount: qualitative('top_up', 120) },
			{ ingredient: 'Ginger foam', amount: none, optional: true },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'copper_mug',
			actions: [
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'add', target: 'mixing', items: [ml('Vodka'), ml('Lime juice')] },
				{ type: 'top', item: ml('Ginger beer') },
				{ type: 'stir', intensity: 'gentle' },
				{ type: 'add', target: 'serving', items: [bare('Ginger foam')] },
				{ type: 'garnish', items: [garnish('Lime', 'slice')], style: 'float' },
			],
		},
	},
	{
		names: { en: 'Mai tai', pt: 'Mai tai' },
		ingredients: [
			{ ingredient: 'Lime juice', amount: exact(25) },
			{ ingredient: 'Pineapple juice', amount: exact(25) },
			{ ingredient: 'Amaretto', amount: exact(25) },
			{ ingredient: 'White rum', amount: exact(60) },
			{ ingredient: 'Dark rum', amount: qualitative('top_up', 10), optional: true },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Lime juice'), ml('Pineapple juice'), ml('Amaretto'), ml('White rum')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double', overIce: true },
				{ type: 'top', item: ml('Dark rum') },
			],
		},
	},
	{
		names: { en: 'Cuba libre', pt: 'Cuba libre' },
		ingredients: [
			{ ingredient: 'White rum', amount: exact(60) },
			{ ingredient: 'Lime juice', amount: exact(10), optional: true },
			{ ingredient: 'Cola', amount: qualitative('top_up', 120) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'highball',
			actions: [
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'add', target: 'serving', items: [ml('White rum'), ml('Lime juice')] },
				{ type: 'top', item: ml('Cola') },
				{ type: 'stir', intensity: 'gentle' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Jack and coke', pt: 'Jack and coke' },
		ingredients: [
			{ ingredient: "Jack Daniel's", amount: exact(60) },
			{ ingredient: 'Cola', amount: qualitative('top_up', 120) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'highball',
			actions: [
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'add', target: 'serving', items: [ml("Jack Daniel's")] },
				{ type: 'top', item: ml('Cola') },
				{ type: 'stir', intensity: 'gentle' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Strawberry caipirinha', pt: 'Caipirinha de morango' },
		ingredients: [
			{ ingredient: 'White cachaça', amount: exact(60) },
			{ ingredient: 'Strawberry', amount: exact(4, 'unit') },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [unitOf('Strawberry', 'unit')] },
				{ type: 'muddle', intensity: 'vigorous' },
				{ type: 'add', target: 'mixing', items: [ml('White cachaça'), ml('Lime juice'), ml('Rich syrup')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'add_ice', target: 'serving', kind: 'crushed' },
			],
		},
	},
	{
		names: { en: 'Mojito', pt: 'Mojito' },
		ingredients: [
			{ ingredient: 'White rum', amount: exact(60) },
			{ ingredient: 'Lime juice', amount: exact(30) },
			{ ingredient: 'Mint', amount: exact(10, 'leaf') },
			{ ingredient: 'Simple syrup', amount: exact(20) },
			{ ingredient: 'Tonic water', amount: qualitative('top_up', 40) },
		],
		garnishes: [{ ingredient: 'Mint', amount: exact(1, 'sprig') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [leaves('Mint'), ml('White rum'), ml('Lime juice'), ml('Simple syrup')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'top', item: ml('Tonic water') },
				{ type: 'garnish', items: [garnish('Mint', 'sprig')] },
			],
		},
	},
	{
		names: { en: 'Strawberry mojito', pt: 'Mojito de morango' },
		ingredients: [
			{ ingredient: 'White rum', amount: exact(60) },
			{ ingredient: 'Strawberry', amount: exact(4, 'unit') },
			{ ingredient: 'Mint', amount: exact(10, 'leaf') },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Simple syrup', amount: exact(20) },
			{ ingredient: 'Tonic water', amount: qualitative('top_up', 40) },
		],
		garnishes: [{ ingredient: 'Mint', amount: exact(1, 'sprig') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{ type: 'add', target: 'mixing', items: [unitOf('Strawberry', 'unit')] },
				{ type: 'muddle', intensity: 'vigorous' },
				{
					type: 'add',
					target: 'mixing',
					items: [leaves('Mint'), ml('Lime juice'), ml('Simple syrup'), ml('White rum')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'top', item: ml('Tonic water') },
				{ type: 'garnish', items: [garnish('Mint', 'sprig')] },
			],
		},
	},
	{
		names: { en: 'Passion fruit mojito', pt: 'Mojito de maracujá' },
		ingredients: [
			{ ingredient: 'White rum', amount: exact(60) },
			{ ingredient: 'Passion fruit purée', amount: exact(30) },
			{ ingredient: 'Mint', amount: exact(10, 'leaf') },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
			{ ingredient: 'Tonic water', amount: qualitative('top_up') },
		],
		garnishes: [{ ingredient: 'Mint', amount: exact(1, 'sprig') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [
						leaves('Mint'),
						ml('Passion fruit purée'),
						ml('Lime juice'),
						ml('Rich syrup'),
						ml('White rum'),
					],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'top', item: bare('Tonic water') },
				{ type: 'garnish', items: [garnish('Mint', 'sprig')] },
			],
		},
	},
	{
		names: { en: 'Shaken caipirinha', pt: 'Caipirinha batida' },
		ingredients: [
			{ ingredient: 'White cachaça', amount: exact(60) },
			{ ingredient: 'Lime juice', amount: exact(25) },
			{ ingredient: 'Rich syrup', amount: exact(25) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [ml('Lime juice'), ml('Rich syrup'), ml('White cachaça')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'add_ice', target: 'serving', kind: 'crushed' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Passion fruit caipirinha', pt: 'Caipirinha de maracujá' },
		ingredients: [
			{ ingredient: 'White cachaça', amount: exact(60) },
			{ ingredient: 'Passion fruit purée', amount: exact(45) },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(25) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Passion fruit purée'), ml('Lime juice'), ml('Rich syrup'), ml('White cachaça')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'add_ice', target: 'serving', kind: 'crushed' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Strawberry passion caipirinha', pt: 'Caipirinha morangojá' },
		ingredients: [
			{ ingredient: 'White cachaça', amount: exact(60) },
			{ ingredient: 'Strawberry', amount: exact(3, 'unit') },
			{ ingredient: 'Passion fruit purée', amount: exact(30) },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
		],
		garnishes: [
			{ ingredient: 'Lime', amount: exact(1, 'slice') },
			{ ingredient: 'Strawberry', amount: exact(1, 'unit') },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [unitOf('Strawberry', 'unit')] },
				{ type: 'muddle', intensity: 'vigorous' },
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Passion fruit purée'), ml('Lime juice'), ml('Rich syrup'), ml('White cachaça')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'add_ice', target: 'serving', kind: 'crushed' },
				{ type: 'garnish', items: [garnish('Lime', 'slice'), garnish('Strawberry', 'unit')] },
			],
		},
	},
	{
		names: { en: 'Maracujack', pt: 'Maracujack' },
		ingredients: [
			{ ingredient: "Jack Daniel's", amount: exact(60) },
			{ ingredient: 'Passion fruit purée', amount: exact(45) },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
			{ ingredient: 'Tonic water', amount: qualitative('top_up', 40) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Passion fruit purée'), ml('Lime juice'), ml('Rich syrup'), ml("Jack Daniel's")],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'top', item: ml('Tonic water') },
			],
		},
	},
	{
		names: { en: 'Baileys hot coffee', pt: 'Café com baileys' },
		ingredients: [
			{ ingredient: 'Baileys', amount: exact(50) },
			{ ingredient: 'Brewed coffee', amount: exact(100) },
			{ ingredient: 'Whipped heavy cream', amount: qualitative('to_taste'), optional: true },
		],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'heatproof_mug',
			actions: [
				{ type: 'prepare_glass', mode: 'warm' },
				{ type: 'add', target: 'serving', items: [ml('Brewed coffee'), ml('Baileys')] },
				{ type: 'stir', intensity: 'gentle' },
				{ type: 'add', target: 'serving', items: [bare('Whipped heavy cream')] },
			],
		},
	},
	{
		names: { en: 'Baileys iced coffee', pt: 'Café gelado com baileys' },
		ingredients: [
			{ ingredient: 'Baileys', amount: exact(60) },
			{ ingredient: 'Espresso', amount: exact(30) },
		],
		garnishes: [{ ingredient: 'Coffee', amount: exact(3, 'bean') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{ type: 'add', target: 'mixing', items: [ml('Baileys'), ml('Espresso')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'prepare_glass', mode: 'chill' },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Coffee', 'bean')] },
			],
		},
	},
	{
		names: { en: 'Irish coffee', pt: 'Irish coffee' },
		ingredients: [
			{ ingredient: 'Irish whiskey', amount: exact(50) },
			{ ingredient: 'Brewed coffee', amount: exact(120) },
			{ ingredient: 'Demerara syrup', amount: exact(15) },
			{ ingredient: 'Whipped heavy cream', amount: qualitative('to_taste'), optional: true },
		],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'heatproof_mug',
			actions: [
				{ type: 'prepare_glass', mode: 'warm' },
				{
					type: 'add',
					target: 'serving',
					items: [ml('Irish whiskey'), ml('Brewed coffee'), ml('Demerara syrup')],
				},
				{ type: 'stir' },
				{ type: 'add', target: 'serving', items: [bare('Whipped heavy cream')] },
			],
		},
	},
	{
		names: { en: 'Strawberry caipiroska', pt: 'Caipiroska de morango' },
		ingredients: [
			{ ingredient: 'Vodka', amount: exact(60) },
			{ ingredient: 'Strawberry', amount: exact(4, 'unit') },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
		],
		garnishes: [{ ingredient: 'Strawberry', amount: exact(1, 'unit') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [unitOf('Strawberry', 'unit'), ml('Rich syrup')] },
				{ type: 'muddle', intensity: 'vigorous' },
				{ type: 'add', target: 'mixing', items: [ml('Lime juice'), ml('Vodka')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Strawberry', 'unit')] },
			],
		},
	},
	{
		names: { en: 'Shaken caipiroska', pt: 'Caipiroska batida' },
		ingredients: [
			{ ingredient: 'Vodka', amount: exact(60) },
			{ ingredient: 'Lime juice', amount: exact(30) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
		],
		garnishes: [{ ingredient: 'Lime', amount: exact(1, 'slice') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [ml('Lime juice'), ml('Rich syrup'), ml('Vodka')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Aperol spritz', pt: 'Aperol spritz' },
		ingredients: [
			{ ingredient: 'Aperol', amount: exact(60) },
			{ ingredient: 'Prosecco', amount: exact(90) },
			{ ingredient: 'Sparkling water', amount: exact(30) },
			{ ingredient: 'Orange juice', amount: exact(20), optional: true },
		],
		garnishes: [{ ingredient: 'Orange', amount: exact(2, 'slice') }],
		preparation: {
			// Built in the glass.
			mixingVessel: 'serving_glass',
			servingGlass: 'wine',
			actions: [
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{
					type: 'add',
					target: 'serving',
					items: [ml('Prosecco'), ml('Orange juice'), ml('Aperol'), ml('Sparkling water')],
				},
				{ type: 'stir', intensity: 'gentle' },
				{ type: 'garnish', items: [garnish('Orange', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Strawberry sakerinha', pt: 'Saquerinha de morango' },
		ingredients: [
			{ ingredient: 'Sake', amount: exact(75) },
			{ ingredient: 'Strawberry', amount: exact(4, 'unit') },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Rich syrup', amount: exact(15) },
		],
		garnishes: [{ ingredient: 'Strawberry', amount: exact(1, 'unit') }],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [unitOf('Strawberry', 'unit'), ml('Rich syrup')] },
				{ type: 'muddle', intensity: 'vigorous' },
				{ type: 'add', target: 'mixing', items: [ml('Lime juice'), ml('Sake')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', seconds: 10 },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Strawberry', 'unit')] },
			],
		},
	},
	{
		names: { en: 'Margarita', pt: 'Margarita' },
		ingredients: [
			{ ingredient: 'Blanco tequila', amount: exact(50) },
			{ ingredient: 'Triple sec', amount: exact(20) },
			{ ingredient: 'Lime juice', amount: exact(20) },
			{ ingredient: 'Agave syrup', amount: qualitative('to_taste', 5) },
		],
		garnishes: [
			{ ingredient: 'Lime', amount: exact(1, 'slice') },
			{ ingredient: 'Salt', amount: none },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{ type: 'prepare_glass', mode: 'chill' },
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Lime juice'), ml('Triple sec'), ml('Agave syrup'), ml('Blanco tequila')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', seconds: SHAKE_SECONDS },
				{ type: 'prepare_glass', mode: 'rim', item: garnish('Salt'), coverage: 'half' },
				{ type: 'strain', kind: 'double' },
				{ type: 'garnish', items: [garnish('Lime', 'slice')] },
			],
		},
	},
	{
		names: { en: 'Passion paper plane', pt: 'Passion paper plane' },
		ingredients: [
			{ ingredient: 'Bourbon whiskey', amount: exact(45) },
			{ ingredient: 'Aperol', amount: exact(20) },
			{ ingredient: 'Passion fruit purée', amount: exact(30) },
			{ ingredient: 'Lime juice', amount: exact(15) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'highball',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Bourbon whiskey'), ml('Aperol'), ml('Passion fruit purée'), ml('Lime juice')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double' },
			],
		},
	},
	{
		names: { en: 'Jasmine', pt: 'Jasmine' },
		ingredients: [
			{ ingredient: 'Gin', amount: exact(45) },
			{ ingredient: 'Lemon juice', amount: exact(20) },
			{ ingredient: 'Triple sec', amount: exact(15) },
			{ ingredient: 'Campari', amount: exact(10) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Lemon juice'), ml('Triple sec'), ml('Gin'), ml('Campari')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'prepare_glass', mode: 'chill' },
				{ type: 'strain', kind: 'double' },
			],
		},
	},
	{
		names: { en: 'Cosmopolitan', pt: 'Cosmopolitan' },
		ingredients: [
			{ ingredient: 'Cranberry juice', amount: exact(30) },
			{ ingredient: 'Lime juice', amount: exact(15) },
			{ ingredient: 'Vodka', amount: exact(45) },
			{ ingredient: 'Triple sec', amount: exact(15) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [
				{
					type: 'add',
					target: 'mixing',
					items: [ml('Lime juice'), ml('Cranberry juice'), ml('Vodka'), ml('Triple sec')],
				},
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', seconds: SHAKE_SECONDS },
				{ type: 'prepare_glass', mode: 'chill' },
				{ type: 'strain', kind: 'double' },
			],
		},
	},
	{
		names: { en: 'Bramble', pt: 'Bramble' },
		ingredients: [
			{ ingredient: 'Blackberry', amount: exact(6, 'unit') },
			{ ingredient: 'Gin', amount: exact(50) },
			{ ingredient: 'Lemon juice', amount: exact(25) },
			{ ingredient: 'Simple syrup', amount: exact(12.5) },
			{ ingredient: 'Blackberry liqueur', amount: exact(15) },
		],
		preparation: {
			mixingVessel: 'shaker',
			servingGlass: 'rocks',
			actions: [
				// The blackberries are muddled at the bottom of the serving glass, and the rest is shaken apart.
				{ type: 'add', target: 'serving', items: [unitOf('Blackberry', 'unit')] },
				{ type: 'muddle', target: 'serving', intensity: 'gentle' },
				{ type: 'add', target: 'mixing', items: [ml('Gin'), ml('Lemon juice'), ml('Simple syrup')] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'shake', intensity: 'vigorous', seconds: SHAKE_SECONDS },
				{ type: 'add_ice', target: 'serving', kind: 'cubes' },
				{ type: 'strain', kind: 'double', overIce: true },
				{ type: 'add_ice', target: 'serving', kind: 'crushed' },
				{
					type: 'custom',
					items: [ml('Blackberry liqueur')],
					into: 'serving',
					text: {
						en: 'Drizzle the blackberry liqueur over the crushed ice.',
						pt: 'Regue o licor de amora por cima do gelo picado.',
					},
				},
			],
		},
	},
];

/** Resolves a unit English name to the id stored on the already-seeded ingredient that uses it. */
const resolveUnitId = (unitName: string): string => {
	for (const ingredient of ingredientsMap.values()) {
		const unit = ingredient.units.find((candidate) => candidate.translations.en.name === unitName);
		if (unit) return unit.id;
	}
	throw new Error(`Missing seeded unit: ${unitName}`);
};

const resolveIngredientId = (name: string): string => {
	const ingredient = ingredientsMap.get(name as Parameters<typeof ingredientsMap.get>[0]);
	if (!ingredient) throw new Error(`Missing seeded ingredient: ${name}`);
	return ingredient.id;
};

const toAmountInput = (amount: SeedAmount): DrinkIngredientInput['amount'] => {
	switch (amount.type) {
		case DrinkIngredientAmountTypes.exact:
			return { type: amount.type, quantity: amount.quantity, unitId: resolveUnitId(amount.unit) };
		case DrinkIngredientAmountTypes.qualitative:
			return {
				type: amount.type,
				qualifier: amount.qualifier,
				...(amount.quantity === undefined ? {} : { quantity: amount.quantity }),
				...(amount.unit === undefined ? {} : { unitId: resolveUnitId(amount.unit) }),
			};
		case DrinkIngredientAmountTypes.none:
			return { type: amount.type };
	}
};

const isSeedRef = (value: unknown): value is SeedRef =>
	typeof value === 'object' && value !== null && 'list' in value && 'ingredient' in value;

/** Replaces every `SeedRef` of a plan (at any depth) by a reference made of ids. */
const resolvePlanRefs = (value: unknown): unknown => {
	if (isSeedRef(value)) {
		return {
			list: value.list,
			ingredientId: resolveIngredientId(value.ingredient),
			...(value.unit === undefined ? {} : { unitId: resolveUnitId(value.unit) }),
			...(value.unitDisplay === undefined ? {} : { unitDisplay: value.unitDisplay }),
		};
	}
	if (Array.isArray(value)) return value.map(resolvePlanRefs);
	if (typeof value === 'object' && value !== null) {
		return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, resolvePlanRefs(entry)]));
	}
	return value;
};

const toCreateDrink = (drink: SeedDrink): Omit<CreateDrinkCommand, 'actor'> => ({
	translations: { en: { name: drink.names.en }, pt: { name: drink.names.pt } },
	ingredients: drink.ingredients.map((line): DrinkIngredientInput => ({
		ingredientId: resolveIngredientId(line.ingredient),
		amount: toAmountInput(line.amount),
		optional: line.optional ?? false,
	})),
	garnishes: (drink.garnishes ?? []).map((line): DrinkGarnishInput => ({
		ingredientId: resolveIngredientId(line.ingredient),
		amount: toAmountInput(line.amount),
	})),
	preparation: resolvePlanRefs(drink.preparation) as PreparationPlan,
});

export async function insertDrinks(actor: Actor) {
	try {
		const service = resolveCreateDrinkService();
		for (const drink of drinks) {
			await service.execute({ ...toCreateDrink(drink), actor });
		}
		logger.info('Drinks inserted successfully');
	} catch (error) {
		logger.error({ err: error }, 'Error inserting drinks');
		throw error;
	}
}
