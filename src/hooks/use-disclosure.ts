import { useCallback, useEffect, useState } from 'react'

export interface DisclosureOptions {
  defaultOpen?: boolean
  onOpen?: () => void
  onClose?: () => void
}

/**
 * Хук для управления модальными состояниями (dialog/drawer/popover).
 * Приватный стейт + управление обратными вызовами, чтобы вести
 * жизненный цикл контролируемого compound-компонента.
 */
export function useDisclosure(options: DisclosureOptions = {}) {
  const { defaultOpen = false, onOpen, onClose } = options
  const [isOpen, setIsOpen] = useState(defaultOpen)

  const open = useCallback(() => {
    setIsOpen(true)
  }, [])
  const close = useCallback(() => {
    setIsOpen(false)
  }, [])
  const toggle = useCallback(() => {
    setIsOpen((o) => !o)
  }, [])

  useEffect(() => {
    if (isOpen) onOpen?.()
    else onClose?.()
  }, [isOpen, onOpen, onClose])

  return { isOpen, open, close, toggle, setIsOpen }
}
