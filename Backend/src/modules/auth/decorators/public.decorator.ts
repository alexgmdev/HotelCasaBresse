import { SetMetadata } from '@nestjs/common';
import { IS_PUBLIC_KEY } from '../constants/auth.constants';

/**
 * Marca un endpoint como público y excluido del guard global.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);