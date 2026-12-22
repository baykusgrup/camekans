export const SITE = {
  name: 'CAMEKANS',
  title: 'CAMEKANS - Bu Medya Vitrininde Çok Şey Var',
  tagline: 'Bu Medya Vitrininde Çok Şey Var',
  description:
    'CAMEKANS; sağlık, yaşam, kadın, çocuk, nasıl yapılır ve özel içeriklerden oluşan Türkçe yaşam ve bilgi blogu.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://camekans.vercel.app').replace(/\/+$/, ''),
  adsenseClient: 'ca-pub-4745552056973920',
  logo: '/logo.png',
  author: 'SelmaK',
  footerText:
    'Öncelikle burada olduğunuz için teşekkür ederim. Blogumda sizlerle birlikte ben de çok eğleniyorum. Umarım siz de paylaştıklarımla, camekanS Medya Vitrininde aradığınızı bulursunuz. Herkese iyi vakitler diliyorum.',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Ana Sayfa' },
  { href: '/tum-yazilar/', label: 'Tüm Yazılar' },
  { href: '/arama/', label: 'Arama' },
] as const;
