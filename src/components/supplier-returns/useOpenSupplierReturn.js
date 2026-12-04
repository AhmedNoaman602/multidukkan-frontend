import { useNavigate } from 'react-router-dom'

export default function useOpenSupplierReturn(ret) {
    const navigate = useNavigate()
    const open = () => navigate(`/supplier-returns/${ret.id}`)

    return {
        onClick: open,
        onKeyDown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                open()
            }
        },
        tabIndex: 0,
        role: 'link',
    }
}
