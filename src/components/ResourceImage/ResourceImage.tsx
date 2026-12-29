'use client';

import Image from 'next/image';
import { useState } from 'react';

import { navigationItems } from '@/components/NavigationBar/navigation-items';
import type { ResourceType } from '@/types/resource-type';
import { getResourceImageUrl } from '@/utilities/string-utilities';

import styles from './ResourceImage.module.css';

/** Source images share an aspect ratio per resource type; the frame matches it to avoid layout shift. */
const SHAPE: Record<ResourceType, 'portrait' | 'square' | 'landscape'> = {
  films: 'portrait',
  people: 'portrait',
  species: 'portrait',
  planets: 'square',
  starships: 'landscape',
  vehicles: 'landscape',
};

interface ResourceImageProps {
  resource: ResourceType;
  id: string;
  alt: string;
}

const ResourceImage = ({ resource, id, alt }: ResourceImageProps) => {
  const src = getResourceImageUrl(resource, id);
  // Keyed by src so navigating to another resource retries instead of keeping the old error.
  const [failedSrc, setFailedSrc] = useState<string>();
  const Icon = navigationItems.find((item) => item.key === resource)?.icon;

  return (
    <div className={`${styles.frame} ${styles[SHAPE[resource]]}`}>
      {failedSrc === src ? (
        // Decorative: the page heading already names the resource.
        <div className={styles.placeholder} aria-hidden="true">
          {Icon && <Icon />}
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 575px) 100vw, 320px"
          className={styles.image}
          onError={() => setFailedSrc(src)}
          preload
        />
      )}
    </div>
  );
};

export default ResourceImage;
