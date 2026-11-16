import { useCallback, useEffect, useRef, useState } from 'react'
import { showRewardAd, type AdResult } from './iqiyiAd'

export function adErrorMessage(result: AdResult): string {
  switch (result.code) {
    case 1002:
      return '广告已播放，但未获得奖励，请重新观看。'
    case 1003:
      return '广告加载失败，请稍后重试。'
    case 'exception':
      return result.message || '广告出现异常，请稍后重试。'
    default:
      return '广告尚未完成，请稍后重试。'
  }
}

export function useRewardedAd(onError?: (message: string) => void) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const busyRef = useRef(false)
  const aliveRef = useRef(true)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onErrorRef.current = onError
    return () => {
      aliveRef.current = false
    }
  }, [onError])

  const request = useCallback(async (onRewarded: () => void | Promise<void>) => {
    if (busyRef.current) return
    busyRef.current = true
    setPending(true)
    setMessage('')

    try {
      const result = await showRewardAd()
      if (!aliveRef.current) return
      if (result.code === 1001) {
        await onRewarded()
      } else {
        const text = adErrorMessage(result)
        setMessage(text)
        onErrorRef.current?.(text)
      }
    } catch {
      const text = '广告调用异常，请稍后重试。'
      if (aliveRef.current) {
        setMessage(text)
        onErrorRef.current?.(text)
      }
    } finally {
      busyRef.current = false
      if (aliveRef.current) setPending(false)
    }
  }, [])

  const clearMessage = useCallback(() => setMessage(''), [])

  return { pending, message, request, clearMessage }
}
