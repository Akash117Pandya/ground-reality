import { useCallback, useEffect, useRef, useState } from 'react'
import type { AsyncState } from '@/types'

type Loader<T> = () => Promise<{ data: T }>

/**
 * Runs an async loader and tracks loading, error and data state.
 * Ignores results from stale runs so that filter changes cannot race.
 */
export function useAsyncData<T>(loader: Loader<T>, deps: unknown[] = []): AsyncState<T> & {
  reload: () => void
} {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  })
  const [reloadToken, setReloadToken] = useState(0)
  const requestId = useRef(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    const currentRequest = ++requestId.current
    setState((previous) => ({ ...previous, loading: true, error: null }))

    loaderRef
      .current()
      .then((response) => {
        if (currentRequest !== requestId.current) return
        setState({ data: response.data, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (currentRequest !== requestId.current) return
        setState({
          data: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Unable to load data',
        })
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  return { ...state, reload }
}
