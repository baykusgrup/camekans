import Link from 'next/link';
import { SITE } from '@/lib/site';

export default function NotFound() {
  return (
    <div className="container not-found">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1 className="not-found-title">Sayfa bulunamadı</h1>
      <p className="not-found-text">
        Aradığınız sayfa kaldırılmış veya adresi değişmiş olabilir. {SITE.name} ana sayfasından ya da arama
        ile aradığınız içeriğe ulaşabilirsiniz.
      </p>
      <div className="not-found-actions">
        <Link href="/" className="btn">
          Ana Sayfaya Dön
        </Link>
        <Link href="/arama/" className="btn btn-secondary">
          Arama Yap
        </Link>
      </div>
    </div>
  );
}
