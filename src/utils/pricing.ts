/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Listing } from '../types';

export function getEffectiveDailyRate(listing: Partial<Listing>, days: number): number {
  if (listing.price_per_month) {
    return listing.price_per_month / 30;
  }
  return 0;
}
