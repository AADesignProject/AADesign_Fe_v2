import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import HomeFeatured from '@/features/home/HomeFeatured';
import HomeHero from '@/features/home/HomeHero';
import {
  HomeFounder,
  HomeIntro,
  HomeServices,
  HomeTestimonials,
} from '@/features/home/HomeSections';
import ContactCta from '@/features/shared/ContactCta';
import Faq from '@/features/shared/Faq';
import ProcessDrawing from '@/features/services/ProcessDrawing';
import { getDictionary } from '@/lib/dictionary';
import type { Locale } from '@/lib/i18n';
import { getProjects } from '@/lib/projects';
import { getBusinessSchema, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

const heroProjectId = '67f90c4ff603a839446d4911'; // Amour Resort Ba Vi

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: '/',
    title: dict.seo.title_homepage,
    description: dict.seo.description_homepage,
  });
}

export default async function HomePage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const projects = getProjects(locale);
  const hero = projects.find((p) => p.id === heroProjectId) ?? projects[0];

  return (
    <>
      <JsonLd data={getBusinessSchema(locale)} />
      <HomeHero
        project={hero}
        text={dict.home.hero}
        seasons={dict.seasons}
        locale={locale}
      />
      <HomeIntro dict={dict} locale={locale} />
      <HomeFeatured
        projects={projects}
        text={dict.home.featured}
        types={dict.project.types}
        locale={locale}
      />
      <HomeServices dict={dict} locale={locale} />
      <ProcessDrawing text={dict.process} />
      <HomeFounder dict={dict} locale={locale} />
      <HomeTestimonials dict={dict} locale={locale} />
      <Faq text={dict.faq} />
      <ContactCta dict={dict} locale={locale} />
    </>
  );
}
