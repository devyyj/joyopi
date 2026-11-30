import type { MetadataRoute } from 'next';

// /robots.txt. 모두 허용하고 사이트맵 주소를 알린다(API는 검색할 내용이 없어 뺀다).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: 'https://joyopi.com/sitemap.xml',
  };
}
