import type { RouterOutputs } from '#lib/api/api.ts';

export type Cat = RouterOutputs['public']['cat']['getMany'][number];
