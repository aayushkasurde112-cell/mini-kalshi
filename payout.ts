export type Bet = { userId: string; amount: number };
export type Market = {
  creatorId: string;
  initialWager: number;
  side: "yes" | "no";
};
export type Payout = { userId: string; amount: number };

export function calculatePayouts(
  market: Market,
  bets: Bet[],
  resolution: "yes" | "no"
): Payout[] {
  const totalBets = bets.reduce((sum, bet) => sum + bet.amount, 0);

  if (market.side === resolution) {
    return [{ userId: market.creatorId, amount: totalBets * 2 + (market.initialWager - totalBets) }];
  }

  else{
    const bettorPayouts:Payout[] = bets.map((bet) => ({
        userId: bet.userId,
        amount: bet.amount*2,
    }));
    const refund = market.initialWager - totalBets;
    if(refund>0){
        bettorPayouts.push({
            userId: market.creatorId,
            amount: refund,
        });
    }
    return bettorPayouts;
  }
  
}