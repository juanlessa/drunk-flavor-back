import { describe, expect, it } from 'vitest';
import { buildMethod } from '@/core/drinks/modules/preparation';
import { drink, exact, garnishLine, garnishRef, ingredients as i, line, ml } from './testing/preparation.fixtures';

const recipe = drink([line(i.gin, exact(60))], [garnishLine(i.cherry)]);

describe('buildMethod result', () => {
	it('gives no method for a plan with errors, and still lists its warnings', () => {
		const result = buildMethod(recipe, {
			mixingVessel: 'shaker',
			servingGlass: 'coupe',
			actions: [{ type: 'add', target: 'mixing', items: [ml(i.gin)] }],
		});

		expect(result.ok).toBe(false);
		expect(result).not.toHaveProperty('method');
		expect(result.ok ? [] : result.errors.map(({ code }) => code)).toEqual(['nothing_served']);
		expect(result.warnings.map(({ code }) => code)).toEqual(['unused_garnish', 'contents_left_in_mixing_vessel']);
	});

	it('writes the method of a plan with only warnings, and returns the warnings next to it', () => {
		const result = buildMethod(recipe, {
			mixingVessel: 'serving_glass',
			servingGlass: 'rocks',
			actions: [
				{ type: 'add', target: 'mixing', items: [ml(i.gin)] },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'add_ice', target: 'mixing', kind: 'cubes' },
				{ type: 'garnish', items: [garnishRef(i.cherry)] },
			],
		});

		expect(result.ok).toBe(true);
		expect(result.ok && result.method.en).toBe(
			'In a rocks glass, add gin, then add ice cubes. Add ice cubes. Garnish with cherry.',
		);
		expect(result.warnings).toEqual([{ severity: 'warning', code: 'ice_already_present', actionIndex: 2 }]);
	});

	it('returns one entry per sentence, also when an action needs more than one', () => {
		const result = buildMethod(
			drink([line(i.gin, exact(60)), line(i.syrup, exact(10), true), line(i.limeJuice, exact(20), true)]),
			{
				mixingVessel: 'serving_glass',
				servingGlass: 'rocks',
				actions: [{ type: 'add', target: 'mixing', items: [ml(i.gin), ml(i.syrup), ml(i.limeJuice)] }],
			},
		);
		expect(result.ok && result.sentences.en).toEqual([
			'In a rocks glass, add gin.',
			'Add simple syrup and lime juice, if desired.',
		]);
		expect(result.ok && result.method.en).toBe(
			'In a rocks glass, add gin. Add simple syrup and lime juice, if desired.',
		);
	});
	it('never throws for a plan that makes no sense', () => {
		expect(() => buildMethod(recipe, { mixingVessel: 'shaker', servingGlass: 'coupe', actions: [] })).not.toThrow();
	});
});
