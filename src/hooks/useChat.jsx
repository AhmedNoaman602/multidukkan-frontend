import { createContext, useCallback, useContext, useState } from 'react'

const ChatContext = createContext(null)

// Whether the assistant chat is open, shared by every icon that opens it.
// `from` is the title of the window it was opened from, for the way back on phones.
export function ChatProvider({ children }) {
    const [open, setOpen] = useState(false)
    const [from, setFrom] = useState('')

    const openChat = useCallback((windowTitle = '') => {
        setFrom(windowTitle)
        setOpen(true)
    }, [])
    const closeChat = useCallback(() => setOpen(false), [])

    return (
        <ChatContext.Provider value={{ open, from, openChat, closeChat }}>
            {children}
        </ChatContext.Provider>
    )
}

export function useChat() {
    return useContext(ChatContext)
}
