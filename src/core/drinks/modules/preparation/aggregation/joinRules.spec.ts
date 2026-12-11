import { describe, expect, it } from 'vitest';
import { PreparationEvent } from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import {
	exact,
	ingredients as i,
	line,
	qualitative,
} from '@/core/drinks/modules/preparation/testing/preparation.fixtures';
import { joinRules } from './joinRules';

const used = (item: ReturnType<typeof line>, optional = false): UsedItem => ({ item, withUnit: false, optional });
const gin = used(line(i.gin, exact(60)));
const lime = used(line(i.limeJuice, exact(20)));
const syrup = used(line(i.syrup, exact(10), true), true);
const tonic = used(line(i.tonic, qualitative('top_up', 120)));

const add = (vessel: 'shaker' | 'serving_glass', ...items: UsedItem[]): PreparationEvent => ({
	type: 'add',
	vessel,
	items,
});
const ice = (vessel: 'shaker' | 'serving_glass'): PreparationEvent => ({ type: 'add_ice', vessel, kind: 'cubes' });
const stir = (vessel: 'shaker' | 'serving_glass'): PreparationEvent => ({ type: 'stir', vessel, intensity: 'gentle' });
const top: PreparationEvent = { type: 'top', item: tonic };

const joins = (previous: PreparationEvent, next: PreparationEvent): boolean =>
	joinRules.some((rule) => rule(previous, next));

describe('joinRules', () => {
	describe('an add and the ice of the same vessel', () => {
		it('join in either order', () => {
			expect(joins(add('shaker', gin, lime), ice('shaker'))).toBe(true);
			expect(joins(ice('serving_glass'), add('serving_glass', gin))).toBe(true);
		});

		it('do not join when the ice goes to another vessel', () => {
			expect(joins(add('shaker', gin), ice('serving_glass'))).toBe(false);
			expect(joins(ice('serving_glass'), add('shaker', gin))).toBe(false);
		});

		it('join when the add writes one optional item in its own phrase', () => {
			expect(joins(add('shaker', gin, syrup), ice('shaker'))).toBe(true);
		});

		it('do not join when the add needs a sentence of its own for its optional items', () => {
			expect(joins(add('shaker', gin, lime, syrup), ice('shaker'))).toBe(false);
			expect(joins(ice('shaker'), add('shaker', gin, lime, syrup))).toBe(false);
		});
	});

	describe('topping up and stirring', () => {
		it('join when the stir is in the serving glass', () => {
			expect(joins(top, stir('serving_glass'))).toBe(true);
		});

		it('do not join when the stir is in another vessel', () => {
			expect(joins(top, stir('shaker'))).toBe(false);
		});

		it('do not join the other way round', () => {
			expect(joins(stir('serving_glass'), top)).toBe(false);
		});
	});

	it('does not join anything else', () => {
		const shake: PreparationEvent = { type: 'shake', dry: false, intensity: 'normal' };
		const strain: PreparationEvent = { type: 'strain', kind: 'single', overIce: false, destination: 'serving' };
		expect(joins(shake, strain)).toBe(false);
		expect(joins(ice('shaker'), shake)).toBe(false);
		expect(joins(add('shaker', gin), add('shaker', lime))).toBe(false);
	});
});
