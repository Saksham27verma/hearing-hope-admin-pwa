'use client';

import { useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Grid from '@mui/material/GridLegacy';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import {
  ChevronRight,
  Download,
  FileDown,
  Clock3,
  FileText,
  IndianRupee,
  Landmark,
  Phone,
  ReceiptText,
  Search,
  WalletCards,
  X,
} from 'lucide-react';
import { orderBy } from 'firebase/firestore';
import * as XLSX from 'xlsx';
import { useCollection } from '@/lib/hooks/useCollection';
import { useCenterScope } from '@/lib/hooks/useCenterScope';
import { COLLECTIONS, type CenterDoc, type EnquiryDoc, type SaleDoc } from '@/lib/firestore/queries';
import { saleMatchesDataScope } from '@/lib/tenant/centerScope';
import { formatINR, inRange, percentChange, previousPeriod, rangeFileKey } from '@/lib/utils/dateRanges';
import { useDateRangeSelection } from '@/lib/hooks/useDateRangeSelection';
import DateRangeFilter from '@/components/common/DateRangeFilter';
import SalesTrendCard, { monthlyTotals } from './SalesTrendCard';
import { getSaleDate, getSaleTotal, summarizeSales } from '@/lib/utils/analytics';
import { buildNormalizedSalesRows, type NormalizedSaleRow } from '@/lib/reports/sales';
import { convertSaleToInvoiceData } from '@/lib/invoices/convertSaleToInvoiceData';
import { downloadCrmInvoicePdf, triggerPdfDownload } from '@/lib/invoices/downloadCrmInvoicePdf';
import { normalizedSaleToInvoicePayload } from '@/lib/invoices/normalizedSaleToInvoicePayload';
import { isCrmApiConfigured } from '@/lib/api/adminApi';

const STATUS_OPTIONS = ['all', 'paid', 'pending', 'partial', 'overdue'] as const;

function hasInvoiceNumber(row: NormalizedSaleRow) {
  return row.sourceKind === 'invoice' && !!row.invoiceNumber && !/^uninvoiced/i.test(row.invoiceNumber);
}

function statusChipColor(status: string): 'success' | 'error' | 'warning' | 'default' {
  if (status === 'paid') return 'success';
  if (status === 'overdue') return 'error';
  if (status === 'partial' || status === 'pending') return 'warning';
  return 'default';
}

function statusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={2} sx={{ py: 1.1 }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'right' }} noWrap>
        {value}
      </Typography>
    </Stack>
  );
}

function SectionBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography
        variant="overline"
        sx={{ fontWeight: 700, letterSpacing: 1.2, color: 'text.secondary', display: 'block', mb: 1 }}
      >
        {title}
      </Typography>
      <Card variant="outlined" sx={{ borderRadius: '14px', borderColor: 'divider', boxShadow: 'none' }}>
        <CardContent sx={{ py: 0.5, px: 2, '&:last-child': { pb: 1 } }}>{children}</CardContent>
      </Card>
    </Box>
  );
}

function InvoiceMobileCard({
  row,
  onOpen,
  onDownload,
  downloading,
}: {
  row: NormalizedSaleRow;
  onOpen: () => void;
  onDownload: () => void;
  downloading: boolean;
}) {
  const theme = useTheme();
  const date = getSaleDate(row);
  const canPdf = hasInvoiceNumber(row);

  const dateLabel = date
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  return (
    <Card
      variant="outlined"
      onClick={onOpen}
      sx={{
        borderRadius: '14px',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: 'none',
        borderLeft: `3px solid ${theme.palette.primary.main}`,
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        '&:active': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
      }}
    >
      <CardContent sx={{ py: 1.5, px: 1.75, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
          <Box minWidth={0} flex={1}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  fontFamily: 'ui-monospace, monospace',
                  color: 'text.secondary',
                  letterSpacing: 0.3,
                }}
              >
                {row.invoiceNumber}
              </Typography>
              <Chip
                size="small"
                label={statusLabel(row.status)}
                color={statusChipColor(row.status)}
                variant="outlined"
                sx={{ height: 20, fontSize: 11, fontWeight: 700 }}
              />
            </Stack>
            <Typography sx={{ fontWeight: 700, fontSize: 15.5, lineHeight: 1.25, letterSpacing: -0.2 }} noWrap>
              {row.customerName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.6 }} noWrap>
              {[row.centerName, dateLabel].filter(Boolean).join(' · ')}
            </Typography>
            {row.source ? (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }} noWrap>
                Ref. {row.source}
              </Typography>
            ) : null}
          </Box>

          <Stack alignItems="flex-end" spacing={0.75} flexShrink={0} onClick={(e) => e.stopPropagation()}>
            <Typography sx={{ fontWeight: 700, fontSize: 16, color: 'text.primary', letterSpacing: -0.3 }}>
              {formatINR(row.total)}
            </Typography>
            <Stack direction="row" spacing={0.25} alignItems="center">
              <IconButton
                size="small"
                aria-label="Download invoice PDF"
                disabled={!canPdf || downloading}
                onClick={onDownload}
                sx={{ color: 'primary.main' }}
              >
                {downloading ? <CircularProgress size={18} /> : <FileDown size={18} />}
              </IconButton>
              <IconButton size="small" aria-label="View details" onClick={onOpen} sx={{ color: 'text.secondary' }}>
                <ChevronRight size={20} />
              </IconButton>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

function InvoiceDetailPanel({
  row,
  onClose,
  onDownload,
  downloading,
}: {
  row: NormalizedSaleRow;
  onClose: () => void;
  onDownload: () => void;
  downloading: boolean;
}) {
  const theme = useTheme();
  const date = getSaleDate(row);
  const canPdf = hasInvoiceNumber(row);

  return (
    <Stack sx={{ height: '100%', minHeight: 0 }}>
      <Box
        sx={{
          px: 2,
          py: 1.75,
          pt: { xs: 'max(1.75rem, env(safe-area-inset-top))', md: 1.75 },
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
          <Box minWidth={0}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 0.5 }}>
              Invoice
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                fontFamily: 'ui-monospace, monospace',
                fontSize: 15,
                color: 'text.primary',
              }}
            >
              {row.invoiceNumber}
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label="Close"
            size="medium"
            sx={{
              flexShrink: 0,
              width: 44,
              height: 44,
              bgcolor: alpha(theme.palette.action.active, 0.06),
              '&:hover': { bgcolor: alpha(theme.palette.action.active, 0.12) },
            }}
          >
            <X size={22} />
          </IconButton>
        </Stack>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2 }}>
        <Stack spacing={2.5}>
          <Box
            sx={{
              p: 2,
              borderRadius: '14px',
              border: 1,
              borderColor: 'divider',
              bgcolor: alpha(theme.palette.primary.main, 0.03),
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: 20, lineHeight: 1.2 }}>{row.customerName}</Typography>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Invoice total
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: 26, letterSpacing: -0.5, mt: 0.25 }}>
                  {formatINR(row.total)}
                </Typography>
              </Box>
              <Chip label={statusLabel(row.status)} color={statusChipColor(row.status)} variant="outlined" sx={{ fontWeight: 700 }} />
            </Stack>
          </Box>

          <SectionBlock title="Overview">
            <DetailRow label="Date" value={date ? date.toLocaleDateString('en-IN') : '—'} />
            <Divider />
            <DetailRow label="Center" value={row.centerName || '—'} />
            <Divider />
            <DetailRow label="Reference" value={row.source || '—'} />
            <Divider />
            <DetailRow label="Company" value={row.company || '—'} />
            <Divider />
            <DetailRow label="Executive" value={row.executive || '—'} />
          </SectionBlock>

          <SectionBlock title="Financials">
            <DetailRow label="Taxable amount" value={formatINR(row.taxable)} />
            <Divider />
            <DetailRow label="GST" value={formatINR(row.gst)} />
            <Divider />
            <DetailRow label="Grand total" value={formatINR(row.total)} />
          </SectionBlock>

          {row.phone ? (
            <SectionBlock title="Contact">
              <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 1 }}>
                <Phone size={16} color={theme.palette.text.secondary} />
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{row.phone}</Typography>
              </Stack>
            </SectionBlock>
          ) : null}

          <SectionBlock title="Line items">
            {row.products.length ? (
              row.products.map((item, index) => (
                <Box key={index}>
                  {index > 0 && <Divider />}
                  <Typography variant="body2" sx={{ py: 1.1, fontWeight: 600 }}>
                    {item}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 1.2 }}>
                No line items recorded.
              </Typography>
            )}
          </SectionBlock>

          <SectionBlock title="Payment history">
            {row.paymentHistory.length ? (
              row.paymentHistory.map((p, index) => (
                <Box key={index}>
                  {index > 0 && <Divider />}
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ py: 1.15 }} gap={2}>
                    <Box minWidth={0}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {p.mode && p.mode !== '—' ? p.mode : 'Payment'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {[p.referenceNumber ? `Ref ${p.referenceNumber}` : null, p.date].filter(Boolean).join(' · ') || '—'}
                      </Typography>
                      {p.remarks ? (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                          {p.remarks}
                        </Typography>
                      ) : null}
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, flexShrink: 0 }}>
                      {formatINR(p.amount)}
                    </Typography>
                  </Stack>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 1.2 }}>
                No payments recorded on this enquiry.
              </Typography>
            )}
          </SectionBlock>
        </Stack>
      </Box>

      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'sticky',
          bottom: 0,
        }}
      >
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!canPdf || downloading}
          startIcon={downloading ? <CircularProgress size={18} color="inherit" /> : <FileDown size={18} />}
          onClick={onDownload}
          sx={{ py: 1.25, fontWeight: 700, borderRadius: 2.5, textTransform: 'none', boxShadow: 'none' }}
        >
          {downloading ? 'Preparing PDF…' : 'Download invoice PDF'}
        </Button>
      </Box>
    </Stack>
  );
}

export default function SalesFinancialsView() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { effectiveCenterId, allowedCenterIds } = useCenterScope();
  const { selection, setSelection, range } = useDateRangeSelection();
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>('all');
  const [company, setCompany] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<NormalizedSaleRow | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfLoadingId, setPdfLoadingId] = useState<string | null>(null);
  const prevRange = useMemo(() => previousPeriod(range), [range]);

  const { data: sales, loading } = useCollection<SaleDoc>(COLLECTIONS.sales, [orderBy('createdAt', 'desc')]);
  const { data: enquiries } = useCollection<EnquiryDoc>(COLLECTIONS.enquiries, [orderBy('createdAt', 'desc')]);
  const { data: centers } = useCollection<CenterDoc>(COLLECTIONS.centers);
  const normalizedSales = useMemo(() => buildNormalizedSalesRows(sales, enquiries, centers), [sales, enquiries, centers]);

  /** Every filter except the date range — feeds the trend chart, month totals and comparison. */
  const baseRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return normalizedSales
      .filter((s) => s.sourceKind === 'invoice')
      .filter((s) => saleMatchesDataScope({ centerId: s.centerId }, effectiveCenterId, allowedCenterIds))
      .filter((s) => status === 'all' || s.status === status)
      .filter((s) => company === 'all' || s.company === company)
      .filter((s) => {
        if (!q) return true;
        const hay = [s.invoiceNumber, s.customerName, s.phone, s.centerName, s.source, s.company, s.executive].join(' ').toLowerCase();
        return hay.includes(q);
      });
  }, [normalizedSales, effectiveCenterId, allowedCenterIds, status, company, search]);

  const rows = useMemo(() => baseRows.filter((s) => inRange(getSaleDate(s), range)), [baseRows, range]);
  const prevRows = useMemo(() => baseRows.filter((s) => inRange(getSaleDate(s), prevRange)), [baseRows, prevRange]);
  const monthTotals = useMemo(() => monthlyTotals(baseRows), [baseRows]);

  const summary = useMemo(() => summarizeSales(rows), [rows]);
  const prevSummary = useMemo(() => summarizeSales(prevRows), [prevRows]);
  const taxSummary = useMemo(
    () => ({
      taxable: rows.reduce((sum, row) => sum + row.taxable, 0),
      gst: rows.reduce((sum, row) => sum + row.gst, 0),
    }),
    [rows],
  );
  const prevTax = useMemo(
    () => ({
      taxable: prevRows.reduce((sum, row) => sum + row.taxable, 0),
      gst: prevRows.reduce((sum, row) => sum + row.gst, 0),
    }),
    [prevRows],
  );
  const companies = useMemo(
    () => [...new Set(normalizedSales.map((s) => s.company).filter(Boolean))].sort(),
    [normalizedSales],
  );

  const avg = summary.count ? summary.total / summary.count : 0;
  const prevAvg = prevSummary.count ? prevSummary.total / prevSummary.count : 0;
  const collectedPct = summary.total ? Math.round((summary.paid / summary.total) * 100) : 0;

  /** `higherIsBetter: false` flips the colour, e.g. for Outstanding. */
  const kpiCards = useMemo(
    () => [
      { title: 'Total Sales', value: formatINR(summary.total), subtitle: `${summary.count} invoice${summary.count === 1 ? '' : 's'}`, icon: IndianRupee, current: summary.total, previous: prevSummary.total, higherIsBetter: true },
      { title: 'Received', value: formatINR(summary.paid), subtitle: `${collectedPct}% collected`, icon: WalletCards, current: summary.paid, previous: prevSummary.paid, higherIsBetter: true },
      { title: 'Outstanding', value: formatINR(summary.outstanding), subtitle: 'Still to collect', icon: Clock3, current: summary.outstanding, previous: prevSummary.outstanding, higherIsBetter: false },
      { title: 'Avg per Invoice', value: formatINR(avg), subtitle: 'Total ÷ invoices', icon: FileText, current: avg, previous: prevAvg, higherIsBetter: true },
      { title: 'Taxable Value', value: formatINR(taxSummary.taxable), subtitle: 'Before GST', icon: ReceiptText, current: taxSummary.taxable, previous: prevTax.taxable, higherIsBetter: true },
      { title: 'GST', value: formatINR(taxSummary.gst), subtitle: 'Tax collected', icon: Landmark, current: taxSummary.gst, previous: prevTax.gst, higherIsBetter: true },
    ],
    [summary, prevSummary, taxSummary, prevTax, avg, prevAvg, collectedPct],
  );

  const downloadInvoicePdf = async (row: NormalizedSaleRow) => {
    if (!hasInvoiceNumber(row)) {
      setPdfError('Only saved invoices with an invoice number can be downloaded as PDF.');
      return;
    }
    if (!isCrmApiConfigured()) {
      setPdfError('NEXT_PUBLIC_CRM_API_BASE_URL is not set — cannot render the CRM invoice PDF.');
      return;
    }
    try {
      setPdfError(null);
      setPdfLoadingId(row.id);
      const salePayload = normalizedSaleToInvoicePayload(row);
      const invoiceData = convertSaleToInvoiceData(salePayload);
      const { blob, fileName } = await downloadCrmInvoicePdf(invoiceData);
      triggerPdfDownload(blob, fileName);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Could not download invoice PDF from CRM.');
    } finally {
      setPdfLoadingId(null);
    }
  };

  const paymentHistoryBlock = (row: NormalizedSaleRow) => {
    if (!row.paymentHistory.length) {
      return <Typography variant="caption" color="text.secondary">—</Typography>;
    }
    return (
      <Stack spacing={0.4} sx={{ py: 0.5 }}>
        <Chip size="small" label={`${row.paymentHistory.length} payment${row.paymentHistory.length === 1 ? '' : 's'}`} sx={{ alignSelf: 'flex-start', height: 22, fontWeight: 700 }} />
        {row.paymentHistory.slice(0, 3).map((p, idx) => (
          <Typography key={idx} variant="caption" component="div" sx={{ lineHeight: 1.35 }}>
            <Box component="span" sx={{ fontWeight: 700 }}>{formatINR(p.amount)}</Box>
            {p.mode && p.mode !== '—' ? ` · ${p.mode}` : ''}
            {p.referenceNumber ? ` · ${p.referenceNumber}` : ''}
            {p.date ? <Typography component="span" display="block" variant="caption" color="text.secondary">{p.date}</Typography> : null}
          </Typography>
        ))}
      </Stack>
    );
  };

  const columns: GridColDef<NormalizedSaleRow>[] = [
    { field: 'invoiceNumber', headerName: 'Invoice #', minWidth: 150, flex: 0.8, renderCell: (p) => <Typography sx={{ fontWeight: 700 }}>{p.row.invoiceNumber}</Typography> },
    { field: 'invoiceDate', headerName: 'Date', minWidth: 130, valueGetter: (_v, row) => { const d = getSaleDate(row); return d ? d.toLocaleDateString('en-IN') : '—'; } },
    { field: 'customerName', headerName: 'Customer', minWidth: 220, flex: 1.1, renderCell: (p) => (<Box><Typography variant="body2" sx={{ fontWeight: 700 }}>{p.row.customerName}</Typography><Typography variant="caption" color="text.secondary">{p.row.phone || '—'}</Typography></Box>) },
    { field: 'source', headerName: 'Reference', minWidth: 170, valueGetter: (_v, row) => row.source || '—' },
    { field: 'centerId', headerName: 'Center', minWidth: 160, valueGetter: (_v, row) => row.centerName },
    { field: 'paymentHistory', headerName: 'Patient payments', minWidth: 230, renderCell: (p) => paymentHistoryBlock(p.row) },
    { field: 'businessCompany', headerName: 'Company', minWidth: 160, valueGetter: (_v, row) => row.company || '—' },
    { field: 'grandTotal', headerName: 'Total', minWidth: 130, align: 'right', headerAlign: 'right', valueGetter: (_v, row) => getSaleTotal(row), renderCell: (p) => formatINR(Number(p.value || 0)) },
    { field: 'paymentStatus', headerName: 'Status', minWidth: 130, renderCell: (p) => <Chip label={p.row.status} size="small" color={statusChipColor(p.row.status)} variant="outlined" /> },
    { field: 'actions', headerName: 'Actions', minWidth: 150, sortable: false, renderCell: (p) => (<Button size="small" variant="outlined" startIcon={<FileDown size={15} />} disabled={!hasInvoiceNumber(p.row) || pdfLoadingId === p.row.id} onClick={(e) => { e.stopPropagation(); void downloadInvoicePdf(p.row); }}>PDF</Button>) },
  ];

  const exportRows = () => {
    const data = rows.map((r) => ({
      Invoice: r.invoiceNumber || r.id,
      Date: getSaleDate(r)?.toLocaleDateString('en-IN') || '',
      Customer: r.customerName,
      Phone: r.phone,
      Center: r.centerName,
      Company: r.company,
      Total: getSaleTotal(r),
      Status: r.status,
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), 'Sales');
    const summarySheet = XLSX.utils.aoa_to_sheet([
      ['Hope Admin — Sales Summary'],
      ['Period', range.title],
      ['Dates', range.detail],
      ['Status filter', status === 'all' ? 'All statuses' : statusLabel(status)],
      ['Company filter', company === 'all' ? 'All companies' : company],
      [],
      ['', 'This period', `Previous (${prevRange.label})`],
      ['Invoices', summary.count, prevSummary.count],
      ['Total sales', summary.total, prevSummary.total],
      ['Received', summary.paid, prevSummary.paid],
      ['Outstanding', summary.outstanding, prevSummary.outstanding],
      ['Taxable value', taxSummary.taxable, prevTax.taxable],
      ['GST', taxSummary.gst, prevTax.gst],
    ]);
    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
    XLSX.writeFile(wb, `hope-admin-sales-${rangeFileKey(range)}.xlsx`);
  };

  return (
    <Stack spacing={{ xs: 2, md: 3 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1.5}>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h2" variant="h1" sx={{ fontSize: { xs: 28, md: 34 } }}>
            Sales & Financials
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: 15 }}>
            Invoices, collections, GST and CRM-matched PDF downloads.
          </Typography>
        </Box>
        {isMobile ? (
          <IconButton aria-label="Export to Excel" color="primary" onClick={exportRows} disabled={rows.length === 0}>
            <Download size={20} />
          </IconButton>
        ) : (
          <Button variant="contained" startIcon={<Download size={18} />} onClick={exportRows} disabled={rows.length === 0}>
            Export to Excel
          </Button>
        )}
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={1}>
        <DateRangeFilter value={selection} onChange={setSelection} monthTotals={monthTotals} />
        <Typography variant="body2" color="text.secondary" className="hh-tabular">
          Compared with {prevRange.label}
        </Typography>
      </Stack>

      <Grid container spacing={1.5}>
        {kpiCards.map((item) => {
          const Icon = item.icon;
          const change = percentChange(item.current, item.previous);
          const good = change === null || change === 0 ? null : (change > 0) === item.higherIsBetter;
          return (
            <Grid key={item.title} item xs={6} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <Icon size={15} color={theme.palette.text.secondary} aria-hidden />
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }} noWrap>
                      {item.title}
                    </Typography>
                  </Stack>
                  <Typography className="hh-tabular" sx={{ mt: 0.75, fontWeight: 700, fontSize: { xs: 20, md: 26 }, lineHeight: 1.15 }} noWrap>
                    {item.value}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.5, minWidth: 0 }}>
                    {change !== null && (
                      <Typography
                        component="span"
                        className="hh-tabular"
                        title={`Previous period: ${formatINR(item.previous)}`}
                        sx={{
                          fontSize: 12,
                          fontWeight: 600,
                          flexShrink: 0,
                          color: good === null ? 'text.secondary' : good ? 'success.main' : 'error.main',
                        }}
                      >
                        {change > 0 ? '▲' : change < 0 ? '▼' : ''} {Math.abs(change).toFixed(change !== 0 && Math.abs(change) < 10 ? 1 : 0)}%
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {item.subtitle}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <SalesTrendCard
        rows={baseRows}
        range={range}
        onSelectMonth={(year, month) => setSelection({ kind: 'month', year, month })}
      />

      <Card
        sx={{ overflow: 'hidden' }}
      >
        {loading && <LinearProgress />}
        <CardContent sx={{ p: { xs: 1.5, md: 2.5 } }}>
          {pdfError && <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setPdfError(null)}>{pdfError}</Alert>}

          <TextField
            fullWidth
            size="small"
            placeholder="Search invoice, customer, center, reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ mb: 1.5 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              ),
            }}
          />

          <Stack spacing={1.25} sx={{ mb: 1.5 }}>
            <Stack direction="row" spacing={0.75} sx={{ overflowX: 'auto', pb: 0.5, '&::-webkit-scrollbar': { display: 'none' } }}>
              {STATUS_OPTIONS.map((s) => (
                <Chip
                  key={s}
                  clickable
                  label={s === 'all' ? 'All statuses' : statusLabel(s)}
                  color={status === s ? 'primary' : 'default'}
                  variant={status === s ? 'filled' : 'outlined'}
                  onClick={() => setStatus(s)}
                  sx={{ fontWeight: 700, flexShrink: 0 }}
                />
              ))}
            </Stack>
            {!isMobile ? (
              <Stack direction="row" gap={2}>
                <TextField select label="Company" size="small" value={company} onChange={(e) => setCompany(e.target.value)} sx={{ minWidth: 220 }}>
                  <MenuItem value="all">All companies</MenuItem>
                  {companies.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Stack>
            ) : (
              <TextField select label="Company" size="small" fullWidth value={company} onChange={(e) => setCompany(e.target.value)}>
                <MenuItem value="all">All companies</MenuItem>
                {companies.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            )}
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              {rows.length} invoice{rows.length === 1 ? '' : 's'} · {range.title}
            </Typography>
          </Stack>

          <Stack spacing={1.35} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {rows.length ? (
              rows.map((r) => (
                <InvoiceMobileCard
                  key={r.id}
                  row={r}
                  downloading={pdfLoadingId === r.id}
                  onOpen={() => setSelected(r)}
                  onDownload={() => void downloadInvoicePdf(r)}
                />
              ))
            ) : (
              <Alert severity="info" sx={{ borderRadius: 3 }}>
                {loading ? 'Loading invoices…' : 'No invoices match your filters.'}
              </Alert>
            )}
          </Stack>

          <Box sx={{ height: 620, width: '100%', display: { xs: 'none', md: 'block' } }}>
            <DataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              pageSizeOptions={[25, 50, 100]}
              initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
              disableRowSelectionOnClick
              onRowClick={(p) => setSelected(p.row)}
              sx={{ border: 0 }}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        fullScreen={isMobile}
        maxWidth="sm"
        sx={{ zIndex: (t) => t.zIndex.modal + 200 }}
        slotProps={{
          backdrop: { sx: { zIndex: (t) => t.zIndex.modal + 200 } },
        }}
        PaperProps={{
          sx: {
            zIndex: (t) => t.zIndex.modal + 201,
            borderRadius: isMobile ? 0 : 3,
            overflow: 'hidden',
            maxHeight: isMobile ? '100%' : '92vh',
            m: isMobile ? 0 : 2,
          },
        }}
      >
        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: isMobile ? '100%' : 'auto', overflow: 'hidden' }}>
          {selected && (
            <InvoiceDetailPanel
              row={selected}
              onClose={() => setSelected(null)}
              downloading={pdfLoadingId === selected.id}
              onDownload={() => void downloadInvoicePdf(selected)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
