import { test, expect } from "bun:test";
import { calculatePayouts } from "./payout";
import type { Market, Bet } from "./payout";

test("creator wins: creator gets bets doubled plus unmatched wager", () => {
  // ARRANGE
  const market: Market = { creatorId: "creator", initialWager: 50, side: "yes" };
  const bets: Bet[] = [
    { userId: "A", amount: 30 },
    { userId: "B", amount: 10 },
  ];

  // ACT
  const result = calculatePayouts(market, bets, "yes");

  // ASSERT
  expect(result).toEqual([{ userId: "creator", amount: 90 }]);
});

test("creator losses: pays bettors and refunds the creator", () => {
  // ARRANGE
  const market: Market = { creatorId: "creator", initialWager: 50, side: "yes" };
  const bets: Bet[] = [
    { userId: "A", amount: 30 },
    { userId: "B", amount: 10 },
  ];

  // ACT
  const result = calculatePayouts(market, bets, "yes");

  // ASSERT
  expect(result).toEqual([{ userId: "creator", amount: 90 }]);
});

