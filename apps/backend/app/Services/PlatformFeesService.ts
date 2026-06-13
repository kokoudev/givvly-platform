/**
 * Platform Fees Service
 * Manages all fee calculations for donations and withdrawals
 */

export const PLATFORM_FEES = {
  // Deposit fee for donations (applies to all donations)
  DEPOSIT_FEE: 200, // FCFA - Fixed fee for any donation amount

  // Withdrawal fee for campaign creators (fixed, not percentage-based)
  WITHDRAWAL_FEE: 100, // FCFA - Fixed fee for all withdrawals (same for premium and standard)

  // Donation transaction fees (in percentage)
  DONATION_FEE_STANDARD: 2, // 2% processing fee
  DONATION_FEE_PREMIUM: 1, // 1% processing fee for premium users

  // Minimum withdrawal
  MIN_WITHDRAWAL: 1000, // FCFA

  // Maximum withdrawal per day
  MAX_DAILY_WITHDRAWAL: 5000000, // FCFA
}

export const getFeeBreakdown = (amount: number, isPremium: boolean = false) => {
  const depositFee = PLATFORM_FEES.DEPOSIT_FEE // 200 FCFA for donations
  const donationFee = isPremium
    ? (amount * PLATFORM_FEES.DONATION_FEE_PREMIUM) / 100
    : (amount * PLATFORM_FEES.DONATION_FEE_STANDARD) / 100

  const totalFees = depositFee + donationFee
  const netAmount = amount - totalFees

  return {
    grossAmount: amount,
    depositFee, // 200 FCFA - Deposit fee for donations
    donationFee: Math.round(donationFee),
    totalFees: Math.round(totalFees),
    netAmount: Math.round(netAmount),
    breakdown: {
      '200 FCFA': 'Frais de dépôt (plateforme)',
      [`${Math.round(donationFee)} FCFA`]: isPremium ? 'Frais de traitement premium (1%)' : 'Frais de traitement standard (2%)',
    }
  }
}

export const getWithdrawalFee = (amount: number, isPremium: boolean = false) => {
  // Fixed fee of 100 FCFA for all withdrawals (same for premium and standard)
  const fee = PLATFORM_FEES.WITHDRAWAL_FEE // 100 FCFA
  const netAmount = amount - fee

  return {
    grossAmount: amount,
    fee: Math.round(fee),
    netAmount: Math.round(netAmount),
    isPremium,
    message: isPremium ? 'Retrait premium (1 jour)' : 'Retrait standard (2-3 jours)'
  }
}

export default class PlatformFeesService {
  static calculateDonationFees(amount: number, isPremium: boolean = false) {
    return getFeeBreakdown(amount, isPremium)
  }

  static calculateWithdrawalFees(amount: number, isPremium: boolean = false) {
    return getWithdrawalFee(amount, isPremium)
  }

  static calculateDepositFees(amount: number) {
    const fixedFee = PLATFORM_FEES.DEPOSIT_FEE // 200 FCFA fixed fee for any deposit
    const netAmount = amount - fixedFee

    return {
      grossAmount: amount,
      fixedFee,
      totalFees: fixedFee,
      netAmount: Math.round(netAmount),
      breakdown: {
        '200 FCFA': 'Platform deposit fee (fixed for any amount)',
      }
    }
  }
}
