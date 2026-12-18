import { useCallback, useState } from 'react'

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((previous: T) => T)) => void] {
  const [stored, setStored] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback(
    (value: T | ((previous: T) => T)) => {
      setStored((previous) => {
        const next = typeof value === 'function' ? (value as (previous: T) => T)(previous) : value
        try {
          window.localStorage.setItem(key, JSON.stringify(next))
        } catch {
          // Storage can be unavailable in private mode. State still works.
        }
        return next
      })
    },
    [key],
  )

  return [stored, setValue]
}
