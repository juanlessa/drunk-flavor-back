import { GarnishStyles } from '@/core/drinks/modules/preparation/constants/technique.constants';
import { GarnishStyle } from '@/core/drinks/modules/preparation/types/technique.types';

/**
 * The styles that read as "Garnish with ...": they differ only in where the garnish goes ("on the rim",
 * "on a skewer"), so garnishes of these styles share one sentence. The other styles have a verb of their own.
 */
export const isGarnishWithStyle = (style?: GarnishStyle): boolean =>
	style === undefined || style === GarnishStyles.skewer || style === GarnishStyles.rimPerch;
