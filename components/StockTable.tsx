"use client";

import type { Stock } from "@/lib/mockData";
import {
  DsTableContainer,
  DsTableScroll,
  DsTable,
  DsTableHeader,
  DsTableBody,
  DsRow,
  DsHead,
  DsCell,
  DsNumCell,
  ChangePill,
  ChangeText,
  DsBadge,
} from "@/components/ds";

interface StockTableProps {
  stocks: Stock[];
  type: "gainers" | "losers";
}

export default function StockTable({ stocks }: StockTableProps) {
  return (
    <DsTableContainer>
      <DsTableScroll>
        <DsTable>
          <DsTableHeader>
            <DsRow>
              <DsHead align="center">#</DsHead>
              <DsHead>Company</DsHead>
              <DsHead>Sector</DsHead>
              <DsHead>Industry</DsHead>
              <DsHead align="center">Group</DsHead>
              <DsHead align="center">Face Value</DsHead>
              <DsHead>Price Band</DsHead>
              <DsHead>Mkt Cap</DsHead>
              <DsHead align="right">Pre Close</DsHead>
              <DsHead align="right">LTP</DsHead>
              <DsHead align="right">Net Change</DsHead>
              <DsHead align="right">% Change</DsHead>
            </DsRow>
          </DsTableHeader>
          <DsTableBody>
            {stocks.map((stock, index) => (
              <DsRow key={stock.sNo}>
                {/* Position in the rendered list, so any filtering upstream
                    still numbers 1, 2, 3. */}
                <DsCell align="center" className="text-muted-foreground">
                  {index + 1}
                </DsCell>
                <DsCell className="font-semibold">{stock.company}</DsCell>
                <DsCell className="text-muted-foreground">{stock.sector}</DsCell>
                <DsCell className="text-muted-foreground">{stock.industry}</DsCell>
                <DsCell align="center">
                  <DsBadge>{stock.group}</DsBadge>
                </DsCell>
                <DsCell align="center" className="text-muted-foreground tabular-nums">
                  ₹{stock.faceValue}
                </DsCell>
                <DsCell className="text-muted-foreground">
                  <ChangeText value={stock.percentInChange}>{stock.priceBand}</ChangeText>
                </DsCell>
                <DsCell className="text-muted-foreground">{stock.mktCapital}</DsCell>
                <DsNumCell className="text-muted-foreground">
                  ₹{stock.preClose.toFixed(2)}
                </DsNumCell>
                <DsNumCell>₹{stock.ltp.toFixed(2)}</DsNumCell>
                <DsNumCell>
                  <ChangeText value={stock.netChange}>
                    {stock.netChange >= 0 ? "+" : ""}₹{stock.netChange.toFixed(2)}
                  </ChangeText>
                </DsNumCell>
                <DsNumCell>
                  <div className="flex items-center justify-end">
                    <ChangePill value={stock.percentInChange} />
                  </div>
                </DsNumCell>
              </DsRow>
            ))}
          </DsTableBody>
        </DsTable>
      </DsTableScroll>
    </DsTableContainer>
  );
}
