import { CreateIngredientCommand } from '@/core/drinks/useCases/ingredients/create/createIngredient.dtos';
import { resolveCreateIngredientService } from '@/core/drinks/useCases/ingredients/create/createIngredient.container';
import { Ingredient } from '@/core/drinks/entities/ingredient.entity';
import { Actor } from '@/shared/accessControl/actor.types';
import { logger } from '@/shared/providers/logger';
import { categoriesMap } from './categories';
import { unitsMap } from './units';

/**
 * Seed ingredients described by category and unit English names. The names are resolved to ids
 * from the created categories/units when the seed runs. `units` lists the allowed units in display
 * order; an empty list means the ingredient is not measurable (e.g. a foam).
 */
type SeedIngredient = {
	translations: CreateIngredientCommand['translations'];
	category: string;
	units: readonly string[];
	kind?: CreateIngredientCommand['kind'];
	brand?: string;
};

const ingredients = [
	{
		translations: {
			en: { name: 'Gabriela', description: 'clove and cinnamon cachaça' },
			pt: { name: 'Gabriela', description: 'Cachaça de cravo e canela', gender: 'feminine' },
		},
		category: 'Cachaça',
		units: ['milliliter'],
		kind: 'branded',
		brand: 'Gabriela',
	},
	{
		translations: { en: { name: 'Espresso' }, pt: { name: 'Café expresso', gender: 'masculine' } },
		category: 'Coffee',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Gin' }, pt: { name: 'Gin', gender: 'masculine' } },
		category: 'Gin',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Mint' }, pt: { name: 'Hortelã', gender: 'feminine' } },
		category: 'Herb',
		units: ['leaf', 'sprig'],
	},
	{
		translations: { en: { name: 'Basil' }, pt: { name: 'Manjericão', gender: 'masculine' } },
		category: 'Herb',
		units: ['leaf'],
	},
	{
		translations: { en: { name: 'Coconut liqueur' }, pt: { name: 'Batida de coco', gender: 'feminine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Coffee liqueur' }, pt: { name: 'Licor de café', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Licor 43', description: 'Spanish vanilla and citrus liqueur' },
			pt: { name: 'Licor 43', description: 'Licor espanhol de baunilha e frutas cítricas', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
		kind: 'branded',
		brand: 'Licor 43',
	},
	{
		translations: { en: { name: 'Limoncello' }, pt: { name: 'Limoncello', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Peach liqueur' }, pt: { name: 'Licor de pêssego', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Triple sec', description: 'Orange liqueur' },
			pt: { name: 'Triple sec', description: 'Licor de laranja', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Passion fruit purée' }, pt: { name: 'Polpa de maracujá', gender: 'feminine' } },
		category: 'Pulp',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Sake' }, pt: { name: 'Saquê', gender: 'masculine' } },
		category: 'Sake',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Lime juice' }, pt: { name: 'Suco de limão', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Orange juice' }, pt: { name: 'Suco de laranja', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Pineapple juice' }, pt: { name: 'Suco de abacaxi', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Watermelon juice' }, pt: { name: 'Suco de melancia', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Vodka' }, pt: { name: 'Vodka', gender: 'feminine' } },
		category: 'Vodka',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Whisky' }, pt: { name: 'Whisky', gender: 'masculine' } },
		category: 'Whisky',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Grenadine', description: 'Pomegranate syrup' },
			pt: { name: 'Grenadine', description: 'Xarope de romã', gender: 'masculine' },
		},
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Simple syrup' }, pt: { name: 'Xarope simples', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Tonic water' }, pt: { name: 'Água tônica', gender: 'feminine' } },
		category: 'Soft drink',
		units: ['milliliter'],
	},
	// Garnishes and finishing touches used by the preparation plans.
	{
		translations: {
			en: { name: 'Lime', namePlural: 'Limes' },
			pt: { name: 'Limão', namePlural: 'Limões', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit', 'wedge', 'slice'],
	},
	{
		translations: {
			en: { name: 'Watermelon', namePlural: 'Watermelons' },
			pt: { name: 'Melancia', namePlural: 'Melancias', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit', 'wedge'],
	},
	{
		translations: {
			en: { name: 'Cherry', namePlural: 'Cherries' },
			pt: { name: 'Cereja', namePlural: 'Cerejas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Passion fruit', namePlural: 'Passion fruits' },
			pt: { name: 'Maracujá', namePlural: 'Maracujás', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Chili salt', description: 'Salt mixed with chili powder' },
			pt: { name: 'Sal com chili', description: 'Sal misturado com pimenta chili em pó', gender: 'masculine' },
		},
		category: 'Spice',
		units: [],
	},
	{
		translations: { en: { name: 'Coffee' }, pt: { name: 'Café', gender: 'masculine' } },
		category: 'Coffee',
		units: ['bean'],
	},
	{
		translations: {
			en: { name: 'Rich syrup', description: 'Sugar syrup made with two parts sugar to one part water' },
			pt: {
				name: 'Xarope enriquecido',
				description: 'Xarope de açúcar feito com duas partes de açúcar para uma de água',
				gender: 'masculine',
			},
		},
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Ginger beer' }, pt: { name: 'Ginger beer', gender: 'feminine' } },
		category: 'Soft drink',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Agave syrup' }, pt: { name: 'Xarope de agave', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Ginger foam' }, pt: { name: 'Espuma de gengibre', gender: 'feminine' } },
		category: 'Foam',
		units: [],
	},
	{
		translations: { en: { name: 'Ginger syrup' }, pt: { name: 'Xarope de gengibre', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Amaretto', description: 'Italian almond-flavored liqueur' },
			pt: { name: 'Amaretto', description: 'Licor italiano com sabor de amêndoa', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'White rum',
				description: 'Light, smooth rum with little or no aging, also called silver or light rum',
			},
			pt: {
				name: 'Rum branco',
				description:
					'Rum leve e suave, com pouco ou nenhum envelhecimento; também chamado de rum prata ou claro',
				gender: 'masculine',
			},
		},
		category: 'Rum',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Dark rum', description: 'Full-bodied rum with a deep, rich flavor, usually aged in barrels' },
			pt: {
				name: 'Rum escuro',
				description: 'Rum de corpo cheio e sabor intenso, geralmente envelhecido em barris',
				gender: 'masculine',
			},
		},
		category: 'Rum',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'Blanco tequila',
				description: 'Unaged or rested for less than two months, with the freshest agave flavor',
			},
			pt: {
				name: 'Tequila blanco',
				description:
					'Sem envelhecimento ou descansada por menos de dois meses; também chamada de tequila prata',
				gender: 'feminine',
			},
		},
		category: 'Tequila',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'Reposado tequila',
				description: 'Rested in oak for two to twelve months, with light vanilla and spice notes',
			},
			pt: {
				name: 'Tequila reposado',
				description: 'Descansada em carvalho por dois a doze meses, com leves notas de baunilha e especiarias',
				gender: 'feminine',
			},
		},
		category: 'Tequila',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Añejo tequila', description: 'Aged in oak for one to three years, richer and darker' },
			pt: {
				name: 'Tequila añejo',
				description: 'Envelhecida em carvalho por um a três anos, mais encorpada e escura',
				gender: 'feminine',
			},
		},
		category: 'Tequila',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'White cachaça', description: 'Clear cachaça, not aged in wood' },
			pt: {
				name: 'Cachaça branca',
				description: 'Cachaça incolor, sem passagem por madeira; também chamada de prata',
				gender: 'feminine',
			},
		},
		category: 'Cachaça',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'Aged cachaça',
				description: 'At least half aged in wooden barrels of up to 700 liters for at least one year',
			},
			pt: {
				name: 'Cachaça envelhecida',
				description:
					'No mínimo metade envelhecida em barris de madeira de até 700 litros por pelo menos um ano',
				gender: 'feminine',
			},
		},
		category: 'Cachaça',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Blackberry liqueur' }, pt: { name: 'Licor de amora', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Blackberry syrup' }, pt: { name: 'Xarope de amora', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Strawberry syrup' }, pt: { name: 'Xarope de morango', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Honey syrup', description: 'Honey diluted with water' },
			pt: { name: 'Xarope de mel', description: 'Mel diluído em água', gender: 'masculine' },
		},
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Cola', description: 'Cola-flavored soft drink' },
			pt: { name: 'Refrigerante de cola', gender: 'masculine' },
		},
		category: 'Soft drink',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Fleur de sel' }, pt: { name: 'Flor de sal', gender: 'feminine' } },
		category: 'Spice',
		units: ['pinch'],
	},
	{
		translations: {
			en: { name: "Jack Daniel's", description: 'Tennessee whiskey' },
			pt: { name: "Jack Daniel's", description: 'Tennessee whisky', gender: 'masculine' },
		},
		category: 'Whisky',
		units: ['milliliter'],
		kind: 'branded',
		brand: "Jack Daniel's",
	},
	{
		translations: {
			en: { name: 'Strawberry', namePlural: 'Strawberries' },
			pt: { name: 'Morango', namePlural: 'Morangos', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Blackberry', namePlural: 'Blackberries' },
			pt: { name: 'Amora', namePlural: 'Amoras', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Blueberry', namePlural: 'Blueberries' },
			pt: { name: 'Mirtilo', namePlural: 'Mirtilos', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Raspberry', namePlural: 'Raspberries' },
			pt: { name: 'Framboesa', namePlural: 'Framboesas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Orange', namePlural: 'Oranges' },
			pt: { name: 'Laranja', namePlural: 'Laranjas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit', 'slice', 'wedge'],
	},
	{
		translations: {
			en: { name: 'Lemon', namePlural: 'Lemons' },
			pt: { name: 'Limão-siciliano', namePlural: 'Limões-sicilianos', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit', 'slice', 'wedge'],
	},
	{
		translations: {
			en: { name: 'Grape', namePlural: 'Grapes' },
			pt: { name: 'Uva', namePlural: 'Uvas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Lychee', namePlural: 'Lychees' },
			pt: { name: 'Lichia', namePlural: 'Lichias', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Kiwi', namePlural: 'Kiwis' },
			pt: { name: 'Kiwi', namePlural: 'Kiwis', gender: 'masculine' },
		},
		category: 'Fruit',
		units: ['unit', 'slice'],
	},
	{
		translations: {
			en: { name: 'Olive', namePlural: 'Olives' },
			pt: { name: 'Azeitona', namePlural: 'Azeitonas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: {
			en: { name: 'Blue curaçao', description: 'Orange liqueur colored blue' },
			pt: { name: 'Curaçau blue', description: 'Licor de laranja de cor azul', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Aperol', description: 'Italian bitter orange aperitif' },
			pt: { name: 'Aperol', description: 'Aperitivo italiano amargo de laranja', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
		kind: 'branded',
		brand: 'Aperol',
	},
	{
		translations: {
			en: { name: 'Demerara syrup' },
			pt: { name: 'Xarope de açúcar demerara', gender: 'masculine' },
		},
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Baileys', description: 'Irish cream liqueur' },
			pt: { name: 'Baileys', description: 'Licor irlandês de creme e whisky', gender: 'masculine' },
		},
		category: 'Liqueur',
		units: ['milliliter'],
		kind: 'branded',
		brand: 'Baileys',
	},
	{
		translations: {
			en: { name: 'Brewed coffee', description: 'Filter or drip coffee' },
			pt: { name: 'Café coado', description: 'Café filtrado', gender: 'masculine' },
		},
		category: 'Coffee',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Whipped heavy cream', description: 'Lightly whipped fresh cream' },
			pt: {
				name: 'Creme de leite fresco batido',
				description: 'Creme de leite fresco batido em ponto suave',
				gender: 'masculine',
			},
		},
		category: 'Dairy',
		units: ['milliliter', 'gram'],
	},
	{
		translations: {
			en: { name: 'Heavy cream', description: 'High-fat fresh dairy cream, also known as double cream' },
			pt: {
				name: 'Creme de leite fresco',
				description: 'Pasteurizado com alto teor de gordura',
				gender: 'masculine',
			},
		},
		category: 'Dairy',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Sweetened condensed milk' },
			pt: { name: 'Leite condensado', gender: 'masculine' },
		},
		category: 'Dairy',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'Irish whiskey',
				description: 'Triple-distilled, known for its smooth and approachable profile',
			},
			pt: {
				name: 'Whiskey irlandês',
				description: 'tipicamente com tripla destilação e perfil leve e suave',
				gender: 'masculine',
			},
		},
		category: 'Whisky',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Bourbon whiskey' }, pt: { name: 'Whiskey bourbon', gender: 'masculine' } },
		category: 'Whisky',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Sparkling water' }, pt: { name: 'Água com gás', gender: 'feminine' } },
		category: 'Soft drink',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Lemon-lime soda' },
			pt: { name: 'Refrigerante sabor limão', gender: 'masculine' },
		},
		category: 'Soft drink',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Prosecco' }, pt: { name: 'Prosecco', gender: 'masculine' } },
		category: 'Sparkling wine',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Salt' }, pt: { name: 'Sal', gender: 'masculine' } },
		category: 'Spice',
		units: [],
	},
	{
		translations: { en: { name: 'Blueberry liqueur' }, pt: { name: 'Licor de mirtilo', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Blueberry syrup' }, pt: { name: 'Xarope de mirtilo', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Jaboticaba syrup' }, pt: { name: 'Xarope de jaboticaba', gender: 'masculine' } },
		category: 'Syrup',
		units: ['milliliter'],
	},
	{
		translations: { en: { name: 'Jaboticaba liqueur' }, pt: { name: 'Licor de jaboticaba', gender: 'masculine' } },
		category: 'Liqueur',
		units: ['milliliter'],
	},
	{
		translations: {
			en: { name: 'Jaboticaba', namePlural: 'Jaboticabas' },
			pt: { name: 'Jaboticaba', namePlural: 'Jaboticabas', gender: 'feminine' },
		},
		category: 'Fruit',
		units: ['unit'],
	},
	{
		translations: { en: { name: 'Lemon juice' }, pt: { name: 'Suco de limão-siciliano', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
	{
		translations: {
			en: {
				name: 'Campari',
				description: 'Italian bitter aperitif with an intense bitter taste and herbal and orange notes',
			},
			pt: {
				name: 'Campari',
				description: 'Aperitivo amargo italiano com sabor intenso e notas herbais e de laranja',
				gender: 'masculine',
			},
		},
		category: 'Liqueur',
		units: ['milliliter'],
		kind: 'branded',
		brand: 'Campari',
	},
	{
		translations: { en: { name: 'Cranberry juice' }, pt: { name: 'Suco de cranberry', gender: 'masculine' } },
		category: 'Juice',
		units: ['milliliter'],
	},
] as const satisfies readonly SeedIngredient[];

type IngredientEnName = (typeof ingredients)[number]['translations']['en']['name'];

/** Created ingredients keyed by their raw English name, for drinks.ts to reference. */
export const ingredientsMap = new Map<IngredientEnName, Ingredient>();

export async function insertIngredients(actor: Actor) {
	try {
		const service = resolveCreateIngredientService();
		for (const ingredient of ingredients) {
			const category = categoriesMap.get(ingredient.category);
			if (!category) throw new Error(`Missing seeded category: ${ingredient.category}`);
			const unitIds = ingredient.units.map((unitName) => {
				const unit = unitsMap.get(unitName);
				if (!unit) throw new Error(`Missing seeded unit: ${unitName}`);
				return unit.id;
			});
			const created = await service.execute({
				translations: ingredient.translations,
				categoryId: category.id,
				unitIds,
				actor,
				...('kind' in ingredient ? { kind: ingredient.kind } : {}),
				...('brand' in ingredient ? { brand: ingredient.brand } : {}),
			});
			ingredientsMap.set(ingredient.translations.en.name, created);
		}
		logger.info('Ingredients inserted successfully');
	} catch (error) {
		logger.error({ err: error }, 'Error inserting ingredients');
		throw error;
	}
}
