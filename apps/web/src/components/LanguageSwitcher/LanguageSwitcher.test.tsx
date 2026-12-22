/** @vitest-environment jsdom */
import { render, screen } from '@testing-library/react';

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pathFor } from 'i18n/config';

import userEvent from '@testing-library/user-event';

import { LanguageSwitcher } from './LanguageSwitcher';

import type { ReactNode } from 'react';

const navigation = vi.hoisted(() => ({ pathname: '/es/sobre-nosotros' }));

vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));

// next/link navigates in script; jsdom cannot, and these specs are about where the links
// point and what a click remembers, not about the router.
vi.mock('next/link', () => ({ default: ({ children, ...props }: { children: ReactNode; href: string }) => <a {...props}>{children}</a> }));

function renderSwitcher(locale: 'en' | 'es') {
  return render(<LanguageSwitcher languageNames={{ en: 'English', es: 'Español' }} legend="Idioma" locale={locale} />);
}

describe('LanguageSwitcher', () => {
  beforeEach(() => {
    document.cookie = 'NEXT_LOCALE=; max-age=0; path=/';
  });

  it('is a named navigation with one real link per language, so a crawler can follow it', () => {
    renderSwitcher('es');

    expect(screen.getByRole('navigation', { name: 'Idioma' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ES, Español' })).toHaveAttribute('hreflang', 'es');
    expect(screen.getByRole('link', { name: 'EN, English' })).toHaveAttribute('hreflang', 'en');
  });

  // Audit 0001, F-12 (WCAG 2.5.3): the links show ES / EN, so their names must start with it —
  // a voice-control user says what is on screen.
  it('names each link by the code it shows first, then the full language name', () => {
    renderSwitcher('es');

    for (const link of screen.getAllByRole('link')) {
      const visible = (link.textContent ?? '').toUpperCase();

      expect(visible).toMatch(/^(ES|EN)$/);
      expect(link.getAttribute('aria-label')?.startsWith(visible)).toBe(true);
    }

    expect(screen.getByRole('link', { name: 'ES, Español' })).toHaveAttribute('lang', 'es');
    expect(screen.getByRole('link', { name: 'EN, English' })).toHaveAttribute('lang', 'en');
  });

  it('keeps the visitor on the same page in the other language', () => {
    navigation.pathname = '/es/sobre-nosotros';
    renderSwitcher('es');

    expect(screen.getByRole('link', { name: 'EN, English' })).toHaveAttribute('href', pathFor('about', 'en'));
    expect(screen.getByRole('link', { name: 'ES, Español' })).toHaveAttribute('href', pathFor('about', 'es'));
  });

  it('marks the current language for assistive technology, not by colour alone', () => {
    renderSwitcher('en');

    expect(screen.getByRole('link', { name: 'EN, English' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'ES, Español' })).not.toHaveAttribute('aria-current');
  });

  it('remembers the choice for a year, so it outranks the browser on the next visit', async () => {
    const user = userEvent.setup();
    const writes: string[] = [];
    const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    vi.spyOn(document, 'cookie', 'set').mockImplementation(value => {
      writes.push(value);
      descriptor?.set?.call(document, value);
    });
    renderSwitcher('es');

    await user.click(screen.getByRole('link', { name: 'EN, English' }));

    expect(writes).toEqual(['NEXT_LOCALE=en; path=/; max-age=31536000; samesite=lax']);
    expect(document.cookie).toContain('NEXT_LOCALE=en');
  });
});
