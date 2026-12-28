import React from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon, ArrowDownIcon } from "@/components/icons";

export interface HeroProps {
  title: React.ReactNode;
  description: React.ReactNode;
  ctaText?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  visual?: React.ReactNode;
  scrollHintText?: string;
  scrollHintHref?: string;
  children?: React.ReactNode;
}

export function Hero({
  title,
  description,
  ctaText,
  ctaHref,
  imageSrc = "/images/hero.png",
  imageAlt = "Hero Illustration",
  visual,
  scrollHintText,
  scrollHintHref,
  children,
}: HeroProps) {
  return (
    <section className="bg-linear-to-b from-blush via-blush to-blush-deep/80 pb-6 pt-8 md:pb-8 md:pt-10">
      <Container size="default" className="grid items-center gap-8 lg:grid-cols-2">
        <div className="animate-fade-up max-w-xl">
          <h1 className="text-4xl font-normal leading-tight tracking-tight text-neutral-900 md:text-5xl">
            {title}
          </h1>
          <div className="mt-5 text-lg leading-8 text-neutral-700">
            {description}
          </div>
          {ctaText && ctaHref && (
            <Link
              href={ctaHref}
              className="btn-flame mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-lg px-5 text-base font-semibold text-white shadow-sm transition hover:brightness-110 sm:inline-flex sm:w-auto"
            >
              {ctaText}
              <ArrowRightIcon size={18} />
            </Link>
          )}
          {children}
        </div>

        {visual ? (
          <div className="animate-fade-up [animation-delay:120ms]">
            {visual}
          </div>
        ) : (
          <div className="animate-float mx-auto w-full max-w-sm overflow-hidden rounded-xl shadow-[0px_8px_24px_0px_rgba(0,0,0,0.08)] md:max-w-lg lg:ml-auto lg:mr-0">
            <Image
              src={imageSrc}
              alt={imageAlt}
              priority
              fetchPriority="high"
              width={1536}
              height={1149}
              sizes="(min-width: 768px) 512px, 384px"
              className="block h-auto w-full object-cover"
            />
          </div>
        )}
      </Container>

      {scrollHintText && scrollHintHref && (
        <div className="mt-4 flex justify-center md:mt-5">
          <a
            href={scrollHintHref}
            className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-black"
          >
            {scrollHintText}
            <ArrowDownIcon size={18} />
          </a>
        </div>
      )}
    </section>
  );
}
