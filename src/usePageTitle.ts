import { useEffect } from 'react';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title === 'East Leake FC' ? title : `${title} — East Leake FC`;
  }, [title]);
}
