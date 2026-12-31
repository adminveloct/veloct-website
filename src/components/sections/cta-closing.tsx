import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";
import SectionDivider from "@/components/section-divider";
import Reveal from "@/components/reveal";

export interface CtaClosingProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  ctaText: string;
  ctaHref: string;
  imageSrc?: string;
  imageAlt?: string;
}

export function CtaClosing({
  title,
  subtitle,
  ctaText,
  ctaHref,
  imageSrc = "/images/elemen-callNow.png",
  imageAlt = "Call Now Illustration",
}: CtaClosingProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="relative bg-linear-to-r from-neutral-50 to-neutral-400/25"
      >
        <SectionDivider
          variant="data"
          topColor="transparent"
          bottomColor="transparent"
        />
      </div>
      <section className="bg-linear-to-r from-neutral-50 to-neutral-400/25 pt-10 pb-30">
        <Container
          size="default"
          className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-center lg:gap-12"
        >
          <div className="flex shrink-0 justify-center">
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={644}
              height={470}
              sizes="(min-width: 768px) 384px, 90vw"
              className="h-auto w-full max-w-sm"
            />
          </div>
          <div>
            <Reveal effect="naik">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-4 text-base leading-7 text-neutral-700">
                  {subtitle}
                </p>
              )}
            </Reveal>
            <Reveal effect="pop" delay={140}>
              <Link
                href={ctaHref}
                className="btn-flame mt-6 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 sm:inline-flex sm:w-auto"
              >
                {ctaText}
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
