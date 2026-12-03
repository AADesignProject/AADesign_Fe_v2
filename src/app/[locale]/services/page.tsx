import type { Metadata } from 'next';

import JsonLd from '@/components/JsonLd';
import SectionHead from '@/components/ui/SectionHead';
import ProjectCard from '@/features/projects/ProjectCard';
import ContactCta from '@/features/shared/ContactCta';
import Faq from '@/features/shared/Faq';
import ProcessDrawing from '@/features/services/ProcessDrawing';
import { getDictionary } from '@/lib/dictionary';
import { localePath, type Locale } from '@/lib/i18n';
import { getProjectPhrase } from '@/lib/project-seo';
import { getProjects } from '@/lib/projects';
import {
  absoluteUrl,
  breadcrumbList,
  businessId,
  pageMetadata,
} from '@/lib/seo';

import styles from './services.module.scss';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: '/services',
    title: dict.seo.title_services,
    description: dict.seo.description_services,
  });
}

export default async function ServicesPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const s = dict.services;
  const projects = getProjects(locale);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbList(locale, [
            { name: dict.nav.home, path: '/' },
            { name: dict.nav.services, path: '/services' },
          ]),
          ...s.items.map((service) => ({
            '@context': 'https://schema.org',
            '@type': 'Service',
            '@id': `${absoluteUrl(locale, '/services')}#${service.id}`,
            name: service.title,
            description: service.summary,
            serviceType: service.title,
            areaServed: { '@type': 'Country', name: 'Vietnam' },
            provider: {
              '@type': 'HomeAndConstructionBusiness',
              '@id': businessId,
              name: 'AA Design',
            },
          })),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.inner}>
          <SectionHead
            as="h1"
            eyebrow={s.hero.eyebrow}
            title={s.hero.title}
            lead={s.hero.lead}
          />
          <nav className={styles.jump} aria-label={dict.nav.services}>
            {s.items.map((service, index) => (
              <a key={service.id} href={`#${service.id}`}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {service.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {s.items.map((service, index) => {
        const examples = projects
          .filter((p) => p.type === service.id)
          .slice(0, 3);

        return (
          <section
            key={service.id}
            id={service.id}
            className={`${styles.service} ${index % 2 ? styles.alt : ''}`}
            aria-labelledby={`${service.id}-title`}
          >
            <div className={styles.inner}>
              <div className={styles.serviceGrid}>
                <div className={styles.serviceIntro}>
                  <span className={styles.number}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 id={`${service.id}-title`}>{service.title}</h2>
                  <p>{service.summary}</p>
                </div>
                <div className={styles.lists}>
                  <div data-reveal>
                    <h3>{s.scopeTitle}</h3>
                    <ul>
                      {service.scope.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div data-reveal>
                    <h3>{s.deliverablesTitle}</h3>
                    <ul>
                      {service.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {examples.length > 0 && (
                <>
                  <h3 className={styles.examplesTitle}>{s.examplesTitle}</h3>
                  <ul className={styles.examples}>
                    {examples.map((project) => (
                      <li key={project.id}>
                        <ProjectCard
                          project={project}
                          href={localePath(
                            locale,
                            `/construction/${project.slug}`
                          )}
                          typeLabel={dict.project.types[project.type]}
                          alt={`${project.name} – ${getProjectPhrase(dict, project.type)}, ${project.address}`}
                        />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        );
      })}

      <section className={styles.types}>
        <div className={styles.inner}>
          <h2 data-reveal>{s.typesTitle}</h2>
          <ul>
            {s.types.map((type) => (
              <li key={type} data-reveal>
                {type}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProcessDrawing text={dict.process} />
      <Faq text={dict.faq} />
      <ContactCta dict={dict} locale={locale} />
    </>
  );
}
