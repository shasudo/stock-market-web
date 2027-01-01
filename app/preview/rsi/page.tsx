import MarketPerformancePage from "@/components/market/MarketPerformancePage";

export default function RsiPreviewPage() {
  return (
    <MarketPerformancePage
      enableAddColumns={false}
      settingsScope="preview-rsi"
      theme="vgs"
      hidePatternColumns
      visibleTabs={["today"]}
      tabLabels={{ today: "RSI" }}
      extraHiddenColumns={[
        "52W H",
        "52W L",
        "30D % Chng",
        "Candlestick",
        "Chart Patterns",
      ]}
      pageTitle="RSI"
      pageDescription="Today's market with per-column filters"
    />
  );
}
