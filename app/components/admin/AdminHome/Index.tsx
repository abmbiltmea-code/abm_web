import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  Layers,
  Mail,
  Newspaper,
  Plus,
} from "lucide-react";
import connectDB from "@/lib/mongodb";
import Projects from "@/app/models/Projects";
import News from "@/app/models/News";
import Gallery from "@/app/models/Gallery";
import Sector from "@/app/models/Sector";
import Careers from "@/app/models/Careers";
import Divisions from "@/app/models/Divisions";
import HomeEnquiry from "@/app/models/HomeEnquiry";
import ContactEnquiry from "@/app/models/ContactEnquiry";
import CareerEnquiry from "@/app/models/CareerEnquiry";

const ADMIN = "/4bm-4dm1n";
const DAY_MS = 24 * 60 * 60 * 1000;
const TIME_ZONE = "Asia/Dubai";

type Hideable = { isHidden?: boolean };

type EnquiryKind = "home" | "contact" | "career";

interface RecentEnquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  email: string;
  detail: string;
  createdAt: Date;
}

const ENQUIRY_META: Record<
  EnquiryKind,
  {
    label: string;
    href: string;
    tone: string;
    iconTone: string;
    bar: string;
    // chart segment (dark hero) and card sparkline
    chart: string;
    spark: string;
    accent: string;
  }
> = {
  home: {
    label: "Home",
    href: `${ADMIN}/forms/home-enquiry`,
    tone: "bg-sky-50 text-sky-700 border-sky-200",
    iconTone: "bg-sky-50 text-sky-600 ring-sky-100",
    bar: "from-sky-400 to-sky-500",
    chart: "bg-sky-400",
    spark: "bg-sky-400",
    accent: "before:bg-sky-400",
  },
  contact: {
    label: "Contact",
    href: `${ADMIN}/forms/contact-enquiry`,
    tone: "bg-violet-50 text-violet-700 border-violet-200",
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
    bar: "from-violet-400 to-violet-500",
    chart: "bg-violet-400",
    spark: "bg-violet-400",
    accent: "before:bg-violet-400",
  },
  career: {
    label: "Career",
    href: `${ADMIN}/forms/career-enquiry`,
    tone: "bg-amber-50 text-amber-700 border-amber-200",
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
    bar: "from-amber-400 to-amber-500",
    chart: "bg-amber-400",
    spark: "bg-amber-400",
    accent: "before:bg-amber-400",
  },
};

const CHART_DAYS = 14;

const dayKey = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIME_ZONE,
  }).format(d);

const formatShortDay = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  }).format(d);

const greetingFor = (d: Date) => {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: TIME_ZONE,
    }).format(d),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const countVisible = (list: Hideable[] = []) => ({
  total: list.length,
  hidden: list.filter((i) => i?.isHidden).length,
});

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(d);

const relativeTime = (d: Date, now: Date) => {
  const mins = Math.max(0, Math.round((now.getTime() - d.getTime()) / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? "Yesterday" : `${days} days ago`;
  return formatDate(d);
};

function SectionHeading({
  title,
  count,
  hint,
}: {
  title: string;
  count?: number;
  hint?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <h2 className="flex items-center gap-2 font-tasa text-[13px] font-semibold uppercase tracking-[0.1em] text-secondary/75">
        <span className="h-3.5 w-[3px] rounded-full bg-primary" />
        {title}
        {count !== undefined && (
          <span className="rounded-full bg-black/[0.06] px-2 py-0.5 font-sans text-[11px] font-medium tracking-normal text-secondary/60">
            {count}
          </span>
        )}
      </h2>
      {hint && <span className="text-[12px] text-secondary/45">{hint}</span>}
    </div>
  );
}

const formatGreetingDate = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(d);

async function getDashboardData() {
  await connectDB();

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const recentSelect = "firstName secondName lastName email createdAt";
  // One extra day of margin so the Dubai-time day boundaries are fully covered.
  const chartStart = new Date(now.getTime() - (CHART_DAYS + 1) * DAY_MS);
  const dailyPipeline = [
    { $match: { createdAt: { $gte: chartStart } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: TIME_ZONE,
          },
        },
        n: { $sum: 1 },
      },
    },
  ];

  const [
    projectsDoc,
    newsDoc,
    galleryDoc,
    sectorDoc,
    careersDoc,
    divisionsTotal,
    homeTotal,
    homeWeek,
    contactTotal,
    contactWeek,
    careerTotal,
    careerWeek,
    recentHome,
    recentContact,
    recentCareer,
    dailyHome,
    dailyContact,
    dailyCareer,
  ] = await Promise.all([
    Projects.findOne({}).select("items.isHidden locations._id statuses._id").lean(),
    News.findOne({}).select("items.isHidden categories._id").lean(),
    Gallery.findOne({}).select("items.isHidden categories._id").lean(),
    Sector.findOne({}).select("secondSection.sectors.isHidden").lean(),
    Careers.findOne({}).select("thirdSection.jobs.isHidden").lean(),
    Divisions.countDocuments({}),
    HomeEnquiry.countDocuments({}),
    HomeEnquiry.countDocuments({ createdAt: { $gte: weekAgo } }),
    ContactEnquiry.countDocuments({}),
    ContactEnquiry.countDocuments({ createdAt: { $gte: weekAgo } }),
    CareerEnquiry.countDocuments({}),
    CareerEnquiry.countDocuments({ createdAt: { $gte: weekAgo } }),
    HomeEnquiry.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select(`${recentSelect} subject`)
      .lean(),
    ContactEnquiry.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select(recentSelect)
      .lean(),
    CareerEnquiry.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select(`${recentSelect} appliedFor`)
      .lean(),
    HomeEnquiry.aggregate(dailyPipeline),
    ContactEnquiry.aggregate(dailyPipeline),
    CareerEnquiry.aggregate(dailyPipeline),
  ]);

  const toMap = (rows: { _id: string; n: number }[]) =>
    new Map(rows.map((r) => [r._id, r.n]));
  const perKind = {
    home: toMap(dailyHome),
    contact: toMap(dailyContact),
    career: toMap(dailyCareer),
  };
  const daily = Array.from({ length: CHART_DAYS }, (_, i) => {
    const date = new Date(now.getTime() - (CHART_DAYS - 1 - i) * DAY_MS);
    const key = dayKey(date);
    const home = perKind.home.get(key) ?? 0;
    const contact = perKind.contact.get(key) ?? 0;
    const career = perKind.career.get(key) ?? 0;
    return { date, home, contact, career, count: home + contact + career };
  });

  // Lean documents are untyped from these models; read defensively.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const p = projectsDoc as any;
  const n = newsDoc as any;
  const g = galleryDoc as any;
  const s = sectorDoc as any;
  const c = careersDoc as any;

  const toRecent = (kind: EnquiryKind, docs: any[]): RecentEnquiry[] =>
    docs.map((d) => ({
      id: String(d._id),
      kind,
      name:
        [d.firstName, d.secondName ?? d.lastName].filter(Boolean).join(" ") ||
        "Unknown",
      email: d.email ?? "",
      detail:
        kind === "home"
          ? d.subject ?? ""
          : kind === "career"
            ? d.appliedFor
              ? `Applied for ${d.appliedFor}`
              : ""
            : "",
      createdAt: new Date(d.createdAt),
    }));
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const recent = [
    ...toRecent("home", recentHome),
    ...toRecent("contact", recentContact),
    ...toRecent("career", recentCareer),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 6);

  return {
    now,
    content: {
      projects: {
        ...countVisible(p?.items),
        meta: `${p?.locations?.length ?? 0} locations · ${p?.statuses?.length ?? 0} statuses`,
      },
      news: {
        ...countVisible(n?.items),
        meta: `${n?.categories?.length ?? 0} categories`,
      },
      gallery: {
        ...countVisible(g?.items),
        meta: `${g?.categories?.length ?? 0} categories`,
      },
      sectors: countVisible(s?.secondSection?.sectors),
      jobs: countVisible(c?.thirdSection?.jobs),
      divisions: divisionsTotal,
    },
    enquiries: {
      home: { total: homeTotal, week: homeWeek },
      contact: { total: contactTotal, week: contactWeek },
      career: { total: careerTotal, week: careerWeek },
    },
    recent,
    daily,
  };
}

export default async function AdminHome() {
  await connection();
  const data = await getDashboardData();
  const { content, enquiries, recent, now, daily } = data;

  const totalWeek =
    enquiries.home.week + enquiries.contact.week + enquiries.career.week;
  const totalEnquiries =
    enquiries.home.total + enquiries.contact.total + enquiries.career.total;
  const chartTotal = daily.reduce((sum, d) => sum + d.count, 0);
  const chartMax = Math.max(1, ...daily.map((d) => d.count));

  const contentCards = [
    {
      label: "Projects",
      href: `${ADMIN}/projects`,
      icon: FolderKanban,
      total: content.projects.total,
      hidden: content.projects.hidden,
      meta: content.projects.meta,
    },
    {
      label: "News",
      href: `${ADMIN}/news`,
      icon: Newspaper,
      total: content.news.total,
      hidden: content.news.hidden,
      meta: content.news.meta,
    },
    {
      label: "Gallery",
      href: `${ADMIN}/gallery`,
      icon: Images,
      total: content.gallery.total,
      hidden: content.gallery.hidden,
      meta: content.gallery.meta,
    },
    {
      label: "Sectors",
      href: `${ADMIN}/sectors`,
      icon: Building2,
      total: content.sectors.total,
      hidden: content.sectors.hidden,
    },
    {
      label: "Open Jobs",
      href: `${ADMIN}/careers`,
      icon: BriefcaseBusiness,
      total: content.jobs.total,
      hidden: content.jobs.hidden,
    },
    {
      label: "Divisions",
      href: `${ADMIN}/divisions`,
      icon: Layers,
      total: content.divisions,
    },
  ];

  const enquiryCards = (
    [
      { kind: "home", icon: Inbox },
      { kind: "contact", icon: Mail },
      { kind: "career", icon: FileText },
    ] as const
  ).map(({ kind, icon }) => ({
    kind,
    icon,
    ...ENQUIRY_META[kind],
    ...enquiries[kind],
  }));

  const quickActions = [
    { label: "Add Project", href: `${ADMIN}/projects/items/new`, icon: FolderKanban },
    { label: "Add News", href: `${ADMIN}/news/items/new`, icon: Newspaper },
    { label: "Add Job", href: `${ADMIN}/careers/jobs/new`, icon: BriefcaseBusiness },
    { label: "Add Sector", href: `${ADMIN}/sectors/sector/new`, icon: Building2 },
    { label: "Add Division", href: `${ADMIN}/divisions/new`, icon: Layers },
    { label: "Add Album", href: `${ADMIN}/gallery/items/new`, icon: Images },
  ];

  const cardBase =
    "rounded-2xl bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]";
  const cardHover =
    "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(0,0,0,0.04),0_16px_32px_-12px_rgba(0,0,0,0.14)]";

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-[#1f1f1f] text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.45)]">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        <div className="relative grid grid-cols-1 xl:grid-cols-[1fr_minmax(0,520px)] gap-8 p-7 md:p-8">
          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-[12px] uppercase tracking-[0.14em] text-white/50">
                {formatGreetingDate(now)}
              </p>
              <h1 className="mt-2 text-[30px] leading-tight">
                {greetingFor(now)}
              </h1>
              <p className="mt-1 text-sm text-white/60">
                Here&apos;s what&apos;s happening across the ABM website.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl bg-white/[0.06] ring-1 ring-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/50">
                  Last 7 days
                </p>
                <p className="mt-1 text-[26px] leading-none font-semibold">
                  {totalWeek}
                  <span className="ml-1.5 text-[13px] font-normal text-white/60">
                    {totalWeek === 1 ? "enquiry" : "enquiries"}
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.06] ring-1 ring-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-wider text-white/50">
                  All time
                </p>
                <p className="mt-1 text-[26px] leading-none font-semibold">
                  {totalEnquiries}
                  <span className="ml-1.5 text-[13px] font-normal text-white/60">
                    total
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 14-day enquiries chart */}
          <figure className="flex flex-col">
            <figcaption className="flex items-baseline justify-between">
              <span className="text-[13px] text-white/70">
                Enquiries · last {CHART_DAYS} days
              </span>
              <span className="text-[12px] text-white/45">
                {chartTotal} total
              </span>
            </figcaption>

            <div className="relative mt-4 h-[150px]">
              {/* recessive gridline at max */}
              <div className="absolute inset-x-0 top-0 border-t border-dashed border-white/10" />
              <span className="absolute -top-2 right-0 -translate-y-full text-[10px] text-white/35">
                {chartMax}
              </span>
              <div className="absolute inset-x-0 bottom-0 border-t border-white/15" />

              <div
                className="relative flex h-full items-end gap-[3px]"
                role="img"
                aria-label={`Daily enquiries for the last ${CHART_DAYS} days`}
              >
                {daily.map((d, i) => {
                  const isToday = i === daily.length - 1;
                  const pct = (d.count / chartMax) * 100;
                  return (
                    <div
                      key={i}
                      className="group relative flex h-full flex-1 items-end"
                    >
                      {/* hover hit-area spans the full column */}
                      {d.count === 0 ? (
                        <div className="h-[2px] w-full rounded-full bg-white/15" />
                      ) : (
                        <div
                          className={`flex w-full flex-col-reverse gap-px overflow-hidden rounded-t-[4px] transition-opacity ${
                            isToday ? "" : "opacity-75 group-hover:opacity-100"
                          }`}
                          style={{ height: `${pct}%` }}
                        >
                          {(["home", "contact", "career"] as const).map((k) =>
                            d[k] > 0 ? (
                              <div
                                key={k}
                                className={ENQUIRY_META[k].chart}
                                style={{ flexGrow: d[k] }}
                              />
                            ) : null,
                          )}
                        </div>
                      )}
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-secondary opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                        <p className="font-semibold">
                          {d.count} {d.count === 1 ? "enquiry" : "enquiries"} ·{" "}
                          {formatShortDay(d.date)}
                        </p>
                        {d.count > 0 && (
                          <p className="mt-0.5 text-secondary/60">
                            {(["home", "contact", "career"] as const)
                              .filter((k) => d[k] > 0)
                              .map((k) => `${ENQUIRY_META[k].label} ${d[k]}`)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex justify-between text-[10px] text-white/40">
              <span>{formatShortDay(daily[0].date)}</span>
              <span>Today</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/60">
              {(["home", "contact", "career"] as const).map((k) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-[3px] ${ENQUIRY_META[k].chart}`} />
                  {ENQUIRY_META[k].label}
                </span>
              ))}
            </div>
          </figure>
        </div>
      </section>

      {/* Enquiries */}
      <section className="flex flex-col gap-3">
        <SectionHeading title="Enquiries" count={totalEnquiries} hint={`Last ${CHART_DAYS} days trend`} />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {enquiryCards.map((card) => {
            const Icon = card.icon;
            const share = totalEnquiries
              ? Math.round((card.total / totalEnquiries) * 100)
              : 0;
            const series = daily.map((d) => d[card.kind]);
            const seriesMax = Math.max(1, ...series);
            return (
              <Link
                key={card.kind}
                href={card.href}
                className={`group relative overflow-hidden p-5 before:absolute before:inset-x-0 before:top-0 before:h-[3px] ${card.accent} ${cardBase} ${cardHover}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${card.iconTone}`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="text-[13.5px] font-medium text-secondary/80">
                      {card.label} Enquiries
                    </span>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-secondary/40 transition-colors group-hover:border-secondary group-hover:bg-secondary group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <span className="text-[34px] font-semibold leading-none text-secondary">
                      {card.total}
                    </span>
                    <span
                      className={`ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[11px] font-medium ${
                        card.week > 0
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      +{card.week} this week
                    </span>
                  </div>
                  {/* sparkline: this type, last 14 days */}
                  <div className="flex h-9 w-[112px] shrink-0 items-end gap-[2px]" aria-hidden>
                    {series.map((v, i) => (
                      <span
                        key={i}
                        className={`flex-1 rounded-t-[2px] ${v ? card.spark : "bg-black/[0.07]"} ${
                          v && i < series.length - 1 ? "opacity-60" : ""
                        }`}
                        style={{ height: v ? `${Math.max(14, (v / seriesMax) * 100)}%` : "2px" }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-black/[0.06] pt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${card.bar}`}
                      style={{ width: `${share}%` }}
                    />
                  </div>
                  <p className="mt-1.5 flex justify-between text-[11px] text-gray-400">
                    <span>{share}% of all enquiries</span>
                    <span className="font-medium text-secondary/50 transition-colors group-hover:text-primary">
                      Open inbox
                    </span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Content overview */}
      <section className="flex flex-col gap-3">
        <SectionHeading title="Website Content" hint="Click a card to manage" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
          {contentCards.map((card) => {
            const Icon = card.icon;
            const hidden = card.hidden ?? 0;
            const live = card.total - hidden;
            return (
              <Link
                key={card.label}
                href={card.href}
                className={`group flex flex-col p-4 ${cardBase} ${cardHover}`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F4F2] text-secondary/70 ring-1 ring-black/[0.05] transition-colors group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-secondary/25 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <span className="mt-4 text-[28px] font-semibold leading-none text-secondary">
                  {card.total}
                </span>
                <span className="mt-1.5 text-[13px] font-medium text-secondary/80">
                  {card.label}
                </span>
                <span className="mt-0.5 min-h-[16px] text-[11px] text-gray-400">
                  {card.meta ?? ""}
                </span>
                {card.hidden !== undefined && (
                  <div className="mt-3 flex items-center gap-2 border-t border-black/[0.06] pt-2.5 text-[11px]">
                    <span className="flex items-center gap-1 text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                      {live} live
                    </span>
                    {hidden > 0 && (
                      <span className="flex items-center gap-1 text-secondary/50">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary/30" />
                        {hidden} hidden
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent enquiries + quick actions */}
      <section className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
        <div className={cardBase}>
          <div className="border-b border-black/[0.06] px-5 py-4">
            <SectionHeading title="Recent Enquiries" hint="Latest 6" />
          </div>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-300">
                <Inbox className="h-5 w-5" />
              </span>
              <p className="text-sm text-gray-400">No enquiries yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.05] p-2">
              {recent.map((e) => {
                const meta = ENQUIRY_META[e.kind];
                const initials =
                  e.name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("") || "?";
                return (
                  <li key={`${e.kind}-${e.id}`}>
                    <Link
                      href={meta.href}
                      className="flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-gray-50"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${meta.iconTone}`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-secondary">
                          {e.name}
                        </p>
                        <p className="truncate text-[12px] text-gray-500">
                          {[e.email, e.detail].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.tone}`}
                      >
                        {meta.label}
                      </span>
                      <span
                        title={formatDate(e.createdAt)}
                        className="hidden w-[92px] shrink-0 text-right text-[12px] text-gray-400 sm:block"
                      >
                        {relativeTime(e.createdAt, now)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={`h-fit ${cardBase}`}>
          <div className="border-b border-black/[0.06] px-5 py-4">
            <SectionHeading title="Quick Actions" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 p-3">
            {quickActions.map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.href}
                  href={a.href}
                  className="group relative flex flex-col gap-3 rounded-xl border border-black/[0.07] bg-[#FAFAF9] p-3.5 text-[13px] font-medium text-secondary transition-all hover:border-primary/30 hover:bg-primary/[0.04] hover:text-primary"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-secondary/60 ring-1 ring-black/[0.06] transition-colors group-hover:bg-primary group-hover:text-white group-hover:ring-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{a.label}</span>
                  <Plus className="absolute right-3 top-3 h-4 w-4 text-secondary/25 transition-colors group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
