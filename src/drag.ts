export function trackDrag(
  handle: HTMLElement,
  start: (down: PointerEvent) => ((move: PointerEvent, ended: boolean, cancelled: boolean) => void) | undefined,
) {
  let suppressClick = false
  handle.addEventListener('pointerdown', down => {
    suppressClick = false
    if (!down.isPrimary || down.button !== 0) return
    let move: ReturnType<typeof start>
    const finish = (event: PointerEvent, cancelled: boolean) => {
      if (event.pointerId !== down.pointerId) return
      handle.removeEventListener('pointermove', drag)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', cancel)
      handle.removeEventListener('lostpointercapture', cancel)
      move?.(event, true, cancelled)
    }
    const up = (event: PointerEvent) => finish(event, false)
    const cancel = (event: PointerEvent) => finish(event, true)
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== down.pointerId) return
      if (!move && Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) >= 5) {
        move = start(down)
        suppressClick = !!move
      }
      move?.(event, false, false)
    }
    handle.setPointerCapture(down.pointerId)
    handle.addEventListener('pointermove', drag)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', cancel)
    handle.addEventListener('lostpointercapture', cancel)
  })
  handle.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return
    suppressClick = false
    event.preventDefault()
    event.stopImmediatePropagation()
  }, true)
}
