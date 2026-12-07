import { ReadingPassage } from '../types';
import { READING_PACK_1 } from './reading/pack1';
import { READING_PACK_2 } from './reading/pack2';
import { READING_PACK_3 } from './reading/pack3';
import { READING_PACK_4 } from './reading/pack4';
import { READING_PACK_5 } from './reading/pack5';
import { READING_PACK_6 } from './reading/pack6';
import { READING_PACK_7 } from './reading/pack7';

export const READING_PASSAGES: ReadingPassage[] = [
  ...READING_PACK_1,
  ...READING_PACK_2,
  ...READING_PACK_3,
  ...READING_PACK_4,
  ...READING_PACK_5,
  ...READING_PACK_6,
  ...READING_PACK_7,
];
