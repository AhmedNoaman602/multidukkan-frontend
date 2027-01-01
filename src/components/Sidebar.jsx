import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../api/axios'
import { useTranslation } from '../i18n/useTranslation'
import { canViewCostData, canViewReports, canTransferStock } from '../lib/permissions'
import ChatButton from './ChatButton'
import LanguageSwitcher from './LanguageSwitcher'
import {
    Menu,
    LayoutDashboard,
    ShoppingCart,
    Users,
    Package,
    Warehouse,
    ArrowLeftRight,
    Undo2,
    Wallet,
    ShoppingBag,
    BarChart3,
    Building2,
    History,
    Settings,
    HandCoins,
} from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet'

const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-800'
    }`

// `also` is a second address the item covers, so it stays highlighted there too.
function NavGroup({ title, items, onNavigate }) {
    const { pathname } = useLocation()

    if (!items.length) return null

    const linkClass = (item) => ({ isActive }) =>
        navLinkClass({ isActive: isActive || Boolean(item.also && pathname.startsWith(item.also)) })

    return (
        <div className="mb-6">
            {title && (
                <p className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {title}
                </p>
            )}
            <div className="flex flex-col gap-1">
                {items.map(item => (
                    <NavLink key={item.to} to={item.to} onClick={onNavigate} className={linkClass(item)} data-tour={item.tour}>
                        <item.icon size={18} strokeWidth={1.75} className="shrink-0" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </div>
        </div>
    )
}

function Brand() {
    return (
        <span className="text-xl font-bold text-white">
            Multi<span className="brand-blue">Dukkan</span>
        </span>
    )
}

function UserFooter({ user, onLogout }) {
    const { t } = useTranslation()
    const roleLabel = user.role ? t(`enums.role.${user.role}`) : ''

    return (
        <div className="border-t border-gray-800 p-4 shrink-0">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{user.business_name}</p>
                    {user.plan && (
                        <span className="inline-block mt-0.5 px-1.5 py-px rounded text-[10px] font-semibold bg-blue-500/15 text-blue-300 truncate max-w-full">
                            {t(`enums.plan.${user.plan}`)}
                            {user.early_access && ` — ${t('navigation.earlyAccess')}`}
                        </span>
                    )}
                    <p className="text-xs text-gray-400 truncate">
                        {user.name} · <span className="text-blue-400">{roleLabel}</span>
                    </p>
                </div>
            </div>
            <LanguageSwitcher className="mb-2" />
            <button
                onClick={onLogout}
                className="w-full px-3 py-1.5 text-sm bg-gray-700 hover:bg-red-600 rounded-md transition-colors text-white"
            >
                {t('navigation.logout')}
            </button>
        </div>
    )
}

export default function Sidebar() {
    const navigate = useNavigate()
    const { t, dir } = useTranslation()
    const queryClient = useQueryClient()
    const [mobileOpen, setMobileOpen] = useState(false)
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    const handleLogout = async () => {
        try {
            await api.post('/logout')
        } catch (err) {}
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('default_store_id')
        sessionStorage.clear()
        queryClient.clear()
        navigate('/login')
    }

    const canSeeExpenses = user.role === 'tenant_admin' || user.role === 'store_manager'
    const canSeeReports = canViewReports(user)
    const canSeeAuditLog = user.role === 'tenant_admin'
    const canSeeSettings = user.role === 'tenant_admin' || user.role === 'store_manager'
    const canSeeCostData = canViewCostData(user)
    const canSeeTransfers = canTransferStock(user)

    const groups = [
        { title: null, items: [
            { to: '/dashboard', label: t('navigation.dashboard'), icon: LayoutDashboard },
        ] },
        { title: t('navigation.groups.operations'), items: [
            { to: '/orders', label: t('navigation.orders'), icon: ShoppingCart },
            { to: '/customers', label: t('navigation.customers'), icon: Users },
            { to: '/products', label: t('navigation.products'), icon: Package },
            { to: '/inventory', label: t('navigation.inventory'), icon: Warehouse },
            ...(canSeeTransfers ? [{ to: '/stock-transfers', label: t('navigation.stockTransfers'), icon: ArrowLeftRight }] : []),
            { to: '/returns', label: t('navigation.returns'), icon: Undo2 },
        ] },
        { title: t('navigation.groups.finance'), items: [
            { to: '/cash-sheets', also: '/supplier-sheets', label: t('navigation.paymentSheets'), icon: HandCoins },
            ...(canSeeExpenses ? [{ to: '/expenses', label: t('navigation.expenses'), icon: Wallet }] : []),
            ...(canSeeCostData ? [{ to: '/purchase-orders', label: t('navigation.purchaseOrders'), icon: ShoppingBag }] : []),
            ...(canSeeReports ? [{ to: '/reports', label: t('navigation.reports'), icon: BarChart3 }] : []),
        ] },
        { title: t('navigation.groups.suppliers'), items: [
            ...(canSeeCostData ? [{ to: '/suppliers', label: t('navigation.suppliers'), icon: Building2 }] : []),
            ...(canSeeCostData ? [{ to: '/supplier-returns', label: t('navigation.supplierReturns'), icon: Undo2 }] : []),
        ] },
        { title: t('navigation.groups.system'), items: [
            ...(canSeeAuditLog ? [{ to: '/audit-log', label: t('navigation.auditLog'), icon: History }] : []),
            ...(canSeeSettings ? [{ to: '/settings', label: t('navigation.settings'), icon: Settings, tour: 'settings' }] : []),
        ] },
    ]

    return (
        <>
            {/* Desktop sidebar — fixed full height, hidden below lg */}
            <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 lg:w-64 bg-gray-900 border-e border-gray-800 z-30">
                <div className="h-16 flex items-center px-4 border-b border-gray-800 shrink-0">
                    <Brand />
                </div>
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    {groups.map((group, i) => (
                        <NavGroup key={i} title={group.title} items={group.items} />
                    ))}
                </nav>
                <UserFooter user={user} onLogout={handleLogout} />
            </aside>

            {/* Mobile top bar — sticky, in normal flow, hidden at lg and up */}
            <div className="lg:hidden sticky top-0 z-40 bg-gray-900 border-b border-gray-800">
                <div className="flex items-center gap-3 h-14 px-4">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="text-white p-2 -ms-2"
                        aria-label={t('navigation.openMenu')}
                        data-tour="menu"
                    >
                        <Menu size={22} />
                    </button>
                    <Brand />
                    <ChatButton className="ms-auto" />
                </div>
            </div>

            {/* Mobile off-canvas nav drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetContent side={dir === 'rtl' ? 'right' : 'left'} className="bg-gray-900 border-gray-800 text-white p-0 w-72 flex flex-col gap-0">
                    <SheetHeader className="h-16 flex flex-row items-center px-4 border-b border-gray-800 space-y-0">
                        <SheetTitle className="text-white">
                            <Brand />
                        </SheetTitle>
                    </SheetHeader>
                    <nav className="flex-1 overflow-y-auto px-3 py-4">
                        {groups.map((group, i) => (
                            <NavGroup
                                key={i}
                                title={group.title}
                                items={group.items}
                                onNavigate={() => setMobileOpen(false)}
                            />
                        ))}
                    </nav>
                    <UserFooter user={user} onLogout={handleLogout} />
                </SheetContent>
            </Sheet>
        </>
    )
}
