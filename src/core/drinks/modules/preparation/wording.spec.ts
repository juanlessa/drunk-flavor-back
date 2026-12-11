import { describe, expect, it } from 'vitest';
import { buildMethod } from '@/core/drinks/modules/preparation';
import { wordingCases } from './testing/wording.cases';

// How each technique, style and option reads in both languages. Read the new text before updating an expectation.
const expectedWording: Record<string, { en: string; pt: string; warnings: string[] }> = {
	'garnish style default': {
		en: 'In a rocks glass, add whisky. Garnish with a twist of orange.',
		pt: 'Em um copo baixo, adicione o whisky. Decore com um twist de laranja.',
		warnings: [],
	},
	'garnish style express': {
		en: 'In a rocks glass, add whisky. Express a twist of orange over the drink to release the oils, then use as garnish.',
		pt: 'Em um copo baixo, adicione o whisky. Torça um twist de laranja sobre a bebida para liberar os óleos e use para decorar.',
		warnings: [],
	},
	'garnish style express_and_discard': {
		en: 'In a rocks glass, add whisky. Express a twist of orange over the drink to release the oils, then discard.',
		pt: 'Em um copo baixo, adicione o whisky. Torça um twist de laranja sobre a bebida para liberar os óleos e descarte.',
		warnings: [],
	},
	'garnish style flame': {
		en: 'In a rocks glass, add whisky. Flame a twist of orange over the drink to release the oils, then use as garnish.',
		pt: 'Em um copo baixo, adicione o whisky. Flambe um twist de laranja sobre a bebida para liberar os óleos e use para decorar.',
		warnings: [],
	},
	'garnish style flame_and_discard': {
		en: 'In a rocks glass, add whisky. Flame a twist of orange over the drink to release the oils, then discard.',
		pt: 'Em um copo baixo, adicione o whisky. Flambe um twist de laranja sobre a bebida para liberar os óleos e descarte.',
		warnings: [],
	},
	'garnish style skewer': {
		en: 'In a rocks glass, add whisky. Garnish with a twist of orange on a skewer.',
		pt: 'Em um copo baixo, adicione o whisky. Decore com um twist de laranja em um espeto.',
		warnings: [],
	},
	'garnish style rim_perch': {
		en: 'In a rocks glass, add whisky. Garnish with a twist of orange on the rim.',
		pt: 'Em um copo baixo, adicione o whisky. Decore com um twist de laranja na borda.',
		warnings: [],
	},
	'garnish style float': {
		en: 'In a rocks glass, add whisky. Float a twist of orange on top.',
		pt: 'Em um copo baixo, adicione o whisky. Coloque um twist de laranja por cima.',
		warnings: [],
	},
	'garnish style sprinkle': {
		en: 'In a rocks glass, add whisky. Sprinkle a twist of orange on top.',
		pt: 'Em um copo baixo, adicione o whisky. Polvilhe um twist de laranja por cima.',
		warnings: [],
	},
	'strain single': {
		en: 'In a shaker, add gin, then add ice cubes. Shake, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'strain single over ice': {
		en: 'In a coupe glass, add fresh ice cubes. In a shaker, add gin, then add ice cubes. Shake, then strain the mixture into the coupe glass over the ice.',
		pt: 'Em uma taça coupe, adicione gelo novo em cubos. Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, coe a mistura para dentro da taça coupe sobre o gelo.',
		warnings: [],
	},
	'strain double': {
		en: 'In a shaker, add gin, then add ice cubes. Shake, then double strain the mixture (strainer + fine-mesh strainer) into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, faça uma dupla coagem da mistura (strainer + peneira) para dentro de uma taça coupe.',
		warnings: [],
	},
	'strain double over ice': {
		en: 'In a coupe glass, add fresh ice cubes. In a shaker, add gin, then add ice cubes. Shake, then double strain the mixture (strainer + fine-mesh strainer) into the coupe glass over the ice.',
		pt: 'Em uma taça coupe, adicione gelo novo em cubos. Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, faça uma dupla coagem da mistura (strainer + peneira) para dentro da taça coupe sobre o gelo.',
		warnings: [],
	},
	'strain fine': {
		en: 'In a shaker, add gin, then add ice cubes. Shake, then fine strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, coe a mistura com peneira fina para dentro de uma taça coupe.',
		warnings: [],
	},
	'strain fine over ice': {
		en: 'In a coupe glass, add fresh ice cubes. In a shaker, add gin, then add ice cubes. Shake, then fine strain the mixture into the coupe glass over the ice.',
		pt: 'Em uma taça coupe, adicione gelo novo em cubos. Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, coe a mistura com peneira fina para dentro da taça coupe sobre o gelo.',
		warnings: [],
	},
	'strain none': {
		en: 'In a shaker, add gin, then add ice cubes. Shake, then pour the entire contents, ice included, into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, despeje todo o conteúdo, com o gelo, em uma taça coupe.',
		warnings: ['ice_poured_into_glass'],
	},
	'strain none over ice': {
		en: 'In a coupe glass, add fresh ice cubes. In a shaker, add gin, then add ice cubes. Shake, then pour the entire contents, ice included, into the coupe glass over the ice.',
		pt: 'Em uma taça coupe, adicione gelo novo em cubos. Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, despeje todo o conteúdo, com o gelo, na taça coupe sobre o gelo.',
		warnings: ['ice_poured_into_glass'],
	},
	'shake gentle': {
		en: 'In a shaker, add gin, then add ice cubes. Shake gently, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite gentilmente e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'muddle gentle': {
		en: 'In a shaker, add mint leaves. Muddle gently. Add gin. Strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione folhas de hortelã. Macere gentilmente. Adicione o gin. Coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'shake normal': {
		en: 'In a shaker, add gin, then add ice cubes. Shake, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'muddle normal': {
		en: 'In a shaker, add mint leaves. Muddle. Add gin. Strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione folhas de hortelã. Macere. Adicione o gin. Coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'shake vigorous': {
		en: 'In a shaker, add gin, then add ice cubes. Shake vigorously, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite vigorosamente e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'muddle vigorous': {
		en: 'In a shaker, add mint leaves. Muddle firmly. Add gin. Strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione folhas de hortelã. Macere com firmeza. Adicione o gin. Coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'shake for one second': {
		en: 'In a shaker, add gin, then add ice cubes. Shake for 1 second, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite por 1 segundo e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'shake for several seconds': {
		en: 'In a shaker, add gin, then add ice cubes. Shake for 15 seconds, then strain the mixture into a coupe glass.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite por 15 segundos e, em seguida, coe a mistura para dentro de uma taça coupe.',
		warnings: [],
	},
	'stir for one revolution': {
		en: 'In a rocks glass, add gin, then add ice cubes. Stir for 1 revolution.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos. Mexa por 1 volta.',
		warnings: [],
	},
	'stir for several seconds, gently': {
		en: 'In a rocks glass, add gin, then add ice cubes. Stir gently for 20 seconds.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos. Mexa gentilmente por 20 segundos.',
		warnings: [],
	},
	'chill the glass': {
		en: 'Chill a rocks glass. In the rocks glass, add gin.',
		pt: 'Gele um copo baixo. No copo baixo, adicione o gin.',
		warnings: [],
	},
	'warm the glass': {
		en: 'Warm a rocks glass. In the rocks glass, add gin.',
		pt: 'Aqueça um copo baixo. No copo baixo, adicione o gin.',
		warnings: [],
	},
	'rinse the glass': {
		en: 'Rinse a rocks glass with absinthe and discard the excess. In the rocks glass, add gin.',
		pt: 'Passe o absinto em um copo baixo e descarte o excesso. No copo baixo, adicione o gin.',
		warnings: [],
	},
	'rim the whole glass': {
		en: 'Rim a rocks glass with salt. In the rocks glass, add gin and absinthe.',
		pt: 'Passe o sal na borda de um copo baixo. No copo baixo, adicione o gin e o absinto.',
		warnings: [],
	},
	'rim half of the glass': {
		en: 'Rim half of a rocks glass with salt. In the rocks glass, add gin and absinthe.',
		pt: 'Passe o sal em metade da borda de um copo baixo. No copo baixo, adicione o gin e o absinto.',
		warnings: [],
	},
	'ice cubes': {
		en: 'In a rocks glass, add gin, then add ice cubes.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos.',
		warnings: [],
	},
	'ice crushed': {
		en: 'In a rocks glass, add gin, then add crushed ice.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo picado.',
		warnings: [],
	},
	'ice large_cube': {
		en: 'In a rocks glass, add gin, then add a large ice cube.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione uma pedra grande de gelo.',
		warnings: [],
	},
	'ice sphere': {
		en: 'In a rocks glass, add gin, then add an ice sphere.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione uma esfera de gelo.',
		warnings: [],
	},
	'consecutive adds are written as one sentence': {
		en: 'In a rocks glass, add gin, simple syrup, and lime juice.',
		pt: 'Em um copo baixo, adicione o gin, o xarope simples e o suco de limão.',
		warnings: [],
	},
	'consecutive garnishes of the same style are written as one sentence': {
		en: 'In a rocks glass, add gin, simple syrup, and lime juice. Garnish with a sprig of mint and a wedge of lime.',
		pt: 'Em um copo baixo, adicione o gin, o xarope simples e o suco de limão. Decore com um ramo de hortelã e um gomo de limão.',
		warnings: [],
	},
	'garnishes of different styles stay apart': {
		en: 'In a rocks glass, add gin, simple syrup, and lime juice. Float a sprig of mint on top. Garnish with a wedge of lime on a skewer.',
		pt: 'Em um copo baixo, adicione o gin, o xarope simples e o suco de limão. Coloque um ramo de hortelã por cima. Decore com um gomo de limão em um espeto.',
		warnings: [],
	},
	'a unit is named only when asked, and takes the plural of the quantity': {
		en: 'In a rocks glass, add gin, simple syrup, and lime juice. Garnish with wedges of lime and mint.',
		pt: 'Em um copo baixo, adicione o gin, o xarope simples e o suco de limão. Decore com gomos de limão e hortelã.',
		warnings: [],
	},
	'the english article is "an" before a vowel': {
		en: 'In a rocks glass, add gin. Garnish with an ounce of orange.',
		pt: 'Em um copo baixo, adicione o gin. Decore com uma onça de laranja.',
		warnings: [],
	},
	'a unit in an add takes an indefinite article': {
		en: 'In a rocks glass, add gin and a pinch of fleur de sel.',
		pt: 'Em um copo baixo, adicione o gin e uma pitada de flor de sal.',
		warnings: [],
	},
	'a plural unit in an add takes no article': {
		en: 'In a rocks glass, add gin and pinches of fleur de sel.',
		pt: 'Em um copo baixo, adicione o gin e pitadas de flor de sal.',
		warnings: [],
	},
	'a unit that follows the ingredient in english, singular': {
		en: 'In a rocks glass, add gin. Garnish with a coffee bean.',
		pt: 'Em um copo baixo, adicione o gin. Decore com um grão de café.',
		warnings: [],
	},
	'a unit that follows the ingredient in english, plural': {
		en: 'In a rocks glass, add gin. Garnish with coffee beans.',
		pt: 'Em um copo baixo, adicione o gin. Decore com grãos de café.',
		warnings: [],
	},
	'a unit that follows the ingredient takes "an" before a vowel': {
		en: 'In a rocks glass, add gin. Garnish with an orange leaf.',
		pt: 'Em um copo baixo, adicione o gin. Decore com uma folha de laranja.',
		warnings: [],
	},
	'a unit written as the ingredient, singular': {
		en: 'In a rocks glass, add gin. Garnish with a cherry.',
		pt: 'Em um copo baixo, adicione o gin. Decore com uma cereja.',
		warnings: [],
	},
	'a unit written as the ingredient, plural': {
		en: 'In a rocks glass, add gin. Garnish with cherries.',
		pt: 'Em um copo baixo, adicione o gin. Decore com cerejas.',
		warnings: [],
	},
	'a branded ingredient keeps its capital letter': {
		en: 'In a rocks glass, add Gabriela and gin.',
		pt: 'Em um copo baixo, adicione a Gabriela e o gin.',
		warnings: [],
	},
	'optional ingredients after the required ones get a sentence of their own': {
		en: 'In a rocks glass, add gin and lime juice. Add simple syrup and a pinch of fleur de sel, if desired.',
		pt: 'Em um copo baixo, adicione o gin e o suco de limão. Adicione o xarope simples e uma pitada de flor de sal, se desejar.',
		warnings: [],
	},
	'a single optional ingredient after a single required one is written in the same sentence': {
		en: 'In a rocks glass, add gin and, if desired, lime juice.',
		pt: 'Em um copo baixo, adicione o gin e, se desejar, o suco de limão.',
		warnings: [],
	},
	'an optional ingredient comes after the required ones of adds that are written together': {
		en: 'In a rocks glass, add gin and lime juice. Add simple syrup, if desired.',
		pt: 'Em um copo baixo, adicione o gin e o suco de limão. Adicione o xarope simples, se desejar.',
		warnings: [],
	},
	'an optional ingredient on its own': {
		en: 'In a rocks glass, add gin, then add ice cubes. Add simple syrup, if desired.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos. Adicione o xarope simples, se desejar.',
		warnings: [],
	},
	'an ingredient to taste': {
		en: 'In a rocks glass, add gin. Add simple syrup to taste.',
		pt: 'Em um copo baixo, adicione o gin. Adicione o xarope simples a gosto.',
		warnings: [],
	},
	'an ingredient as needed': {
		en: 'In a rocks glass, add gin. Add lime juice as needed.',
		pt: 'Em um copo baixo, adicione o gin. Adicione o suco de limão conforme necessário.',
		warnings: [],
	},
	'an optional ingredient to taste': {
		en: 'In a rocks glass, add gin. Add simple syrup to taste, if desired.',
		pt: 'Em um copo baixo, adicione o gin. Adicione o xarope simples a gosto, se desejar.',
		warnings: [],
	},
	'topping up': {
		en: 'In a rocks glass, add gin. Top up with tonic water.',
		pt: 'Em um copo baixo, adicione o gin. Complete com a água tônica.',
		warnings: [],
	},
	'topping up to taste': {
		en: 'In a rocks glass, add gin. Top up with tonic water to taste.',
		pt: 'Em um copo baixo, adicione o gin. Complete com a água tônica a gosto.',
		warnings: [],
	},
	'topping up with an optional ingredient': {
		en: 'In a rocks glass, add gin. Top up with tonic water, if desired.',
		pt: 'Em um copo baixo, adicione o gin. Complete com a água tônica, se desejar.',
		warnings: [],
	},
	'a measure is not named, a count is': {
		en: 'In a rocks glass, add gin. Garnish with wedges of lime.',
		pt: 'Em um copo baixo, adicione o gin. Decore com gomos de limão.',
		warnings: [],
	},
	'a counted unit is left out when hidden': {
		en: 'In a rocks glass, add gin. Garnish with lime.',
		pt: 'Em um copo baixo, adicione o gin. Decore com limão.',
		warnings: [],
	},
	'rimming a glass does not name a counted unit on its own': {
		en: 'Rim a rocks glass with salt. In the rocks glass, add gin.',
		pt: 'Passe o sal na borda de um copo baixo. No copo baixo, adicione o gin.',
		warnings: [],
	},
	'rimming a glass names a counted unit when shown': {
		en: 'Rim a rocks glass with a pinch of salt. In the rocks glass, add gin.',
		pt: 'Passe uma pitada de sal na borda de um copo baixo. No copo baixo, adicione o gin.',
		warnings: [],
	},
	'ice before the ingredients is written in the same sentence': {
		en: 'In a rocks glass, add ice cubes, then add gin.',
		pt: 'Em um copo baixo, adicione gelo em cubos e, em seguida, adicione o gin.',
		warnings: [],
	},
	'an add with one optional item shares its sentence with the ice': {
		en: 'In a rocks glass, add gin and, if desired, lime juice, then add ice cubes.',
		pt: 'Em um copo baixo, adicione o gin e, se desejar, o suco de limão e, em seguida, adicione gelo em cubos.',
		warnings: [],
	},
	'an add with several optional items does not share its sentence with the ice': {
		en: 'In a rocks glass, add gin and lime juice. Add simple syrup, if desired. Add ice cubes.',
		pt: 'Em um copo baixo, adicione o gin e o suco de limão. Adicione o xarope simples, se desejar. Adicione gelo em cubos.',
		warnings: [],
	},
	'topping up and stirring are written in the same sentence': {
		en: 'In a rocks glass, add gin, then add ice cubes. Top up with tonic water, then stir gently.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos. Complete com a água tônica e, em seguida, mexa gentilmente.',
		warnings: [],
	},
	'text written by the author is not joined to the actions around it': {
		en: 'In a rocks glass, add gin. Wait a moment. Add ice cubes.',
		pt: 'Em um copo baixo, adicione o gin. Aguarde um instante. Adicione gelo em cubos.',
		warnings: [],
	},
	'garnishes that differ only in where they go are written in the same sentence': {
		en: 'In a rocks glass, add gin, simple syrup, and lime juice. Garnish with a wedge of lime on the rim and a sprig of mint.',
		pt: 'Em um copo baixo, adicione o gin, o xarope simples e o suco de limão. Decore com um gomo de limão na borda e um ramo de hortelã.',
		warnings: [],
	},
	'three garnishes of different placements are written in the same sentence': {
		en: 'In a rocks glass, add gin. Garnish with a wedge of lime on a skewer, a twist of orange, and a sprig of mint on the rim.',
		pt: 'Em um copo baixo, adicione o gin. Decore com um gomo de limão em um espeto, um twist de laranja e um ramo de hortelã na borda.',
		warnings: [],
	},
	'a rimmed glass and its ice are written in the same sentence': {
		en: 'In a shaker, add gin, then add ice cubes. Shake. Rim half of a coupe glass with salt, then add fresh ice cubes. Strain the mixture over the ice.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite. Passe o sal em metade da borda de uma taça coupe e, em seguida, adicione gelo novo em cubos. Coe a mistura sobre o gelo.',
		warnings: [],
	},
	'the ice of the serving glass and the strain over it are written in the same sentence': {
		en: 'In a shaker, add gin, then add ice cubes. Shake. In a coupe glass, add fresh ice cubes, then double strain the mixture (strainer + fine-mesh strainer) over the ice.',
		pt: 'Em uma coqueteleira, adicione o gin e, em seguida, adicione gelo em cubos. Agite. Em uma taça coupe, adicione gelo novo em cubos e, em seguida, faça uma dupla coagem da mistura (strainer + peneira) sobre o gelo.',
		warnings: [],
	},
	'ice of another kind goes on top of the ice already there': {
		en: 'In a rocks glass, add gin, then add ice cubes. Add crushed ice on top.',
		pt: 'Em um copo baixo, adicione o gin e, em seguida, adicione gelo em cubos. Adicione gelo picado por cima.',
		warnings: [],
	},
	'stir from bottom to top': {
		en: 'In a rocks glass, add gin. Stir gently from bottom to top.',
		pt: 'Em um copo baixo, adicione o gin. Mexa gentilmente de baixo para cima.',
		warnings: ['stir_without_ice'],
	},
	'a layer poured into the glass': {
		en: 'In a rocks glass, add gin. Slowly pour blackberry liqueur down the inside wall of the glass or over the back of a bar spoon, so it sinks to the bottom and forms a layer.',
		pt: 'Em um copo baixo, adicione o gin. Despeje o licor de amora lentamente pelas laterais do copo ou pelo dorso da colher de bar, para que desça até o fundo e forme uma camada.',
		warnings: [],
	},
	'a drizzle over the ice': {
		en: 'In a rocks glass, add crushed ice, then add gin. Drizzle blackberry liqueur over the crushed ice.',
		pt: 'Em um copo baixo, adicione gelo picado e, em seguida, adicione o gin. Regue o licor de amora sobre o gelo picado.',
		warnings: [],
	},
	'a drizzle over a drink without ice': {
		en: 'In a rocks glass, add gin. Drizzle blackberry liqueur over the drink.',
		pt: 'Em um copo baixo, adicione o gin. Regue o licor de amora sobre a bebida.',
		warnings: [],
	},
	'an item placed on top': {
		en: 'In a rocks glass, add gin. Place a lime on top.',
		pt: 'Em um copo baixo, adicione o gin. Coloque um limão por cima.',
		warnings: [],
	},
	'a wait for the foam to settle': {
		en: 'In a rocks glass, add gin and blackberry liqueur. Let the foam settle on top before serving. Garnish with a lime.',
		pt: 'Em um copo baixo, adicione o gin e o licor de amora. Deixe a espuma assentar no topo antes de servir. Decore com um limão.',
		warnings: [],
	},
};

describe('wording of the method', () => {
	it('has an expectation for every case', () => {
		expect(Object.keys(expectedWording).sort()).toEqual(wordingCases.map(({ title }) => title).sort());
	});

	it.each(wordingCases)('$title', ({ title, drink, plan }) => {
		const result = buildMethod(drink, plan);

		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const { warnings, ...method } = expectedWording[title];
		expect(result.method).toEqual(method);
		expect(result.warnings.map(({ code }) => code)).toEqual(warnings);
	});
});
