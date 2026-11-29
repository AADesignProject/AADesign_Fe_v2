import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import SectionHead from '@/components/ui/SectionHead';
import ProjectList from '@/features/projects/ProjectList';
import ContactCta from '@/features/shared/ContactCta';
import { getDictionary } from '@/lib/dictionary';
import type { Locale } from '@/lib/i18n';
import { getProjectPhrase } from '@/lib/project-seo';
import { getProjects } from '@/lib/projects';
import { breadcrumbList, pageMetadata } from '@/lib/seo';

import styles from './construction.module.scss';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: '/construction',
    title: dict.seo.title_construction,
    description: dict.seo.description_construction,
  });
}

export default async function ConstructionPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const items = getProjects(locale).map((project) => ({
    project,
    alt: `${project.name} – ${getProjectPhrase(dict, project.type)}, ${project.address}`,
  }));

  return (
    <>
      <JsonLd
        data={breadcrumbList(locale, [
          { name: dict.nav.home, path: '/' },
          { name: dict.nav.construction, path: '/construction' },
        ])}
      />
      <section className={styles.page}>
        <div className={styles.inner}>
          <SectionHead
            as="h1"
            eyebrow={dict.construction.eyebrow}
            title={dict.construction.title}
            lead={dict.construction.description}
          />
          <ProjectList
            items={items}
            locale={locale}
            text={dict.construction}
            types={dict.project.types}
          />
        </div>
      </section>
      <ContactCta dict={dict} locale={locale} />
    </>
  );
}
