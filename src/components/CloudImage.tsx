import { useState, useEffect, type ImgHTMLAttributes } from 'react';
import {
  LOCAL_OPTIMIZED_IMAGE_MAP,
  buildCloudinaryResponsiveSrcSet,
} from '../lib/cloudinary';

interface CloudImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  fallbackSrc?: string;
  sizes?: string;
  onFinalError?: () => void;
}

export function CloudImage({
  src,
  fallbackSrc,
  sizes,
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  onFinalError,
  onError,
  className,
  ...rest
}: CloudImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc || '');
  const [webpDisabled, setWebpDisabled] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc || '');
    setWebpDisabled(false);
  }, [src, fallbackSrc]);

  const localMeta = LOCAL_OPTIMIZED_IMAGE_MAP[currentSrc];
  const cloudinarySrcSet = buildCloudinaryResponsiveSrcSet(currentSrc);
  const resolvedWidth = width ?? localMeta?.width;
  const resolvedHeight = height ?? localMeta?.height;
  const sourceSrcSet = !webpDisabled
    ? localMeta?.webpSrcSet ?? cloudinarySrcSet
    : undefined;

  const imgElement = (
    <img
      {...rest}
      src={currentSrc}
      width={resolvedWidth}
      height={resolvedHeight}
      loading={loading}
      decoding={decoding}
      sizes={sizes}
      className={className}
      onError={(event) => {
        if (!webpDisabled && sourceSrcSet) {
          setWebpDisabled(true);
          return;
        }
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
          return;
        }
        onError?.(event);
        onFinalError?.();
      }}
    />
  );

  if (!sourceSrcSet) {
    return imgElement;
  }

  return (
    <picture className="contents">
      <source
        type={localMeta ? 'image/webp' : undefined}
        srcSet={sourceSrcSet}
        sizes={sizes}
      />
      {imgElement}
    </picture>
  );
}
