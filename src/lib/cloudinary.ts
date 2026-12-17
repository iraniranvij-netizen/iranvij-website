const envVars =
  (import.meta as { env?: Record<string, string | undefined> }).env ?? {};

export const CLOUDINARY_CLOUD_NAME =
  envVars.VITE_CLOUDINARY_CLOUD_NAME?.trim() || 'jhzbkl7y';

export const CLOUDINARY_DEFAULT_TRANSFORMS = ['f_auto', 'q_auto'] as const;

export const CLOUDINARY_PUBLIC_IDS = {
  logo: 'iranvij/logo',
  backgroundLeather: 'iranvij/background-leather',
  heroLaptop: 'iranvij/hero-laptop',
  portfolioSofto: 'iranvij/portfolio-softo',
  portfolioStanlee: 'iranvij/portfolio-stanlee',
  portfolioCafe: 'iranvij/portfolio-cafe',
  portfolioFineDining: 'iranvij/portfolio-fine-dining',
} as const;

export interface CloudinaryUrlOptions {
  cloudName?: string;
  transforms?: string[];
}

export function buildCloudinaryImageUrl(
  publicId: string,
  options: CloudinaryUrlOptions = {},
): string {
  const cloudName = (options.cloudName ?? CLOUDINARY_CLOUD_NAME).trim();
  const cleanPublicId = publicId
    .trim()
    .replace(/^cloudinary:/i, '')
    .replace(/^\/+/, '');

  if (!cloudName || !cleanPublicId) {
    return '';
  }

  const transforms =
    options.transforms && options.transforms.length > 0
      ? options.transforms
      : [...CLOUDINARY_DEFAULT_TRANSFORMS];

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(',')}/${cleanPublicId}`;
}

export interface CloudinaryManagedAsset {
  publicId: string;
  url: string;
  fallbackUrl: string;
}

export const CLOUDINARY_ASSETS = {
  logo: {
    publicId: CLOUDINARY_PUBLIC_IDS.logo,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.logo),
    fallbackUrl:
      '/assets/aistudio/file_00000000ddec8210aaaea8e19dd545a4_064bdac6.png',
  },
  backgroundLeather: {
    publicId: CLOUDINARY_PUBLIC_IDS.backgroundLeather,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.backgroundLeather),
    fallbackUrl:
      '/assets/aistudio/96291e14-049d-48d7-aa70-a196524a8514_c153e23c.jpg',
  },
  heroLaptop: {
    publicId: CLOUDINARY_PUBLIC_IDS.heroLaptop,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.heroLaptop),
    fallbackUrl:
      '/assets/aistudio/49bebddf-e9e0-4eea-ae6e-99e951a43d3a_7d331cc6.jpg',
  },
  portfolioSofto: {
    publicId: CLOUDINARY_PUBLIC_IDS.portfolioSofto,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.portfolioSofto),
    fallbackUrl:
      '/assets/aistudio/file_00000000ffe08210aeb9e45240446ab2_ab7cca96.png',
  },
  portfolioStanlee: {
    publicId: CLOUDINARY_PUBLIC_IDS.portfolioStanlee,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.portfolioStanlee),
    fallbackUrl:
      '/assets/aistudio/file_00000000586881f4b3fc91ded2165606_21ae099a.png',
  },
  portfolioCafe: {
    publicId: CLOUDINARY_PUBLIC_IDS.portfolioCafe,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.portfolioCafe),
    fallbackUrl:
      '/assets/aistudio/file_00000000a46481f4bbd6de30a99634e2_2c5b543c.png',
  },
  portfolioFineDining: {
    publicId: CLOUDINARY_PUBLIC_IDS.portfolioFineDining,
    url: buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.portfolioFineDining),
    fallbackUrl:
      '/assets/aistudio/file_0000000081ec81f490addaf7bc492ce2_3293d722.png',
  },
} satisfies Record<string, CloudinaryManagedAsset>;

export function buildCloudinaryResponsiveSrcSet(
  url: string,
  widths: number[] = [400, 800, 1200],
): string | undefined {
  const marker = '/image/upload/';
  if (!url.includes('res.cloudinary.com') || !url.includes(marker)) {
    return undefined;
  }

  const [prefix, rest] = url.split(marker);
  if (!prefix || !rest) return undefined;

  // Strip existing transform segment if present so width + f_auto,q_auto stay clean
  const parts = rest.split('/');
  const hasTransforms =
    parts.length > 1 &&
    (parts[0].includes('f_') || parts[0].includes('q_') || parts[0].includes('w_'));
  const publicPath = hasTransforms ? parts.slice(1).join('/') : rest;

  return widths
    .map(
      (w) =>
        `${prefix}${marker}f_auto,q_auto,w_${w},c_limit/${publicPath} ${w}w`,
    )
    .join(', ');
}

export interface OptimizedLocalImageMeta {
  webpSrcSet: string;
  width: number;
  height: number;
}

export const LOCAL_OPTIMIZED_IMAGE_MAP: Record<string, OptimizedLocalImageMeta> = {
  '/assets/aistudio/file_00000000ddec8210aaaea8e19dd545a4_064bdac6.png': {
    webpSrcSet: '/assets/optimized/logo.webp 320w',
    width: 1774,
    height: 887,
  },
  '/assets/aistudio/96291e14-049d-48d7-aa70-a196524a8514_c153e23c.jpg': {
    webpSrcSet: '/assets/optimized/background-leather.webp 1080w',
    width: 1080,
    height: 720,
  },
  '/assets/aistudio/49bebddf-e9e0-4eea-ae6e-99e951a43d3a_7d331cc6.jpg': {
    webpSrcSet:
      '/assets/optimized/hero-laptop-640w.webp 640w, /assets/optimized/hero-laptop-1080w.webp 1080w',
    width: 1080,
    height: 720,
  },
  '/assets/aistudio/file_00000000586881f4b3fc91ded2165606_21ae099a.png': {
    webpSrcSet:
      '/assets/optimized/portfolio-fashion-480w.webp 480w, /assets/optimized/portfolio-fashion-960w.webp 941w',
    width: 941,
    height: 1671,
  },
  '/assets/aistudio/file_00000000ffe08210aeb9e45240446ab2_ab7cca96.png': {
    webpSrcSet:
      '/assets/optimized/portfolio-furniture-480w.webp 480w, /assets/optimized/portfolio-furniture-960w.webp 960w',
    width: 1122,
    height: 1402,
  },
  '/assets/aistudio/file_00000000a46481f4bbd6de30a99634e2_2c5b543c.png': {
    webpSrcSet:
      '/assets/optimized/portfolio-cafe-480w.webp 480w, /assets/optimized/portfolio-cafe-960w.webp 960w',
    width: 1010,
    height: 1557,
  },
  '/assets/aistudio/file_0000000081ec81f490addaf7bc492ce2_3293d722.png': {
    webpSrcSet:
      '/assets/optimized/portfolio-autofix-480w.webp 480w, /assets/optimized/portfolio-autofix-960w.webp 941w',
    width: 941,
    height: 1671,
  },
  '/assets/aistudio/file_0000000086ac821087e835968d3ed073_d9411e97.png': {
    webpSrcSet:
      '/assets/optimized/showcase-fashion-640w.webp 640w, /assets/optimized/showcase-fashion-1200w.webp 1200w',
    width: 1536,
    height: 1024,
  },
  '/assets/aistudio/file_00000000e2808243808b8ec780bbd00a_6efd08e1.png': {
    webpSrcSet:
      '/assets/optimized/showcase-cafe-640w.webp 640w, /assets/optimized/showcase-cafe-1200w.webp 1200w',
    width: 1536,
    height: 1024,
  },
  '/assets/aistudio/file_00000000883481f4a348636b3164567e_1a6b8b47.png': {
    webpSrcSet:
      '/assets/optimized/showcase-cosmetics-640w.webp 640w, /assets/optimized/showcase-cosmetics-1200w.webp 1200w',
    width: 1536,
    height: 1024,
  },
  '/assets/aistudio/file_00000000f21881f482b7d305d72cba2e_b3f873d7.png': {
    webpSrcSet:
      '/assets/optimized/showcase-corporate-640w.webp 640w, /assets/optimized/showcase-corporate-1200w.webp 1200w',
    width: 1672,
    height: 941,
  },
  '/assets/aistudio/file_00000000c49c8210886fedbdc3d129ac_e5e9831c.png': {
    webpSrcSet:
      '/assets/optimized/showcase-education-640w.webp 640w, /assets/optimized/showcase-education-1200w.webp 1200w',
    width: 1672,
    height: 941,
  },
  '/assets/aistudio/file_00000000b3288210a6c42b7eb230d526_ecdcc77d.png': {
    webpSrcSet:
      '/assets/optimized/showcase-tourism-640w.webp 640w, /assets/optimized/showcase-tourism-1200w.webp 1200w',
    width: 1672,
    height: 941,
  },
  '/assets/aistudio/file_0000000032fc81f498600696bfc8f5f1_6df0efba.png': {
    webpSrcSet:
      '/assets/optimized/showcase-accessories-640w.webp 640w, /assets/optimized/showcase-accessories-1200w.webp 1200w',
    width: 1672,
    height: 941,
  },
};



