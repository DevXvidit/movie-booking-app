const CONVENIENCE_FEE_BPS = 1000;

const share = (amountMinor: number, basisPoints: number) => Math.round((amountMinor * basisPoints) / 10_000);

export function withConvenienceFee(subtotalMinor: number) {
  const convenienceFeeMinor = share(subtotalMinor, CONVENIENCE_FEE_BPS);
  return { subtotalMinor, convenienceFeeMinor, totalMinor: subtotalMinor + convenienceFeeMinor };
}

export function platformCommission(subtotalMinor: number, commissionBps: number): number {
  return share(subtotalMinor, commissionBps);
}
