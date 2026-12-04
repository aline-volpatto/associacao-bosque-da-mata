import { useEffect } from 'react';

export default function usePageTitle(documentTitle) {
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);
}
