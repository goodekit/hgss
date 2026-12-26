import { useEffect } from 'react'
import { FieldValues, Path, UseFormSetValue, UseFormWatch } from 'react-hook-form'
import { LOCAL_STORAGE_KEY } from 'config/cache.config'
import { useDebounce } from 'use-debounce'

type LocaleStorageKey = (typeof LOCAL_STORAGE_KEY)[keyof typeof LOCAL_STORAGE_KEY]

export function useFormDraft<T extends FieldValues>(watch: UseFormWatch<T>, setValue: UseFormSetValue<T>, key: LocaleStorageKey, options?: { shouldRestore?: boolean, excludeKeys: (keyof T)[]}) {
  useEffect(() => {
    if (options?.shouldRestore === false) return
    const cached = localStorage.getItem(key as string)
    if (!cached) return

    try {
      const values = JSON.parse(cached)
      Object.keys(values).forEach(k => {
        if (k !== "__submitted" && !options?.excludeKeys?.includes(k as keyof T)) {
          setValue(k as Path<T>, values[k])
        }})
    } catch (error) {
      console.warn('invalid cache draft', error)
      localStorage.removeItem(key as string)
    }
  }, [key, setValue, options?.shouldRestore, options?.excludeKeys])

  const values = watch()
  const [debouncedValues] = useDebounce(values, 300)

  useEffect(() => {
    if (values.__submitted) {
      localStorage.removeItem(key as string)
      return
    }
    const valuesToSave = { ...debouncedValues }
    options?.excludeKeys?.forEach((k) => delete valuesToSave[k as string])
    localStorage.setItem(key as string, JSON.stringify(valuesToSave))
  }, [values.__submitted, debouncedValues, key, options?.excludeKeys])
}