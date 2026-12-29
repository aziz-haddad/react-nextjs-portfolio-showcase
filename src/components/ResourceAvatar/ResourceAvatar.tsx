'use client';

import { Avatar } from 'antd';
import Image from 'next/image';
import { useState } from 'react';

import { getNavigationIcon } from '@/components/NavigationBar/navigation-items';
import type { ResourceType } from '@/types/resource-type';
import { getResourceImageUrl } from '@/utilities/string-utilities';

import styles from './ResourceAvatar.module.css';

const SIZE = 40;

/** Small decorative thumbnail (the row's name sits next to it); falls back to the section icon. */
const ResourceAvatar = ({ resource, id }: { resource: ResourceType; id: string }) => {
  const src = getResourceImageUrl(resource, id);
  const [failedSrc, setFailedSrc] = useState<string>();
  const Icon = getNavigationIcon(resource);

  return (
    <Avatar
      shape="square"
      size={SIZE}
      className={styles.avatar}
      icon={Icon && <Icon aria-hidden />}
      src={
        failedSrc === src ? undefined : (
          <Image
            src={src}
            alt=""
            width={SIZE}
            height={SIZE}
            className={styles.image}
            onError={() => setFailedSrc(src)}
          />
        )
      }
    />
  );
};

export default ResourceAvatar;
