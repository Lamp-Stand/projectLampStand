"use client";

import {
  Activity,
  CheckCircle2,
  Clock3,
  Compass,
  HeartHandshake,
  ListChecks,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useQuery } from "convex/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/convex/_generated/api";
import MetricCard from "@/components/admin/MetricCard";
import ChartCard from "@/components/admin/ChartCard";

const seasonLabels: Record<string, string> = {
  uncertain_future: "Uncertain future",
  pressure_stress: "Pressure / stress",
  struggling_to_trust: "Struggling to trust",
  waiting: "Waiting",
  distant_from_god: "Distant from God",
  none: "None selected",
  unspecified: "Unspecified",
};

const seasonColors = [
  "var(--color-chart-blue)",
  "var(--color-chart-orange)",
  "var(--color-chart-purple)",
  "var(--color-chart-gold)",
  "var(--color-chart-green)",
  "var(--color-chart-muted)",
  "var(--color-chart-neutral)",
];

const feedbackLabels: Record<string, string> = {
  didnt_connect: "Didn't connect",
  it_was_helpful: "Helpful",
  landed_deeply: "Landed deeply",
};

const truncatePathTitle = (title: string) =>
  title.length > 24 ? `${title.slice(0, 24)}…` : title;

const formatCurrency = (minor: number, currency: "USD" | "NGN") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);

export default function AdminOverviewPage() {
  const overview = useQuery(api.admin.getOverviewMetrics);
  const pathStats = useQuery(api.admin.getPathStats);
  const completionTrend = useQuery(api.admin.getSessionCompletionsTrend);
  const seasons = useQuery(api.admin.getSpiritualSeasonDistribution);
  const feedback = useQuery(api.admin.getFeedbackSignals);

  const isLoading =
    overview === undefined ||
    pathStats === undefined ||
    completionTrend === undefined ||
    seasons === undefined ||
    feedback === undefined;

  const seasonChartData = (seasons ?? [])
    .filter((item) => item.count > 0)
    .map((item) => ({
      ...item,
      label: seasonLabels[item.season] ?? item.season,
    }));

  const feedbackChartData = feedback
    ? Object.entries(feedback.sessionPulsesQ1).map(([response, count]) => ({
        response: feedbackLabels[response] ?? response,
        count,
      }))
    : [];

  const pathChartData = [...(pathStats ?? [])]
    .sort((a, b) => b.enrolledCount - a.enrolledCount)
    .slice(0, 8)
    .map((path) => ({
      ...path,
      chartTitle: truncatePathTitle(path.title),
    }));

  const donationSummary = overview
    ? `${formatCurrency(overview.donations.totalUSDMinor, "USD")} USD · ${formatCurrency(overview.donations.totalNGNMinor, "NGN")} NGN`
    : "—";

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-success">
              Live data
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-admin-heading">
            Overview
          </h1>
          <p className="mt-2 text-sm text-text-admin-body">
            A clear view of what is happening across Lampstand.
          </p>
        </div>
        <p className="text-xs text-text-admin-muted">
          {new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
            year: "numeric",
          }).format(new Date())}
        </p>
      </header>

      <section
        aria-label="Key metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          icon={UsersRound}
          label="Total users"
          value={overview ? overview.totalUsers.toLocaleString() : "—"}
        />
        <MetricCard
          icon={CheckCircle2}
          label="Onboarding complete"
          value={overview ? `${overview.onboardingCompletionRate}%` : "—"}
          sublabel={
            overview
              ? `${overview.completedOnboarding.toLocaleString()} users`
              : undefined
          }
        />
        <MetricCard
          icon={Activity}
          label="Active journeys"
          value={overview ? overview.activeJourneys.toLocaleString() : "—"}
        />
        <MetricCard
          icon={Compass}
          label="Completed journeys"
          value={overview ? overview.completedJourneys.toLocaleString() : "—"}
        />
        <MetricCard
          icon={ListChecks}
          label="Session completions"
          value={
            overview ? overview.totalSessionCompletions.toLocaleString() : "—"
          }
        />
        <MetricCard
          icon={HeartHandshake}
          label="Completed donations"
          value={overview ? overview.donations.byStatus.completed.toLocaleString() : "—"}
          sublabel={overview ? donationSummary : undefined}
        />
        <MetricCard
          icon={Clock3}
          label="Waitlist signups"
          value={overview ? overview.waitlistCount.toLocaleString() : "—"}
        />
        <MetricCard
          icon={UserRound}
          label="Donation attempts"
          value={overview ? overview.donations.count.toLocaleString() : "—"}
          sublabel="All statuses"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Users by spiritual season"
          description="How onboarded users describe their current season."
        >
          <div className="h-[280px]">
            {isLoading ? (
              <ChartLoading />
            ) : seasonChartData.length === 0 ? (
              <ChartEmpty />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={seasonChartData}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={68}
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {seasonChartData.map((item, index) => (
                      <Cell
                        key={item.season}
                        fill={seasonColors[index % seasonColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend
                    verticalAlign="bottom"
                    height={42}
                    formatter={(value) => (
                      <span className="text-xs text-text-admin-body">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Session completions"
          description="Daily completions over the last 30 days."
        >
          <div className="h-[280px]">
            {isLoading ? (
              <ChartLoading />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={completionTrend} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid stroke="var(--color-border-admin-subtle)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => date.slice(5)}
                    tick={{ fill: "var(--color-text-admin-muted)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    interval={4}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--color-text-admin-muted)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--color-primary)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Path popularity"
          description={
            pathStats
              ? `Top ${Math.min(pathStats.length, 8)} paths by enrollment volume.`
              : "Enrollment volume for each formation path."
          }
        >
          <div
            style={{
              height: `${Math.max(280, pathChartData.length * 42)}px`,
            }}
          >
            {isLoading ? (
              <ChartLoading />
            ) : pathChartData.length === 0 ? (
              <ChartEmpty />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pathChartData}
                  layout="vertical"
                  margin={{ left: 16, right: 16, top: 8, bottom: 8 }}
                >
                  <CartesianGrid stroke="var(--color-border-admin-subtle)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "var(--color-text-admin-muted)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="chartTitle"
                    width={180}
                    interval={0}
                    tickMargin={8}
                    tick={{
                      fill: "var(--color-text-admin-body)",
                      fontSize: 11,
                    }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="enrolledCount"
                    fill="var(--color-chart-green)"
                    barSize={20}
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Session feedback"
          description="How users respond to completed daily sessions."
        >
          <div className="h-[280px]">
            {isLoading ? (
              <ChartLoading />
            ) : feedbackChartData.length === 0 ? (
              <ChartEmpty />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feedbackChartData} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid stroke="var(--color-border-admin-subtle)" vertical={false} />
                  <XAxis
                    dataKey="response"
                    tick={{ fill: "var(--color-text-admin-body)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--color-text-admin-muted)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--color-chart-orange)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>
      </section>
    </div>
  );
}

function ChartLoading() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border-spinner border-t-primary" />
    </div>
  );
}

function ChartEmpty() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-text-admin-muted">
      No data available yet.
    </div>
  );
}
