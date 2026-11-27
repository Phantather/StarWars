import { useEffect } from 'react'

const SUFFIX = 'Star Wars Archive'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX
  }, [title])
}
