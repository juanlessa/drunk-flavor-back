import { RestPurpose } from '@/core/drinks/modules/preparation/types/technique.types';
/** Waits before the drink is served. */
export type RestAction = { type: 'rest'; purpose: RestPurpose };
export type RestEvent = { type: 'rest'; purpose: RestPurpose };
