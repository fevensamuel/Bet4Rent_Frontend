/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Calculates commission and total amounts using tiered commission rates
 * that align perfectly with the backend implementation:
 * 
 * def calculate_commission(amount):
 *     if amount <= 100000:
 *         return amount * 0.05
 *     elif amount <= 500000:
 *         return amount * 0.04
 *     elif amount <= 1000000:
 *         return amount * 0.03
 *     else:
 *         return amount * 0.025
 */
export function calculateCommission(amount: number) {
  const safeAmount = Math.max(0, amount || 0);
  let percent: number;
  
  if (safeAmount <= 100000) {
    percent = 5;
  } else if (safeAmount <= 500000) {
    percent = 4;
  } else if (safeAmount <= 1000000) {
    percent = 3;
  } else {
    percent = 2.5;
  }
  
  const commission = safeAmount * (percent / 100);
  return { 
    percent, 
    commission, 
    total: safeAmount + commission 
  };
}
