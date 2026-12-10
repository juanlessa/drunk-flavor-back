import { IngredientKinds } from '@/core/drinks/constants/ingredient.constants';
import { PreparationRecipeItem } from '@/core/drinks/modules/preparation/entities/preparationDrink.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { getItemQuantity, getItemUnit } from '@/core/drinks/modules/preparation/helpers/recipe.helpers';
import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { ArticleKind, PreparationLocale } from '@/core/drinks/modules/preparation/locale/types';

// Quantities are never repeated in the method: the drink already lists them in its ingredients.

/**
 * Seeded names are capitalized ("Silver rum"); mid-sentence they are lowercased, except branded products.
 * A proper name that is not a product ("Gabriela") has to be registered as branded to keep its capital.
 */
const getItemName = ({ ingredient }: PreparationRecipeItem, locale: PreparationLocale, plural = false): string => {
	const translation = ingredient.translations[locale.code];
	const name = plural ? (translation.namePlural ?? translation.name) : translation.name;
	return ingredient.kind === IngredientKinds.branded ? name : name.toLowerCase();
};

/** The unit and quantity of a line, when it has both. */
const getMeasure = (item: PreparationRecipeItem) => {
	const unit = getItemUnit(item);
	const quantity = getItemQuantity(item);
	return unit && quantity !== undefined ? { unit, quantity } : undefined;
};

const isPlural = (quantity: number, locale: PreparationLocale): boolean =>
	new Intl.PluralRules(locale.intl).select(quantity) !== 'one';

/**
 * Writes a recipe item the way an action mentions it.
 *
 * By default the item is its name with an article ("a vodka"). A counted item reads differently:
 * - a unit that stands for the ingredient itself ("useIngredientName") is written as the ingredient, in the
 *   number of the quantity ("a cherry", "cherries");
 * - when the unit is to be named (`UsedItem.withUnit`) the unit takes over and agrees in number with the quantity
 *   ("a wedge of lime", "wedges of lime"). A unit that follows the ingredient in this language
 *   ("ingredientFirst") is written after its name ("a coffee bean", "basil leaves").
 *
 * A counted item takes an indefinite article when singular and none when plural, whatever article the action
 * asked for: "add a pinch of salt", "garnish with a cherry", "add mint leaves". The quantity itself is not repeated.
 *
 * An indefinite article only makes sense for a counted item; a bare name stays bare ("com hortelã").
 */
export const formatItem = ({ item, withUnit }: UsedItem, locale: PreparationLocale, kind: ArticleKind): string => {
	const gender = item.ingredient.translations[locale.code].gender;
	const measure = getMeasure(item);
	const countedKind = kind === 'none' ? 'none' : 'indefinite';

	if (measure?.unit.useIngredientName) {
		const plural = isPlural(measure.quantity, locale);
		const name = getItemName(item, locale, plural);
		return words(locale.article({ gender, plural, kind: countedKind, following: name }), name);
	}

	if (withUnit && measure) {
		const { unit, quantity } = measure;
		const translation = unit.translations[locale.code];
		const plural = isPlural(quantity, locale);
		const unitName = plural ? translation.namePlural : translation.name;
		const name = getItemName(item, locale);

		if (translation.ingredientFirst) {
			const article = locale.article({ gender: translation.gender, plural, kind: countedKind, following: name });
			return words(article, name, unitName);
		}
		const article = locale.article({ gender: translation.gender, plural, kind: countedKind, following: unitName });
		return words(article, unitName, locale.of, name);
	}

	const articleKind = kind === 'indefinite' ? 'none' : kind;
	return words(locale.article({ gender, plural: false, kind: articleKind }), getItemName(item, locale));
};
