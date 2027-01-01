import { useRef } from 'react'

// Props for a modal's background. A click counts for the background even when the mouse was
// pressed inside and released outside (selecting an amount), so the press must be outside too.
export function useOutsideClose(onClose) {
    const pressedOutside = useRef(false)

    const onMouseDown = (e) => { pressedOutside.current = e.target === e.currentTarget }
    const onClick = (e) => {
        if (e.target === e.currentTarget && pressedOutside.current) onClose()
    }

    return { onMouseDown, onClick }
}
