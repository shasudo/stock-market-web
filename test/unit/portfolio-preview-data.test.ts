import assert from "node:assert/strict";
import test from "node:test";

import {
  PORTFOLIO_ACCOUNTS,
  PORTFOLIO_TRANSACTIONS,
  formatInr,
} from "../../components/preview/dummy-data";

test("portfolio dummy uses Indian digit grouping", () => {
  assert.equal(formatInr(542830.75), "₹ 5,42,830.75");
  assert.equal(formatInr(-3210.4), "-₹ 3,210.40");
  assert.equal(formatInr(0), "₹ 0.00");
});

test("portfolio dummy covers ten distinct broker accounts", () => {
  const brokers = new Set(PORTFOLIO_ACCOUNTS.map((a) => a.broker));
  assert.equal(PORTFOLIO_ACCOUNTS.length, 10);
  assert.equal(brokers.size, 10);
  for (const account of PORTFOLIO_ACCOUNTS) {
    assert.ok(account.cash > 0);
  }
});

test("portfolio dummy rows carry consistent investment math", () => {
  assert.ok(PORTFOLIO_TRANSACTIONS.length > 0);
  for (const row of PORTFOLIO_TRANSACTIONS) {
    const invested = row.qty * row.buyPrice + row.brokerage + row.taxes;
    assert.ok(invested > 0);
    assert.ok(Number.isFinite((row.pnl / invested) * 100));
  }
  const brokers = new Set(PORTFOLIO_TRANSACTIONS.map((t) => t.broker));
  for (const broker of brokers) {
    assert.ok(
      PORTFOLIO_ACCOUNTS.some((a) => a.broker === broker),
      `transaction broker has a cash account: ${broker}`,
    );
  }
});
