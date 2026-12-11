import { describe, expect, it } from 'vitest';
import { PreparationEvent } from '@/core/drinks/modules/preparation/entities/preparationEvent.entity';
import { UsedItem } from '@/core/drinks/modules/preparation/entities/usedItem.entity';
import { exact, ingredients as i, line } from '@/core/drinks/modules/preparation/testing/preparation.fixtures';
import { JoinRule } from './joinRules';
import { planSentences } from './planSentences';

const used = (item: ReturnType<typeof line>): UsedItem => ({ item, withUnit: false, optional: false });
const gin = used(line(i.gin, exact(60)));
const syrup = used(line(i.syrup, exact(10)));

const addGin: PreparationEvent = { type: 'add', vessel: 'shaker', items: [gin] };
const addSyrup: PreparationEvent = { type: 'add', vessel: 'shaker', items: [syrup] };
const addIce: PreparationEvent = { type: 'add_ice', vessel: 'shaker', kind: 'cubes', fresh: false, onTop: false };
const shake: PreparationEvent = { type: 'shake', dry: false, intensity: 'normal' };
const custom: PreparationEvent = { type: 'custom', text: { en: 'Wait.', pt: 'Aguarde.' } };

const always: JoinRule = () => true;

describe('planSentences', () => {
	it('writes each event in a sentence of its own when there is no rule', () => {
		expect(planSentences([addGin, addIce, shake], [])).toEqual([[addGin], [addIce], [shake]]);
	});

	it('still folds the events of the same type that the action merges', () => {
		expect(planSentences([addGin, addSyrup, shake], [])).toEqual([
			[{ type: 'add', vessel: 'shaker', items: [gin, syrup] }],
			[shake],
		]);
	});

	it('joins the events a rule accepts, keeping their order', () => {
		const addThenIce: JoinRule = (previous, next) => previous.type === 'add' && next.type === 'add_ice';
		expect(planSentences([addGin, addIce, shake], [addThenIce])).toEqual([[addGin, addIce], [shake]]);
	});

	it('asks the rule about the last event of the group', () => {
		const iceThenShake: JoinRule = (previous, next) => previous.type === 'add_ice' && next.type === 'shake';
		expect(planSentences([addGin, addIce, shake], [iceThenShake])).toEqual([[addGin], [addIce, shake]]);
	});

	it('writes no more than two events in a sentence', () => {
		expect(planSentences([addGin, addIce, shake], [always])).toEqual([[addGin, addIce], [shake]]);
	});

	it('never joins the text written by the author, whatever the rules say', () => {
		expect(planSentences([addGin, custom, shake], [always])).toEqual([[addGin], [custom], [shake]]);
	});

	it('plans nothing for no events', () => {
		expect(planSentences([], [always])).toEqual([]);
	});
});
