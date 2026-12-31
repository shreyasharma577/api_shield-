import { useEffect, useState } from 'react'

type State<T> = { key: string; data: T | null; error: string }

// Loads data for a page. `key` names what is being loaded: when it changes
// (another workspace or endpoint), old data is dropped and late replies ignored.
export function useApi<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ key, data: null, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true

    load().then(
      (data) => {
        if (active) setState({ key, data, error: '' })
      },
      (err) => {
        const error = err instanceof Error ? err.message : 'Unable to load data'
        if (active) setState({ key, data: null, error })
      }
    )

    return () => {
      active = false
    }
    // `load` is a new function on every render, so `key` stands in for it
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version])

  const isCurrent = state.key === key

  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : '',
    reload: () => setVersion((current) => current + 1)
  }
}
