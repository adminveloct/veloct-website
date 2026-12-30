import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PAGES, findPageKey, getSlug } from "@/i18n/pages";
import type { Locale } from "@/i18n/pages";
import { getTeamData } from "@/lib/team";
import ProjectShowcase from "@/components/project-showcase";
import type { Project } from "@/components/project-showcase";
import ContactForm from "@/components/contact-form";
import ContactFaq from "@/components/contact-faq";
import type { FaqItem } from "@/components/contact-faq";
import PrivacyToc from "@/components/privacy-toc";
import PatentSpeedDemo from "@/components/patent-speed-demo";
import SectionDivider from "@/components/section-divider";
import Reveal from "@/components/reveal";
import { Container } from "@/components/ui/container";
import { CtaClosing } from "@/components/sections/cta-closing";

const PARTNER_LOGOS = [
  { src: "/images/logo-polairud-polri.webp", alt: "Polairud Polri" },
  { src: "/images/logo-istn.png", alt: "ISTN" },
  { src: "/images/logo-densus-88-polri.png", alt: "Densus 88 Polri" },
  { src: "/images/logo-korlantas-polri.png", alt: "Korlantas Polri" },
  { src: "/images/logo-telkom-akses.png", alt: "Telkom Akses" },
  { src: "/images/logo-pertamina-energy-institute.png", alt: "Pertamina Energy Institute" },
] as const;

type ServiceRole = {
  key: string;
  category: string;
  problem: string;
  solution: string;
  partnerNote?: string;
};

type WorkStep = {
  key: string;
  title: string;
  description: string;
  bg: string;
};

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamicParams = false;

const LOGO_ROW_BACKGROUNDS = ["bg-red-100", "bg-mint-100", "bg-sun-100"] as const;
const LOGO_SWATCHES = ["bg-red-500", "bg-forest-500", "bg-sun-500"] as const;
const VALUE_CARD_COLORS = [
  "bg-mint-100",
  "bg-mint-200",
  "bg-mint-300",
  "bg-mint-400",
] as const;
const VALUE_CARD_HEIGHTS = [
  "lg:min-h-[260px]",
  "lg:min-h-[300px]",
  "lg:min-h-[340px]",
  "lg:min-h-[380px]",
] as const;
const TEAM_MEMBER_BADGE_COLORS = [
  "bg-mint-100 text-neutral-900",
  "bg-mint-200 text-neutral-900",
  "bg-mint-300 text-neutral-900",
] as const;
const TEAM_PHOTOS: Record<string, string> = {
  "ivan-sudirman": "/images/tim/ivan-sudirman.webp",
  daffa: "/images/tim/daffa.webp",
  "fauzan-rajwa-dhavansyah": "/images/tim/fauzan-rajwa-dhavansyah.webp",
  "rizki-mahasari": "/images/tim/rizki-mahasari.webp",
  "azka-nurun-ala": "/images/tim/azka-nurun-ala.webp",
  "husnia-munzayana": "/images/tim/husnia-munzayana.webp",
  "asyifa-nurul-shafira": "/images/tim/asyifa-nurul-shafira.webp",
};

export async function generateStaticParams({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const { locale } = params;
  return PAGES.map((page) => ({ slug: page.slugs[locale as Locale] }));
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const key = findPageKey(locale, slug);
  if (!key) {
    return {};
  }
  const t = await getTranslations({ locale, namespace: key });
  const title = t("metaTitle");
  const description = t("metaDescription");

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/${slug}`,
      languages: {
        id: `/id/${getSlug(key, "id")}`,
        en: `/en/${getSlug(key, "en")}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}/${slug}`,
      locale: locale === "id" ? "id_ID" : "en_US",
      siteName: "VeloCT",
      type: "website",
      images: [
        {
          url: "/images/og-image.png",
          width: 2838,
          height: 1440,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/og-image.png"],
    },
  };
}

export default async function SlugPage({ params }: Props) {
  const { locale, slug } = await params;
  const key = findPageKey(locale, slug);
  if (!key) {
    notFound();
  }
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: key });

  if (key === "about") {
    const home = await getTranslations({ locale, namespace: "home" });
    const missionItems = t.raw("missionItems") as string[];
    const logoItems = t.raw("logoItems") as Array<{
      name: string;
      meaning: string;
    }>;
    const values = t.raw("values") as Array<{ title: string; text: string }>;
    const { teamLead, teamMembers } = getTeamData(locale);

    return (
      <div className="flex flex-1 flex-col bg-neutral-50">
        <section className="pb-16 pt-12 md:pb-24 md:pt-20">
          <Container size="default">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-neutral-900 md:text-5xl lg:text-[64px] lg:leading-[1.15]">
                {t("heading")}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-neutral-900 md:text-xl lg:text-[20px] lg:leading-8">
                {t("description")}
              </p>
            </div>
            {/* Foto tim di hero disembunyikan sementara
            <div className="w-full max-w-[519.33px] justify-self-center lg:justify-self-end">
              <div
                className="w-full overflow-hidden rounded-[28px]"
                style={{ aspectRatio: "519.33 / 480" }}
              >
                <Image
                  src="/images/foto-tim.webp"
                  alt={t("heroImageAlt")}
                  width={1536}
                  height={1149}
                  priority
                  sizes="(min-width: 1024px) 519px, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            */}
          </Container>
        </section>

        <SectionDivider
          topColor="#fbfbfa"
          bottomColor="#fbfbfa"
          stairColors={["#fbfbfa", "#fbfbfa"]}
        />

        <section className="py-20 md:py-28">
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-xl font-bold text-neutral-900 md:text-2xl">
                {t("visionLabel")}
              </h2>
            </Reveal>
            <Reveal effect="naik" delay={140}>
              <p className="mt-8 text-3xl font-semibold leading-tight tracking-tight text-neutral-900 md:mt-12 md:text-5xl lg:mt-16 lg:text-[56px] lg:leading-[1.15]">
                {t.rich("visionText", {
                  yellow: (chunks) => (
                    <span className="text-sun-500">{chunks}</span>
                  ),
                  indigo: (chunks) => (
                    <span className="text-indigo-700">{chunks}</span>
                  ),
                  ocean: (chunks) => (
                    <span className="text-ocean-700">{chunks}</span>
                  ),
                })}
              </p>
            </Reveal>
          </Container>
        </section>

        <section className="relative overflow-hidden bg-neutral-900 px-6 py-14 md:h-[480px] md:py-0">
          <Image
            src="/images/elemen-moto2.png"
            alt=""
            aria-hidden="true"
            width={416}
            height={1920}
            className="pointer-events-none absolute right-1 top-0 h-full w-14 object-fill md:right-6 md:w-[104px] lg:right-24 lg:w-[140px]"
          />
          <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center pr-14 md:pr-28 lg:pr-56 xl:pr-[180px] min-[1440px]:pr-[120px] min-[1536px]:pr-[84px]">
            <p className="text-xl font-bold text-white md:text-2xl">
              {t("motoLabel")}
            </p>
            <Reveal effect="kiri">
              <p className="mt-5 text-[40px] font-bold leading-none tracking-tight text-white md:mt-6 md:text-[64px] lg:text-[72px] xl:text-[96px] min-[1440px]:text-[112px]">
                {t("motoLine1")}
              </p>
            </Reveal>
            <Image
              src="/images/elemen-moto1.png"
              alt=""
              aria-hidden="true"
              width={4320}
              height={32}
              className="mt-6 h-2 w-full md:mt-16 md:h-[10px]"
            />
            <Reveal effect="kanan" delay={140}>
              <p className="mt-6 text-right text-[40px] font-bold leading-none tracking-tight text-white md:mt-16 md:text-[64px] lg:text-[72px] xl:text-[96px] min-[1440px]:text-[112px]">
                {t("motoLine2")}
              </p>
            </Reveal>
          </div>
        </section>

        <section className="pb-14 pt-14 md:pb-20 md:pt-20">
          <Container size="default" className="grid gap-8 md:grid-cols-[180px_1fr] md:gap-x-10 lg:gap-x-14">
            <Reveal effect="naik">
              <h2 className="text-3xl font-bold text-neutral-900 md:pt-8 lg:text-[40px]">
                {t("missionLabel")}
              </h2>
            </Reveal>
            <ul className="flex flex-col gap-2">
              {missionItems.map((item, index) => (
                <Reveal key={item} effect="naik" delay={index * 70}>
                  <li className="flex gap-1.5 md:items-center md:gap-6">
                    <span className="flex w-12 shrink-0 items-center justify-center bg-neutral-900 text-2xl font-bold text-white md:h-32 md:w-[113px] md:rounded-full md:text-4xl">
                      {index + 1}
                    </span>
                    <p className="flex-1 bg-neutral-100 px-4 py-4 text-base leading-7 text-neutral-900 md:rounded-md md:px-8 md:py-6 md:text-[20px] md:leading-8">
                      {item}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>

        <SectionDivider
          variant="data"
          topColor="#fbfbfa"
          bottomColor="#fbfbfa"
        />

        <section className="pb-14 pt-14 md:pb-20 md:pt-24">
          <Container size="default">
            <div className="grid items-center gap-10 md:grid-cols-2">
              <Image
                src="/images/logo-veloct-black.png"
                alt="VeloCT"
                width={152}
                height={100}
                className="h-auto w-full max-w-[320px]"
              />
              <div>
                <h2 className="text-xl font-semibold text-neutral-900 md:text-2xl">
                  {t("nameLabel")}
                </h2>
                <p className="mt-4 text-[56px] font-bold leading-none tracking-tight text-neutral-900 md:text-[64px] lg:text-[72px]">
                  {t("nameWord")}
                </p>
                <p className="mt-6 max-w-xl text-[20px] leading-8 text-neutral-900">
                  {t("nameText")}
                </p>
              </div>
            </div>

            <div className="mt-16 md:mt-20">
              <h2 className="text-3xl font-semibold text-neutral-900 md:text-[36px]">
                {t("logoLabel")}
              </h2>
              <p className="mt-4 text-lg leading-8 text-neutral-900">
                {t("logoText")}
              </p>
              <ul className="mt-8 flex flex-col gap-2">
                {logoItems.map((item, index) => (
                  <Reveal
                    key={item.name}
                    effect="turun"
                    delay={index * 110}
                  >
                    <li
                      className={`flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:gap-10 sm:px-8 sm:py-6 ${LOGO_ROW_BACKGROUNDS[index]}`}
                    >
                      <span className="flex items-center gap-4 sm:contents">
                        <span
                          aria-hidden="true"
                          className={`h-[18px] w-[18px] shrink-0 rounded-[2px] ${LOGO_SWATCHES[index]}`}
                        />
                        <span className="text-xl font-bold text-neutral-900 sm:w-40 sm:shrink-0 sm:text-2xl">
                          {item.name}
                        </span>
                      </span>
                      <span className="text-lg leading-8 text-neutral-900 sm:text-2xl">
                        {item.meaning}
                      </span>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        <SectionDivider
          topColor="#fbfbfa"
          bottomColor="#fbfbfa"
          stairColors={["#fbfbfa", "#fbfbfa"]}
          flipX
        />

        <section className="pb-14 pt-14 md:pb-20 md:pt-20">
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-3xl font-semibold text-neutral-900 md:text-[40px]">
                {t("valuesLabel")}
              </h2>
            </Reveal>
            <ul className="mt-8 grid gap-0 sm:grid-cols-2 sm:gap-3 lg:mt-12 lg:grid-cols-4 lg:items-end">
              {values.map((item, index) => (
                <Reveal key={item.title} effect="pop" delay={index * 80}>
                  <li
                    className={`px-6 py-6 ${VALUE_CARD_COLORS[index]} ${VALUE_CARD_HEIGHTS[index]}`}
                  >
                    <h3 className="text-xl font-bold leading-snug text-neutral-900 md:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-4 text-base leading-7 text-neutral-900">
                      {item.text}
                    </p>
                  </li>
                </Reveal>
              ))}
            </ul>

            <Reveal effect="dum">
              <div className="flex flex-col gap-6 bg-neutral-900 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-8 md:py-12">
                <p className="text-[40px] font-bold leading-none tracking-tight text-white md:text-7xl lg:text-[80px]">
                  {t("valuesBanner")}
                </p>
                <p className="max-w-md text-xl leading-8 text-white md:text-2xl md:leading-9">
                  {t("valuesBannerText")}
                </p>
              </div>
            </Reveal>

            <div
              id="paten"
              className="mt-12 flex flex-col gap-10 rounded-[20px] border border-neutral-200/80 bg-neutral-100 p-6 md:mt-16 md:p-10 lg:flex-row lg:items-center lg:gap-12"
            >
              <div className="flex-1">
                <Reveal effect="dum" className="inline-block">
                  <span className="inline-flex rounded-xl bg-mint-300 px-4 py-1.5 text-sm font-semibold text-neutral-900">
                    {t("patentLabel")}
                  </span>
                </Reveal>
                <Reveal effect="naik" delay={100}>
                  <h2 className="mt-5 text-2xl font-bold leading-tight tracking-tight text-neutral-900 md:text-3xl lg:text-[38px]">
                    {t("patentTitle")}
                  </h2>
                  <p className="mt-3 text-base leading-7 text-neutral-800 md:text-lg md:leading-8">
                    {t("patentBody")}
                  </p>
                  <p className="mt-4 text-xs font-medium text-neutral-600 md:text-sm">
                    {t("patentMeta")}
                  </p>
                </Reveal>
              </div>

              <div className="flex-1">
                <PatentSpeedDemo locale={locale} />
              </div>
            </div>
          </Container>
        </section>

        <SectionDivider
          topColor="#fbfbfa"
          bottomColor="#fbfbfa"
          stairColors={["#fbfbfa", "#fbfbfa"]}
          flipX
          flipY
        />

        <section className="pb-16 pt-14 md:pb-24 md:pt-20">
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-3xl font-semibold text-neutral-900 md:text-[40px]">
                {t("teamLabel")}
              </h2>
            </Reveal>

            <Reveal effect="pop">
              <article className="mt-8 flex flex-col gap-4 rounded-[20px] bg-mint-100 p-4 md:mt-10 md:grid md:grid-cols-[minmax(0,260px)_1fr] md:items-center md:gap-6 md:p-5 lg:grid-cols-[minmax(0,300px)_1fr]">
              <div
                className="relative w-full max-w-[240px] overflow-hidden rounded-[14px] bg-neutral-100 md:max-w-[260px] lg:max-w-[300px]"
                style={{ aspectRatio: "519.33 / 440" }}
              >
                <Image
                  src={TEAM_PHOTOS[teamLead.id]}
                  alt={teamLead.name}
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 768px) 260px, 240px"
                  className="object-cover object-[center_35%]"
                />
              </div>
              <div className="flex flex-col items-start justify-center">
                <span className="rounded-md bg-mint-300 px-3 py-1 text-xs font-bold text-neutral-900 md:text-sm">
                  {teamLead.badge}
                </span>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl">
                  {teamLead.name}
                </h3>
                {teamLead.certifications.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-neutral-900">
                      {t("teamCertLabel")}
                    </p>
                    <ul className="mt-1.5 flex flex-wrap gap-2">
                      {teamLead.certifications.map((certification) => (
                        <li
                          key={certification}
                          className="rounded-md bg-neutral-200 px-3 py-1.5 text-xs font-medium leading-snug text-neutral-800"
                        >
                          {certification}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {teamLead.skills && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-neutral-900">
                      {t("teamSkillsLabel")}
                    </p>
                    <p className="mt-0.5 text-sm text-neutral-700">
                      {teamLead.skills}
                    </p>
                  </div>
                )}
                {teamLead.bio && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-neutral-900">
                      {t("teamBioLabel")}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-neutral-600">
                      {teamLead.bio}
                    </p>
                  </div>
                )}
              </div>
            </article>
            </Reveal>

            <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
              {teamMembers.map((member, index) => (
                <Reveal
                  key={member.id}
                  effect="naik"
                  delay={(index % 3) * 100}
                  className="h-full"
                >
                  <li className="flex h-full flex-col gap-4 rounded-[20px] bg-neutral-100 p-4 lg:grid lg:grid-cols-[112px_1fr] lg:grid-rows-[auto_1fr] lg:content-start lg:items-start lg:gap-x-3 lg:gap-y-2.5 lg:p-3.5 xl:grid-cols-[124px_1fr] xl:gap-x-4 xl:p-4">
                  <div
                    className="relative w-[160px] overflow-hidden rounded-[12px] bg-neutral-300 lg:col-start-1 lg:row-start-1 lg:w-full"
                    style={{ aspectRatio: "362.67 / 330" }}
                  >
                    <Image
                      src={TEAM_PHOTOS[member.id]}
                      alt={member.name}
                      fill
                      sizes="(min-width: 1280px) 124px, (min-width: 1024px) 112px, 160px"
                      className="object-cover object-[center_35%]"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col items-start lg:col-start-2 lg:row-start-1 lg:row-span-2">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-bold leading-snug ${TEAM_MEMBER_BADGE_COLORS[index % TEAM_MEMBER_BADGE_COLORS.length]}`}
                    >
                      {member.badge}
                    </span>
                    <h3 className="mt-2 text-base font-bold leading-snug tracking-tight text-neutral-900">
                      {member.name}
                    </h3>
                    {member.bio && (
                      <div className="mt-2">
                        <p className="text-[11px] font-bold text-neutral-900">
                          {t("teamBioLabel")}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                          {member.bio}
                        </p>
                      </div>
                    )}
                  </div>
                  {(member.certifications.length > 0 || member.skills) && (
                    <div className="flex min-w-0 flex-col gap-2.5 lg:col-start-1 lg:row-start-2">
                      {member.certifications.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold text-neutral-900">
                            {t("teamCertLabel")}
                          </p>
                          <ul className="mt-1 flex flex-col gap-1">
                            {member.certifications.map((certification) => (
                              <li
                                key={certification}
                                className="w-fit max-w-full rounded-md bg-neutral-200 px-2 py-0.5 text-[10px] font-medium leading-snug text-neutral-800"
                              >
                                {certification}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {member.skills && (
                        <div>
                          <p className="text-[11px] font-bold text-neutral-900">
                            {t("teamSkillsLabel")}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-snug text-neutral-700">
                            {member.skills}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  </li>
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>

        <CtaClosing
          title={home("ctaTitle")}
          subtitle={home("ctaSubtitle")}
          ctaText={home("ctaButton")}
          ctaHref={`/${getSlug("contact", locale)}`}
          imageSrc="/images/elemen-callNow.png"
        />
      </div>
    );
  }

  if (key === "services-products") {
    const home = await getTranslations({ locale, namespace: "home" });
    const roles = t.raw("roles") as ServiceRole[];
    const steps = t.raw("steps") as WorkStep[];
    const projects = t.raw("projects") as Project[];
    const projectFilters = t.raw("projectFilters") as {
      all: string;
      ai: string;
      bigData: string;
      infrastructure: string;
      software: string;
    };

    return (
      <div className="flex flex-1 flex-col bg-neutral-50">
        {/* Hero Section */}
        <section className="pb-16 pt-12 md:pb-24 md:pt-20">
          <Container size="default">
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-neutral-900 md:text-5xl lg:text-[64px] lg:leading-[1.15]">
              {t("heading")}
            </h1>
            <p className="mt-6 max-w-4xl text-lg leading-relaxed text-neutral-900 md:text-xl lg:text-[20px] lg:leading-8">
              {t("description")}
            </p>

            {/* Peran Section */}
            <div className="mt-16 md:mt-24">
              <Reveal effect="naik">
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl lg:text-[40px] lg:leading-[48px]">
                  {t("roleHeading")}
                </h2>
              </Reveal>

              <div className="mt-8 flex flex-col gap-6 md:mt-12 md:gap-7">
                {roles.map((role, index) => {
                  const roleAnchorMap: Record<string, string> = {
                    ai: "ai",
                    bigData: "big-data",
                    cloud: locale === "en" ? "infrastructure-iot" : "infrastruktur-iot",
                    software: "software",
                  };
                  return (
                    <Reveal key={role.key} effect="naik" delay={index * 80}>
                      <div
                        id={roleAnchorMap[role.key] ?? role.key}
                        className="grid scroll-mt-28 grid-cols-1 gap-3 md:grid-cols-[180px_1fr_1fr] md:items-stretch md:gap-6 lg:grid-cols-[220px_1fr_1fr]"
                      >
                      <div className="flex min-w-0 items-center">
                        <h3 className="text-2xl font-bold leading-tight tracking-tight text-neutral-900 md:text-[26px] lg:text-[32px]">
                          {role.category}
                        </h3>
                      </div>
                      <div className="flex flex-col justify-start bg-red-100 p-6 lg:p-8">
                        <h4 className="text-base font-bold text-neutral-900 lg:text-[18px]">
                          {t("problemTitle")}
                        </h4>
                        <p className="mt-3 text-sm leading-relaxed text-neutral-900 lg:text-[16px]">
                          {role.problem}
                        </p>
                      </div>
                      <div className="flex flex-col justify-between bg-mint-100 p-6 lg:p-8">
                        <div>
                          <h4 className="text-base font-bold text-neutral-900 lg:text-[18px]">
                            {t("solutionTitle")}
                          </h4>
                          <p className="mt-3 text-sm leading-relaxed text-neutral-900 lg:text-[16px]">
                            {role.solution}
                          </p>
                        </div>
                        {role.partnerNote && (
                          <p className="mt-4 text-xs font-normal text-neutral-900 lg:text-[15px]">
                            {role.partnerNote}
                          </p>
                        )}
                      </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </Container>
        </section>

        {/* Data Divider */}
        <SectionDivider
          variant="data"
          topColor="#fbfbfa"
          bottomColor="#ededed"
        />

        {/* Cara Kerja Section */}
        <section className="overflow-x-clip bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-background)_0%,var(--color-neutral-100)_100%)] py-16 md:py-[120px]">
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl">
                {t("howWeWorkHeading")}
              </h2>
            </Reveal>

            <div className="mt-10 flex flex-col items-start gap-6 md:mt-12">
              {steps.map((step, index) => {
                const stepClass =
                  index === 0
                    ? "w-full md:max-w-2xl lg:max-w-3xl md:ml-0"
                    : index === 1
                      ? "w-full md:max-w-2xl lg:max-w-3xl md:ml-16 lg:ml-28"
                      : "w-full md:max-w-2xl lg:max-w-3xl md:ml-32 lg:ml-56";

                return (
                  <Reveal
                    key={step.key}
                    effect="kiri"
                    delay={index * 110}
                    className="w-full"
                  >
                    <div className={`${stepClass} ${step.bg} p-6 md:p-8`}>
                      <h3 className="text-2xl font-bold tracking-tight text-neutral-900 md:text-[28px]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-900 md:text-base">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </Container>
        </section>

        {/* Data Divider */}
        <SectionDivider
          variant="data"
          topColor="#ededed"
          bottomColor="#fbfbfa"
        />

        {/* Daftar Proyek Section */}
        <section
          id={locale === "id" ? "proyek" : "projects"}
          className="scroll-mt-20 bg-neutral-50 py-16 md:py-20"
        >
          <span id={locale === "id" ? "projects" : "proyek"} className="sr-only" />
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl lg:text-[48px]">
                {t("projectsHeading")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 md:text-base">
                {t("projectsSubtitle")}
              </p>
            </Reveal>

            <ProjectShowcase
              projects={projects}
              filterLabels={projectFilters}
              showMoreLabel={t("showMore")}
              showLessLabel={t("showLess")}
            />
          </Container>
        </section>

        {/* Klien dan Mitra Kami Section */}
        <section className="bg-neutral-50 py-16 md:py-20">
          <Container size="default">
            <Reveal effect="naik">
              <h2 className="text-center text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl">
                {home("partnersTitle")}
              </h2>
            </Reveal>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
              {PARTNER_LOGOS.map((logo) => (
                <Image
                  key={logo.src}
                  src={logo.src}
                  alt={logo.alt}
                  width={160}
                  height={64}
                  className="h-16 w-auto object-contain md:h-24"
                />
              ))}
            </div>
          </Container>
        </section>

        <CtaClosing
          title={home("ctaTitle")}
          subtitle={home("ctaSubtitle")}
          ctaText={home("ctaButton")}
          ctaHref={`/${getSlug("contact", locale)}`}
          imageSrc="/images/elemen-callNow.png"
        />
      </div>
    );
  }

  if (key === "contact") {
    const steps = t.raw("steps") as string[];
    const faqTitle = t("faqTitle");
    const faqItems = t.raw("faq") as FaqItem[];
    const errorMessages = t.raw("errors") as Record<
      string,
      Record<string, string>
    >;
    const invalidMessage = t("api.invalid");
    const formLabels = t.raw("form") as {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      organizationLabel: string;
      organizationPlaceholder: string;
      messageLabel: string;
      privacyConsentPrefix: string;
      privacyConsentLink: string;
      privacyConsentSuffix: string;
      privacyNote?: string;
      submitButton: string;
      submitting: string;
      successTitle: string;
      successSubtitle?: string;
      backHome?: string;
      sendAnother?: string;
      errorTitle: string;
    };
    const infoItems = [
      { label: t("infoEmailLabel"), value: t("infoEmailValue") },
      { label: t("infoWhatsappLabel"), value: t("infoWhatsappValue") },
      { label: t("infoAddressLabel"), value: t("infoAddressValue") },
    ].filter(
      (item) =>
        Boolean(item.value?.trim()) &&
        item.value !== "[menyusul]" &&
        item.value !== "[to follow]"
    );

    return (
      <div className="flex flex-1 flex-col">
        {/* Bagian Formulir & Hero dengan gradasi berakhir tepat di mint-100 */}
        <div className="bg-linear-to-b from-white via-mint-100/30 to-mint-100">
          {/* Hero Section */}
          <section className="pt-12 pb-8 md:pt-16 md:pb-10">
            <Container size="default">
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-neutral-900 md:text-5xl lg:text-[64px] lg:leading-[1.15]">
                {t("heading")}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-neutral-900 md:text-xl lg:text-[20px] lg:leading-8">
                {t("subtitle")}{" "}
                <span className="font-semibold text-red-700">
                  {t("subtitleHighlight")}
                </span>
              </p>
            </Container>
          </section>

          {/* 3 Columns Section: Langkah Kerja Sama, Form, Informasi Kontak */}
          <section className="pb-20 md:pb-28">
            <Container
              size="default"
              className={`grid grid-cols-1 gap-10 lg:items-start lg:gap-8 ${infoItems.length > 0
                ? "lg:grid-cols-[280px_1fr_220px]"
                : "lg:grid-cols-[280px_1fr]"
                }`}
            >
              {/* Kolom 1: Langkah Kerja Sama */}
              <div>
                <Reveal effect="naik">
                  <h2 className="text-xl font-bold tracking-tight text-neutral-900">
                    {t("stepsTitle")}
                  </h2>
                </Reveal>
                <ul className="mt-6 flex flex-col gap-6">
                  {steps.map((step, index) => (
                    <Reveal key={index} effect="turun" delay={index * 90}>
                      <li className="flex items-start gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-800 text-base font-bold text-white">
                          {index + 1}
                        </span>
                        <p className="pt-2 text-sm font-medium leading-snug text-neutral-900">
                          {step}
                        </p>
                      </li>
                    </Reveal>
                  ))}
                </ul>
              </div>

              {/* Kolom 2: Form Kontak */}
              <Reveal effect="naik" delay={100}>
                <div>
                  <ContactForm
                    locale={locale}
                    labels={formLabels}
                    errorMessages={errorMessages}
                    invalidMessage={invalidMessage}
                  />
                </div>
              </Reveal>

              {/* Kolom 3: Informasi Kontak (hanya tampil jika ada data) */}
              {infoItems.length > 0 && (
                <Reveal effect="naik" delay={180}>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-neutral-900">
                      {t("infoTitle")}
                    </h2>
                    <div className="mt-6 flex flex-col gap-5 text-sm text-neutral-900">
                      {infoItems.map((item, index) => (
                        <div key={index}>
                          <h3 className="font-bold">{item.label}</h3>
                          <p className="mt-1 text-neutral-600">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}
            </Container>
          </section>
        </div>

        {/* Stairs Divider: mint-100 -> sun-100 */}
        <SectionDivider
          topColor="#d9eedf"
          bottomColor="#d9eedf"
          stairColors={["#fcefb8", "#fcefb8"]}
          flipX
          className="-mt-px -mb-px"
        />

        {/* FAQ Section */}
        <ContactFaq title={faqTitle} items={faqItems} />
      </div>
    );
  }

  if (key === "privacy") {
    const sections = t.raw("sections") as Array<{
      id: string;
      title: string;
      content: string;
    }>;

    return (
      <Container size="default" className="w-full flex-1 py-12 md:py-16">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-neutral-900 md:text-5xl lg:text-[64px] lg:leading-[1.15]">
          {t("heading")}
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
          {/* Sidebar Navigasi / Table of Contents */}
          <PrivacyToc heading={t("heading")} sections={sections} />

          {/* Konten Utama (6 Judul Bagian) */}
          <div className="space-y-20 pb-32 md:space-y-24">
            {sections.map((section) => {
              const hasContent =
                Boolean(section.content?.trim()) &&
                section.content !== "[menyusul]" &&
                section.content !== "[to follow]";

              return (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-900 md:text-[28px]">
                    {section.title}
                  </h2>
                  {hasContent && (
                    <div className="mt-3">
                      <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-600 md:text-base">
                        {section.content}
                      </p>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container size="narrow" className="w-full flex-1 py-16">
      <h1 className="text-3xl font-semibold leading-tight tracking-tight text-neutral-900">
        {t("heading")}
      </h1>
      <p className="mt-4 text-lg leading-8 text-neutral-600">
        {t("description")}
      </p>
    </Container>
  );
}
