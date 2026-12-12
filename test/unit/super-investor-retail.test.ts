import assert from "node:assert/strict";
import test from "node:test";

import {
  SUPER_INVESTOR_CATEGORIES,
  SUPER_INVESTOR_CATEGORY_LABELS,
  classifyHolder,
} from "../../lib/super-investors/classify";
import type { ShareholdingXbrlHolder } from "../../lib/super-investors/shareholding-xbrl";

function holder(overrides: Partial<ShareholdingXbrlHolder>): ShareholdingXbrlHolder {
  return {
    table: "ResidentIndividual",
    name: "Some Holder",
    shares: 1000,
    percent: 1.5,
    isPromoter: false,
    subCategory: null,
    holderCount: 1,
    isCategoryRow: false,
    ...overrides,
  };
}

test("individuals, corporates and AIFs merge into the retail bucket", () => {
  assert.equal(
    classifyHolder(
      holder({
        table:
          "ResidentIndividualShareholdersHoldingNominalShareCapitalInExcessOfRsTwoLakh",
        name: "Ashish Kacholia",
      }),
    ),
    "retail",
  );
  assert.equal(
    classifyHolder(holder({ table: "BodiesCorporate", name: "Corp Ltd" })),
    "retail",
  );
  assert.equal(
    classifyHolder(
      holder({ table: "AlternativeInvestmentFunds", name: "Some AIF" }),
    ),
    "retail",
  );
});

test("merged bucket is labelled Retailers alongside the other tabs", () => {
  assert.deepEqual([...SUPER_INVESTOR_CATEGORIES], [
    "promoter",
    "retail",
    "dii",
    "fii",
  ]);
  assert.equal(SUPER_INVESTOR_CATEGORY_LABELS.retail, "Retailers");
});
