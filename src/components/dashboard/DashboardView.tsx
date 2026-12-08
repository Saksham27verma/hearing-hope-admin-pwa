'use client';

import { useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  BookmarkCheck,
  CalendarCheck,
  ChevronRight,
  IndianRupee,
  PhoneCall,
  ReceiptText,
} from 'lucide-react';
import type { BookedRow } from '@/lib/reports/bookings';
import type { NormalizedSaleRow } from '@/lib/reports/sales';
import { orderBy } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import CenterWiseSalesChart from './CenterWiseSalesChart';
import DashboardHero from './DashboardHero';
import { dashboardCardSx, dashboardPageBackground } from './dashboardUi';
import LiveActivityFeed, { useDashboardLiveFeed } from './LiveActivityFeed';
import { useCollection } from '@/lib/hooks/useCollection';
import { useCenterScope } from '@/lib/hooks/useCenterScope';
import {
  COLLECTIONS,
  type AppointmentDoc,
  type CenterDoc,
  type EnquiryDoc,
  type SaleDoc,
} from '@/lib/firestore/queries';
import {
  appointmentMatchesDataScope,
  enquiryMatchesDataScope,
  saleMatchesDataScope,
} from '@/lib/tenant/centerScope';
import { buildBookedRows } from '@/lib/reports/bookings';
import { buildNormalizedSalesRows } from '@/lib/reports/sales';
import {
  appointmentStatusLabel,
  flattenFollowUps,
  getAppointmentDate,
  getSaleDate,
  summarizeSales,
} from '@/lib/utils/analytics';
import { formatINR, formatNumber, inRange, rangeFromPreset } from '@/lib/utils/dateRanges';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function displayNameFromProfile(
  profile: { displayName?: string; nickname?: string; email?: string } | null,
  email?: string | null,
) {
  const name = profile?.displayName || profile?.nickname;
  if (name) return name.split(' ')[0];
  const mail = profile?.email || email;
  if (mail) return mail.split('@')[0];
  return 'there';
}

function str(v: unknown, fallback = ''): string {
  if (v === undefined || v === null) return fallback;
  return String(v).trim() || fallback;
}

function asDate(v: unknown): Date | null {
  if (!v) return null;
  const ts = v as { toDate?: () => Date; seconds?: number };
  if (typeof ts?.toDate === 'function') return ts.toDate();
  if (typeof ts?.seconds === 'number') return new Date(ts.seconds * 1000);
  const d = new Date(v as string | number | Date);
  return Number.isFinite(d.getTime()) ? d : null;
}

function statusChipColor(label: string): 'success' | 'error' | 'warning' | 'info' | 'default' {
  if (label === 'Completed') return 'success';
  if (label === 'Cancelled') return 'error';
  if (label === 'Rescheduled') return 'info';
  if (label === 'No-show') return 'warning';
  return 'default';
}

function appointmentTimeLabel(appt: AppointmentDoc) {
  const start = getAppointmentDate(appt) ?? asDate(appt.appointmentDate) ?? asDate(appt.date);
  if (!start) return str(appt.time, '—');
  return start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function appointmentCustomerName(appt: AppointmentDoc) {
  return str(appt.patientName || appt.customerName || appt.name || appt.title, 'Guest');
}

function SectionHeader({
  icon: Icon,
  title,
  count,
  href,
  accent,
}: {
  icon: typeof IndianRupee;
  title: string;
  count: number;
  href: string;
  accent?: string;
}) {
  const theme = useTheme();
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
        <Icon size={18} color={accent || theme.palette.text.secondary} aria-hidden />
        <Typography component="h2" sx={{ fontWeight: 600, fontSize: 17 }} noWrap>
          {title}
          {count > 0 ? (
            <Typography component="span" color="text.secondary" className="hh-tabular" sx={{ fontWeight: 400, ml: 0.75, fontSize: 15 }}>
              {count}
            </Typography>
          ) : null}
        </Typography>
      </Stack>
      <Box
        component={Link}
        href={href}
        aria-label={`See all: ${title}`}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          minHeight: 32,
          fontSize: 15,
          color: 'primary.main',
          textDecoration: 'none',
          '&:hover': { textDecoration: 'underline' },
        }}
      >
        See All
      </Box>
    </Stack>
  );
}

function TodaySalesCard({ rows }: { rows: NormalizedSaleRow[] }) {
  const theme = useTheme();
  return (
    <Card sx={dashboardCardSx(theme)}>
      <CardContent>
        <SectionHeader icon={IndianRupee} title="Today's Sales" count={rows.length} href="/sales" />
        {rows.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            No sales recorded today yet.
          </Typography>
        ) : (
          <Stack divider={<Divider />}>
            {rows.map((row) => (
              <Stack key={row.id} direction="row" alignItems="center" spacing={1.5} sx={{ py: 1 }}>
                <Box minWidth={0} flex={1}>
                  <Typography sx={{ fontWeight: 600, fontSize: 15 }} noWrap>
                    {row.customerName}
                  </Typography>
                  <Typography
                    variant="caption"
                    className="hh-tabular" sx={{ color: 'text.secondary', display: 'block' }}
                    noWrap
                  >
                    {row.invoiceNumber}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {row.centerName} · {row.executive || '—'}
                  </Typography>
                </Box>
                <Typography className="hh-tabular" sx={{ fontWeight: 600, fontSize: 15, flexShrink: 0 }}>
                  {formatINR(row.total)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

function TodayBookingsCard({ rows }: { rows: BookedRow[] }) {
  const theme = useTheme();
  return (
    <Card sx={dashboardCardSx(theme)}>
      <CardContent>
        <SectionHeader icon={BookmarkCheck} title="Today's Bookings" count={rows.length} href="/reports" />
        {rows.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            No bookings recorded today yet.
          </Typography>
        ) : (
          <Stack divider={<Divider />}>
            {rows.map((row) => (
              <Stack key={`${row.enquiryId}-${row.visitIndex}`} direction="row" alignItems="center" spacing={1.5} sx={{ py: 1 }}>
                <Box minWidth={0} flex={1}>
                  <Typography sx={{ fontWeight: 600, fontSize: 15 }} noWrap>
                    {row.customerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {row.brandModel || '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {row.centerName} · {row.assignedTo || '—'}
                  </Typography>
                </Box>
                <Typography className="hh-tabular" sx={{ fontWeight: 600, fontSize: 15, flexShrink: 0 }}>
                  {formatINR(row.bookingTotal)}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

function ExecutiveMetric({
  label,
  value,
  sub,
  href,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  href: string;
  icon: typeof IndianRupee;
  accent: string;
}) {
  return (
    <Box
      component={Link}
      href={href}
      sx={{
        display: 'block',
        px: 2,
        py: 1.75,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'background-color 0.15s ease',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
        <Icon size={15} color={accent} aria-hidden />
        <Typography sx={{ fontWeight: 600, fontSize: 13, color: 'text.secondary' }} noWrap>
          {label}
        </Typography>
      </Stack>
      <Typography className="hh-tabular" sx={{ fontWeight: 700, fontSize: { xs: 20, sm: 24 }, lineHeight: 1.15 }} noWrap>
        {value}
      </Typography>
      {sub ? (
        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', mt: 0.5 }}>
          {sub}
        </Typography>
      ) : null}
    </Box>
  );
}

export default function DashboardView() {
  const theme = useTheme();
  const { user, userProfile } = useAuth();
  const { effectiveCenterId, allowedCenterIds } = useCenterScope();

  const today = useMemo(() => rangeFromPreset('today'), []);
  const thisMonth = useMemo(() => rangeFromPreset('this_month'), []);
  const now = useMemo(() => new Date(), []);

  const { data: sales, loading: salesLoading } = useCollection<SaleDoc>(COLLECTIONS.sales, [orderBy('createdAt', 'desc')]);
  const { data: enquiries, loading: enquiriesLoading } = useCollection<EnquiryDoc>(COLLECTIONS.enquiries, [orderBy('createdAt', 'desc')]);
  const { data: appointments, loading: apptsLoading } = useCollection<AppointmentDoc>(COLLECTIONS.appointments, [orderBy('createdAt', 'desc')]);
  const { data: centers } = useCollection<CenterDoc>(COLLECTIONS.centers);

  const loading = salesLoading || enquiriesLoading || apptsLoading;

  const normalizedSales = useMemo(() => buildNormalizedSalesRows(sales, enquiries, centers), [sales, enquiries, centers]);
  const scopedSales = useMemo(
    () => normalizedSales.filter((s) => saleMatchesDataScope({ centerId: s.centerId }, effectiveCenterId, allowedCenterIds)),
    [normalizedSales, effectiveCenterId, allowedCenterIds],
  );
  const scopedEnquiries = useMemo(
    () => enquiries.filter((e) => enquiryMatchesDataScope(e as Parameters<typeof enquiryMatchesDataScope>[0], effectiveCenterId, allowedCenterIds)),
    [enquiries, effectiveCenterId, allowedCenterIds],
  );
  const scopedAppointments = useMemo(
    () => appointments.filter((a) => appointmentMatchesDataScope(a as Parameters<typeof appointmentMatchesDataScope>[0], effectiveCenterId, allowedCenterIds)),
    [appointments, effectiveCenterId, allowedCenterIds],
  );

  const monthSales = useMemo(() => summarizeSales(scopedSales, thisMonth), [scopedSales, thisMonth]);
  const monthSalesRows = useMemo(
    () => scopedSales.filter((s) => inRange(getSaleDate(s), thisMonth)),
    [scopedSales, thisMonth],
  );
  const todaySales = useMemo(() => summarizeSales(scopedSales, today), [scopedSales, today]);
  const bookedRows = useMemo(() => buildBookedRows(scopedEnquiries, centers), [scopedEnquiries, centers]);
  const totalBookingValue = useMemo(
    () => bookedRows.reduce((sum, row) => sum + (Number(row.bookingTotal) || 0), 0),
    [bookedRows],
  );
  const todaySalesRows = useMemo(
    () =>
      scopedSales
        .filter((s) => inRange(getSaleDate(s), today))
        .sort((a, b) => (getSaleDate(b)?.getTime() || 0) - (getSaleDate(a)?.getTime() || 0)),
    [scopedSales, today],
  );

  const bookingsToday = useMemo(
    () =>
      bookedRows
        .filter((b) => {
          const d = b.advancePaidDate || b.bookingDate;
          return !!d && inRange(d, today);
        })
        .sort((a, b) => {
          const bt = (b.advancePaidDate || b.bookingDate)?.getTime() || 0;
          const at = (a.advancePaidDate || a.bookingDate)?.getTime() || 0;
          return bt - at;
        }),
    [bookedRows, today],
  );

  const { visible: feedVisible, exitingIds, dismiss: dismissFeed } = useDashboardLiveFeed(
    scopedSales,
    bookedRows,
    today,
    !loading,
  );

  const followUps = useMemo(() => flattenFollowUps(scopedEnquiries), [scopedEnquiries]);
  const callsToday = useMemo(
    () => followUps.filter((f) => f.date && f.date >= today.start && f.date <= today.end),
    [followUps, today],
  );

  const todayAppointments = useMemo(() => {
    return scopedAppointments
      .filter((a) => {
        const d = getAppointmentDate(a);
        return d && d >= today.start && d <= today.end;
      })
      .sort((a, b) => (getAppointmentDate(a)?.getTime() || 0) - (getAppointmentDate(b)?.getTime() || 0));
  }, [scopedAppointments, today]);

  const apptStatusCounts = useMemo(() => {
    let scheduled = 0;
    let completed = 0;
    for (const appt of todayAppointments) {
      const label = appointmentStatusLabel(appt.status);
      if (label === 'Scheduled') scheduled += 1;
      else if (label === 'Completed') completed += 1;
    }
    return { scheduled, completed };
  }, [todayAppointments]);

  const centerName = (id?: string) => centers.find((c) => c.id === id)?.name || '—';
  const firstName = displayNameFromProfile(userProfile, user?.email);
  const monthLabel = format(thisMonth.start, 'MMM yyyy');


  return (
    <>
      <LiveActivityFeed visible={feedVisible} exitingIds={exitingIds} onDismiss={dismissFeed} />

      <Box sx={dashboardPageBackground(theme)}>
      <Stack spacing={2}>
        {loading && <LinearProgress aria-label="Loading dashboard" sx={{ borderRadius: 99 }} />}

        <DashboardHero
          greeting={greetingForHour(now.getHours())}
          firstName={firstName}
          now={now}
          monthLabel={monthLabel}
        />

        <Card sx={{ ...dashboardCardSx(theme), overflow: 'hidden' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
              '& > a': { borderRight: '0.5px solid', borderBottom: '0.5px solid', borderColor: 'divider' },
              '& > a:nth-of-type(2n)': { borderRightWidth: { xs: 0, sm: '0.5px' } },
              '& > a:nth-of-type(n+3)': { borderBottomWidth: 0 },
              '& > a:last-of-type': { borderRightWidth: 0 },
              '@media (min-width: 600px)': {
                '& > a': { borderBottomWidth: 0 },
                '& > a:not(:last-of-type)': { borderRightWidth: '0.5px' },
              },
            }}
          >
            <ExecutiveMetric
              label="Sales This Month"
              value={formatINR(monthSales.total)}
              sub={`${formatNumber(monthSales.count)} invoices · ${formatINR(monthSales.paid)} received`}
              href="/sales"
              icon={IndianRupee}
              accent={theme.palette.text.secondary}
            />
            <ExecutiveMetric
              label="Bookings"
              value={formatINR(totalBookingValue)}
              sub={`${formatNumber(bookedRows.length)} total · ${formatNumber(bookingsToday.length)} today`}
              href="/reports"
              icon={ReceiptText}
              accent={theme.palette.text.secondary}
            />
            <ExecutiveMetric
              label="Calls Today"
              value={formatNumber(callsToday.length)}
              sub="Follow-ups logged"
              href="/calls"
              icon={PhoneCall}
              accent={theme.palette.text.secondary}
            />
            <ExecutiveMetric
              label="Appointments"
              value={formatNumber(todayAppointments.length)}
              sub={
                todayAppointments.length
                  ? `${apptStatusCounts.scheduled} scheduled · ${apptStatusCounts.completed} done`
                  : 'None today'
              }
              href="/appointments"
              icon={CalendarCheck}
              accent={theme.palette.text.secondary}
            />
          </Box>
        </Card>

        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 3fr) minmax(0, 2fr)' }, alignItems: 'start' }}>
        <CenterWiseSalesChart rows={monthSalesRows} periodLabel={monthLabel} />

        <Card sx={dashboardCardSx(theme)}>
          <CardContent>
            <SectionHeader
              icon={CalendarCheck}
              title="Today's Appointments"
              count={todayAppointments.length}
              href="/appointments"
              accent={theme.palette.text.secondary}
            />

            {todayAppointments.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                No appointments for today.
              </Typography>
            ) : (
              <Stack divider={<Divider />}>
                {todayAppointments.slice(0, 12).map((appt) => {
                  const status = appointmentStatusLabel(appt.status);
                  const start = getAppointmentDate(appt);
                  const isPast = start ? start.getTime() < now.getTime() && status === 'Scheduled' : false;

                  return (
                    <Stack
                      key={appt.id}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{
                        py: 1,
                        minHeight: 44,
                      }}
                    >
                      <Typography
                        sx={{
                          width: 64,
                          flexShrink: 0,
                          fontWeight: isPast ? 600 : 400,
                          fontSize: 15,
                          color: isPast ? 'warning.main' : 'text.secondary',
                        }}
                        className="hh-tabular"
                        title={isPast ? 'Start time has passed' : undefined}
                      >
                        {appointmentTimeLabel(appt)}
                      </Typography>
                      <Box minWidth={0} flex={1}>
                        <Typography sx={{ fontWeight: 600, fontSize: 15 }} noWrap>
                          {appointmentCustomerName(appt)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                          {centerName(str(appt.centerId || appt.center))}
                        </Typography>
                      </Box>
                      <Chip
                        label={status}
                        size="small"
                        color={statusChipColor(status)}
                        variant="outlined"
                        sx={{ flexShrink: 0 }}
                      />
                    </Stack>
                  );
                })}
              </Stack>
            )}

            {todayAppointments.length > 12 ? (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                {todayAppointments.length - 12} more in Appointments
              </Typography>
            ) : null}
          </CardContent>
        </Card>

        </Box>

        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
          <TodaySalesCard rows={todaySalesRows} />
          <TodayBookingsCard rows={bookingsToday} />
        </Box>
      </Stack>
      </Box>
    </>
  );
}
