import { useRef, useState } from 'react';

/** Apertura en el flujo del documento y retorno del foco al disparador. */
export function useDisclosure(disabled = false) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const expanded = open && !disabled;
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function onKeyDown(event) {
    if (expanded && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }
  return {
    expanded,
    setOpen,
    trigger,
    close,
    onKeyDown
  };
}
