import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { withCreator, withEditor } from '@/core/drinks/factories/authorship.factories';
import { Types } from 'mongoose';
import { CategoriesRepositoryInMemory } from '@/core/drinks/repositories/inMemory/Categories.repository';
import { IngredientsRepositoryInMemory } from '@/core/drinks/repositories/inMemory/Ingredients.repository';
import { UnitsRepositoryInMemory } from '@/core/drinks/repositories/inMemory/Units.repository';
import { GetDrinkService } from './GetDrink.service';
import { NotFoundError } from '@/shared/error/error.lib';
import { ICategoriesRepository } from '@/core/drinks/repositories/ICategories.repository';
import { IIngredientsRepository } from '@/core/drinks/repositories/IIngredients.repository';
import { IUnitsRepository } from '@/core/drinks/repositories/IUnits.repository';
import { createCategoryFactory } from '@/core/drinks/factories/category.factories';
import { createIngredientFactory } from '@/core/drinks/factories/ingredient.factories';
import { createUnitFactory } from '@/core/drinks/factories/unit.factories';
import { createDrinkFactory, createDrinkIngredientFactory } from '@/core/drinks/factories/drink.factories';
import { IDrinksRepository } from '@/core/drinks/repositories/IDrinks.repository';
import { IStorageProvider } from '@/shared/providers/storage/IStorage.provider';
import { DrinksRepositoryInMemory } from '@/core/drinks/repositories/inMemory/Drinks.repository';
import { Ingredient } from '@/core/drinks/entities/ingredient.entity';
import { MockStorageProvider } from '@/shared/providers/storage/implementations/MockStorage.provider';

let categoriesRepository: ICategoriesRepository;
let ingredientsRepository: IIngredientsRepository;
let unitsRepository: IUnitsRepository;
let drinksRepository: IDrinksRepository;
let storageProvider: IStorageProvider;
let service: GetDrinkService;

const { translations: translationsCategory } = createCategoryFactory();

const { translations: translationsIngredient } = createIngredientFactory();

const { translations } = createDrinkFactory({
	translations: { en: { name: 'Cosmopolitan' }, pt: { name: 'Cosmopolitan' } },
});

let ingredient: Ingredient;

describe('Get Drink', () => {
	beforeEach(async () => {
		vi.clearAllMocks();

		categoriesRepository = new CategoriesRepositoryInMemory();
		ingredientsRepository = new IngredientsRepositoryInMemory();
		unitsRepository = new UnitsRepositoryInMemory();
		drinksRepository = new DrinksRepositoryInMemory();
		storageProvider = new MockStorageProvider();
		service = new GetDrinkService(drinksRepository, storageProvider);

		const category = await categoriesRepository.create(
			withCreator({ translations: translationsCategory, isAlcoholic: false }),
		);
		const unit = await unitsRepository.create(createUnitFactory());
		ingredient = await ingredientsRepository.create(
			withCreator({
				translations: translationsIngredient,
				category: category,
				units: [unit],
			}),
		);
	});

	afterAll(async () => {
		vi.clearAllMocks();
	});

	it('should be able to find a drink', async () => {
		const createdDrink = await drinksRepository.create(
			withCreator({
				translations,
				ingredients: [createDrinkIngredientFactory(ingredient, { quantity: 30 })],
			}),
		);

		const drinkFound = await service.execute({ id: createdDrink.id });

		expect(drinkFound).toBeDefined();
		expect(drinkFound.id).toEqual(createdDrink.id);
	});

	it('should not be able to find a nonexistent drink', async () => {
		const nonexistentId = new Types.ObjectId().toString();

		await expect(service.execute({ id: nonexistentId })).rejects.toBeInstanceOf(NotFoundError);
	});

	it('should be able to add the cover and thumbnail url to a found drink', async () => {
		const createdDrink = await drinksRepository.create(
			withCreator({
				translations,
				ingredients: [createDrinkIngredientFactory(ingredient, { quantity: 30 })],
			}),
		);
		await drinksRepository.update(
			withEditor({
				id: createdDrink.id,
				cover: { name: 'coverFile.png', mimetype: 'image/png', url: '' },
				thumbnail: { name: 'thumbnailFile.jpeg', mimetype: 'image/jpeg', url: '' },
			}),
		);

		const drinkFound = await service.execute({ id: createdDrink.id });

		expect(drinkFound).toBeDefined();
		expect(storageProvider.getFileURL).toHaveBeenCalledTimes(2);
	});
});
