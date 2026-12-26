import "server-only";
import path from "node:path";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";

import { siteConfig } from "@/config/site";
import { calcItemAmount, calcTotals, type QuoteTotals } from "@/lib/quote/calc";
import {
  formatDate,
  formatKrw,
  formatKrwInWords,
  formatNumber,
} from "@/lib/quote/format";
import type { Quote } from "@/lib/quote/schema";
import { PDF_FONT_FAMILY, pdfColors, pdfLayout } from "./pdf-theme";
import { registerPdfFonts } from "./register-fonts";

const styles = StyleSheet.create({
  page: {
    paddingTop: pdfLayout.pagePadding,
    paddingHorizontal: pdfLayout.pagePadding,
    paddingBottom: pdfLayout.pagePaddingBottom,
    fontFamily: PDF_FONT_FAMILY,
    fontSize: pdfLayout.bodyFontSize,
    color: pdfColors.foreground,
    backgroundColor: pdfColors.background,
    lineHeight: 1.4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  logo: { height: 24, objectFit: "contain" },
  titleBlock: { alignItems: "flex-end" },
  // letterSpacing을 주면 제목 높이 계산이 어긋나 아래 줄과 겹치므로 글자 사이 공백으로 표현한다.
  title: { fontSize: pdfLayout.titleFontSize, fontWeight: 700, lineHeight: 1.2 },
  muted: { color: pdfColors.mutedForeground },
  parties: {
    flexDirection: "row",
    borderTop: `1pt solid ${pdfColors.foreground}`,
    borderBottom: `0.5pt solid ${pdfColors.border}`,
  },
  party: { flex: 1, paddingVertical: 8, gap: 2 },
  partyLeft: { paddingRight: 12, borderRight: `0.5pt solid ${pdfColors.border}` },
  partyRight: { paddingLeft: 12 },
  partyLabel: { fontSize: pdfLayout.smallFontSize, color: pdfColors.mutedForeground },
  bold: { fontWeight: 700 },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottom: `0.5pt solid ${pdfColors.border}`,
  },
  metaDates: { flexDirection: "row", gap: 16 },
  amount: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    paddingVertical: 8,
    marginBottom: 12,
    borderBottom: `0.5pt solid ${pdfColors.border}`,
  },
  total: { fontSize: pdfLayout.totalFontSize, fontWeight: 700 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: pdfColors.muted,
    borderTop: `0.5pt solid ${pdfColors.foreground}`,
    borderBottom: `0.5pt solid ${pdfColors.border}`,
    paddingVertical: 5,
    fontWeight: 700,
  },
  row: {
    flexDirection: "row",
    borderBottom: `0.5pt solid ${pdfColors.border}`,
    paddingVertical: 5,
  },
  colNo: { width: 24, textAlign: "right", paddingRight: 6 },
  colName: { flex: 1, paddingRight: 6 },
  colSpec: { width: 70, paddingRight: 6 },
  colQty: { width: 36, textAlign: "right", paddingRight: 6 },
  colPrice: { width: 72, textAlign: "right", paddingRight: 6 },
  colAmount: { width: 80, textAlign: "right" },
  empty: { paddingVertical: 16, textAlign: "center", color: pdfColors.mutedForeground },
  totals: { marginTop: 12, marginLeft: "auto", width: 220, gap: 3 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between" },
  totalsGrand: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTop: `1pt solid ${pdfColors.foreground}`,
    paddingTop: 4,
    marginTop: 2,
    fontWeight: 700,
    fontSize: 11,
  },
  remarks: { marginTop: 16, gap: 8 },
  remarkBlock: { gap: 2 },
  // 페이지 번호: react-pdf 4.9에서 Page에 paddingBottom이 있으면 절대 위치 bottom을 준
  // render 텍스트가 보이지 않아(P3-3 확인), 페이지 높이 기준 top과 left·right로 배치한다.
  pageNumber: {
    position: "absolute",
    top:
      pdfLayout.pageHeight - pdfLayout.pageNumberBottom - pdfLayout.smallFontSize * 1.4,
    left: pdfLayout.pagePadding,
    right: pdfLayout.pagePadding,
    textAlign: "right",
    fontSize: pdfLayout.smallFontSize,
    color: pdfColors.mutedForeground,
  },
});

/** 품목 표 머리글. `fixed`로 페이지가 넘어가도 매 페이지 상단에 반복됩니다. */
function ItemsTableHeader() {
  return (
    <View style={styles.tableHeader} fixed>
      <Text style={styles.colNo}>No</Text>
      <Text style={styles.colName}>품목명</Text>
      <Text style={styles.colSpec}>규격</Text>
      <Text style={styles.colQty}>수량</Text>
      <Text style={styles.colPrice}>단가</Text>
      <Text style={styles.colAmount}>금액</Text>
    </View>
  );
}

/** 공급가액·부가세·합계. `wrap={false}`로 쪼개지지 않고 마지막 페이지에만 놓입니다. */
function TotalsBlock({ totals }: { totals: QuoteTotals }) {
  return (
    <View style={styles.totals} wrap={false}>
      <View style={styles.totalsRow}>
        <Text style={styles.muted}>공급가액</Text>
        <Text>{formatKrw(totals.supplyAmount)}</Text>
      </View>
      <View style={styles.totalsRow}>
        <Text style={styles.muted}>부가세 (10%)</Text>
        <Text>{formatKrw(totals.vat)}</Text>
      </View>
      <View style={styles.totalsGrand}>
        <Text>합계</Text>
        <Text>{formatKrw(totals.total)}</Text>
      </View>
    </View>
  );
}

/** 비고(Notion)·입금 계좌(siteConfig). 합계 블록 뒤, 마지막 페이지에 놓입니다 (FR-13). */
function RemarksBlock({ note, bankAccount }: { note?: string; bankAccount: string }) {
  return (
    <View style={styles.remarks}>
      {note ? (
        <View style={styles.remarkBlock}>
          <Text style={styles.partyLabel}>비고</Text>
          <Text>{note}</Text>
        </View>
      ) : null}
      <View style={styles.remarkBlock} wrap={false}>
        <Text style={styles.partyLabel}>입금 계좌</Text>
        <Text>{bankAccount}</Text>
      </View>
    </View>
  );
}

/** 견적서 PDF 문서 (PRD §7.2). 웹과 같은 calcTotals·formatKrw·formatDate를 사용합니다. */
export function QuotePdf({ quote }: { quote: Quote }) {
  const issuer = siteConfig.issuer;
  const totals = calcTotals(quote.items);

  return (
    <Document
      title={`견적서 ${quote.quoteNumber}`}
      author={issuer.companyName}
      language="ko"
    >
      <Page size="A4" style={styles.page}>
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          fixed
        />
        <View style={styles.header}>
          {issuer.logoPath ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image는 HTML img가 아니며 alt 속성이 없습니다.
            <Image
              style={styles.logo}
              src={path.join(process.cwd(), "public", issuer.logoPath)}
            />
          ) : (
            <View />
          )}
          <View style={styles.titleBlock}>
            <Text style={styles.title}>견 적 서</Text>
            <Text style={styles.muted}>No. {quote.quoteNumber}</Text>
          </View>
        </View>

        <View style={styles.parties}>
          <View style={[styles.party, styles.partyLeft]}>
            <Text style={styles.partyLabel}>수신</Text>
            <Text style={styles.bold}>{quote.clientName} 귀하</Text>
            {quote.contactName ? <Text>담당: {quote.contactName}</Text> : null}
            <Text style={[styles.muted, { marginTop: 4 }]}>{quote.title}</Text>
          </View>
          <View style={[styles.party, styles.partyRight]}>
            <Text style={styles.partyLabel}>공급자</Text>
            <Text style={styles.bold}>
              {issuer.companyName} (대표 {issuer.representative})
            </Text>
            <Text>사업자등록번호 {issuer.businessNumber}</Text>
            <Text>{issuer.address}</Text>
            <Text>
              {issuer.phone} · {issuer.email}
            </Text>
          </View>
        </View>

        <View style={styles.meta}>
          <View style={styles.metaDates}>
            <Text>
              <Text style={styles.muted}>발행일 </Text>
              {formatDate(quote.issuedAt)}
            </Text>
            <Text>
              <Text style={styles.muted}>유효기간 </Text>
              {formatDate(quote.validUntil)}까지
            </Text>
          </View>
          {quote.status === "승인" ? <Text style={styles.bold}>승인됨</Text> : null}
        </View>

        <View style={styles.amount}>
          <Text style={styles.muted}>합계 금액 (부가세 포함)</Text>
          <Text style={styles.total}>{formatKrwInWords(totals.total)}</Text>
          <Text>(₩{formatNumber(totals.total)})</Text>
        </View>

        <ItemsTableHeader />
        {quote.items.length === 0 ? (
          <Text style={styles.empty}>등록된 품목이 없습니다</Text>
        ) : (
          quote.items.map((item, index) => (
            <View key={index} style={styles.row} wrap={false}>
              <Text style={styles.colNo}>{index + 1}</Text>
              <Text style={styles.colName}>{item.name}</Text>
              <Text style={styles.colSpec}>{item.spec ?? "-"}</Text>
              <Text style={styles.colQty}>{formatNumber(item.quantity)}</Text>
              <Text style={styles.colPrice}>{formatNumber(item.unitPrice)}</Text>
              <Text style={styles.colAmount}>{formatNumber(calcItemAmount(item))}</Text>
            </View>
          ))
        )}

        <TotalsBlock totals={totals} />
        <RemarksBlock note={quote.note} bankAccount={issuer.bankAccount} />
      </Page>
    </Document>
  );
}

/** 견적서 PDF를 생성해 바이너리로 반환합니다. 폰트 등록은 첫 호출 때 한 번만 실행됩니다. */
export async function renderQuotePdf(quote: Quote): Promise<Buffer> {
  registerPdfFonts();
  return renderToBuffer(<QuotePdf quote={quote} />);
}
