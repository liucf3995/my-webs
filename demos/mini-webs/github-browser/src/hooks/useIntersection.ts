import { useEffect, useRef } from "react"

export function useIntersection(
  onIntersect: () => void,
  enabled = true,
) {
  const ref = useRef<HTMLDivElement | null>(null)
  const callbackRef = useRef(onIntersect)
  callbackRef.current = onIntersect

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          callbackRef.current()
        }
      },
      { rootMargin: "200px" },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled])

  return ref
}
