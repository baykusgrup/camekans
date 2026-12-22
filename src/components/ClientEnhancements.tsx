'use client';

import { useEffect } from 'react';

/**
 * Statik HTML içinde üretilen [showhide] alanlarını açar/kapar.
 * Tüm sayfalarda tek bir document click dinleyicisi yeterlidir.
 */
export default function ClientEnhancements() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest('.showhide-btn') as HTMLButtonElement | null;
      if (!button) return;

      const wrapper = button.closest('.showhide');
      const content = wrapper?.querySelector('.showhide-content') as HTMLElement | null;
      if (!content) return;

      const expanded = button.getAttribute('aria-expanded') === 'true';
      content.hidden = expanded;
      button.setAttribute('aria-expanded', String(!expanded));
      button.textContent = expanded ? button.dataset.more || 'Göster' : button.dataset.less || 'Gizle';
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return null;
}
