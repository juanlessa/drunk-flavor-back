import { describe, expect, it } from 'vitest';
import { preparationLocales } from '@/core/drinks/modules/preparation/locale';
import { Clause } from './clause.types';
import { composeSentences } from './composeSentences';

const { en, pt } = preparationLocales;

describe('composeSentences', () => {
	it('writes a clause as a sentence, led by its location', () => {
		expect(composeSentences([{ text: 'Add vodka', location: 'in a shaker' }], en)).toEqual([
			'In a shaker, add vodka.',
		]);
		expect(composeSentences([{ text: 'Adicione a vodka', location: 'em uma coqueteleira' }], pt)).toEqual([
			'Em uma coqueteleira, adicione a vodka.',
		]);
		expect(composeSentences([{ text: 'Shake' }], en)).toEqual(['Shake.']);
	});

	it('writes nothing for no clauses', () => {
		expect(composeSentences([], en)).toEqual([]);
	});

	it('joins the clauses that follow one another in a sentence, with the connector of the language', () => {
		const clauses: Clause[] = [{ text: 'Add vodka', location: 'in a shaker' }, { text: 'Add ice cubes' }];
		expect(composeSentences(clauses, en)).toEqual(['In a shaker, add vodka, then add ice cubes.']);
		expect(composeSentences([{ text: 'Agite' }, { text: 'Coe a mistura' }], pt)).toEqual([
			'Agite e, em seguida, coe a mistura.',
		]);
	});

	it('starts a sentence when a clause names another location', () => {
		const clauses: Clause[] = [
			{ text: 'Add vodka', location: 'in a shaker' },
			{ text: 'Add ice cubes', location: 'in a rocks glass' },
		];
		expect(composeSentences(clauses, en)).toEqual(['In a shaker, add vodka.', 'In a rocks glass, add ice cubes.']);
	});

	it('starts a sentence when a clause asks for one', () => {
		const clauses: Clause[] = [
			{ text: 'Add vodka', location: 'in a shaker' },
			{ text: 'Add syrup, if desired', breaksSentence: true },
		];
		expect(composeSentences(clauses, en)).toEqual(['In a shaker, add vodka.', 'Add syrup, if desired.']);
	});

	it('keeps a standalone clause as written and joins nothing to it', () => {
		const clauses: Clause[] = [
			{ text: 'Add vodka' },
			{ text: 'Let the foam settle on top before serving.', standalone: true },
			{ text: 'Garnish with mint' },
		];
		expect(composeSentences(clauses, en)).toEqual([
			'Add vodka.',
			'Let the foam settle on top before serving.',
			'Garnish with mint.',
		]);
	});
});
