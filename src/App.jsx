import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import api from './api/axios'
import { saveUser } from './hooks/useUser'
import Login from './pages/Login'
import Register from './pages/Register'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import CreateProduct from './pages/CreateProduct'
import Customers from './pages/Customers'
import CreateCustomer from './pages/CreateCustomer'
import CreateOrder from './pages/CreateOrder'
import CustomerBalance from './pages/CustomerBalance'
import StatementPage from './pages/StatementPage'
import StatementPrintPage from './pages/StatementPrintPage'
import { STATEMENT_PARTIES } from './lib/statement'
import Inventory from './pages/Inventory'
import Sidebar from './components/Sidebar'
import Orders from './pages/Orders'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'
import EditProduct from './pages/EditProduct'
import EditCustomer from './pages/EditCustomer'
import EditSupplier from './pages/EditSupplier'
import Reports from './pages/Reports'
import AuditLog from './pages/AuditLog'
import Suppliers from './pages/Suppliers'
import Expenses from './pages/Expenses'
import CashSheet from './pages/CashSheet'
import CashSheets from './pages/CashSheets'
import CashSheetDetail from './pages/CashSheetDetail'
import CashSheetPrint from './pages/CashSheetPrint'
import CreateSupplier from './pages/CreateSupplier'
import SupplierBalance from './pages/SupplierBalance'
import PurchaseOrders from './pages/PurchaseOrders'
import CreatePurchaseOrder from './pages/CreatePurchaseOrder'
import OrderInvoice from './pages/OrderInvoice'
import PurchaseOrderInvoice from './pages/PurchaseOrderInvoice'
import OrderDetail from './pages/OrderDetail'
import PurchaseOrderDetail from './pages/PurchaseOrderDetail'
import ScrollToTop from './components/ScrollToTop'
import { ToastProvider } from './hooks/useToast'
import { ChatProvider } from './hooks/useChat'
import Toast from './components/Toast'
import ChatTab from './components/ChatTab'
import ChatWidget from './components/ChatWidget'
import ReportPrint from './pages/ReportPrint'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import GlobalSearch from './components/GlobalSearch'
import OfflineBanner from './components/OfflineBanner'
import { canViewCostData, canViewReports, canTransferStock, canViewStatement } from './lib/permissions'
import StockTransfers from './pages/StockTransfers'
import CustomerReturns from './pages/CustomerReturns'
import SupplierReturns from './pages/SupplierReturns'
import SupplierReturnSlip from './pages/SupplierReturnSlip'
import SupplierReturnDetail from './pages/SupplierReturnDetail'
import ReturnSlip from './pages/ReturnSlip'
import ReturnDetail from './pages/ReturnDetail'

// Simple auth check — is the user logged in at all?
// Does NOT check has_store here. That's AuthGate's job with fresh data.
const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token')
    return token ? children : <Navigate to="/login" />
}

// Keeps a non-admin off routes the API now 403s. The server is the enforcement;
// this just stops the app offering a dead end.
const RoleRoute = ({ allow, children }) => {
    let user = {}
    try { user = JSON.parse(localStorage.getItem('user') || '{}') } catch { /* empty */ }

    return allow(user) ? children : <Navigate to="/dashboard" replace />
}

function ChatWidgetGuard() {
    const location = useLocation()

    const hiddenRoutes = [
        '/login',
        '/register',
        '/onboarding',
    ]

    const isInvoicePage =
    location.pathname.endsWith('/invoice') &&
    (location.pathname.startsWith('/orders/') || location.pathname.startsWith('/purchase-orders/')) 
    
    const isReportPrint = location.pathname === '/reports/print'
    const isReturnSlip = /^\/(supplier-)?returns\/[^/]+\/slip$/.test(location.pathname)
    const isStatementPrint = /^\/(customers|suppliers)\/[^/]+\/statement\/print$/.test(location.pathname)
    const isCashSheetPrint = /^\/(cash|supplier)-sheets\/[^/]+\/print$/.test(location.pathname)

    if (
        hiddenRoutes.includes(location.pathname) ||
        isInvoicePage ||
        isReportPrint ||
        isReturnSlip ||
        isStatementPrint ||
        isCashSheetPrint
    ) {
        return null
    }

    return (
        <>
            <ChatTab />
            <ChatWidget />
        </>
    )
}

// AuthGate runs on every route change.
// Calls /me to get FRESH user data, then decides if new tenant_admin
// needs to be sent to /onboarding. Using fresh data avoids the bug
// where stale localStorage incorrectly redirects existing admins.
function AuthGate({ children }) {
    const navigate = useNavigate()
    const location = useLocation()

   const [searchOpen, setSearchOpen] = useState(false)
    useKeyboardShortcuts({ onSearchOpen: () => setSearchOpen(true) })

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) return

        api.get('/me')
            .then(res => {
                const u = res.data
                saveUser(u)

                const onAuthPage = ['/login', '/register', '/onboarding'].includes(location.pathname)

                if (u.role === 'tenant_admin' && !u.has_store && !onAuthPage) {
                    navigate('/onboarding')
                }
            })
            .catch(() => {
                // A 401 is handled by the axios interceptor (clears the session, sends to login).
                // Anything else (no internet, a server error) keeps the user signed in.
            })
    }, [location.pathname])

return (
    <>
        {children}
        <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
)}



export default function App() {
    return (
        <BrowserRouter>
        <ToastProvider>
        <ChatProvider>
             <ScrollToTop />
            <AuthGate>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/onboarding" element={
                        <PrivateRoute>
                            <Onboarding />
                        </PrivateRoute>
                    } />
                    <Route path="/" element={
                        <PrivateRoute>
                            <Navigate to="/dashboard" replace />
                        </PrivateRoute>
                    } />
                    <Route path="/dashboard" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Dashboard /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/products" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Products /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/products/:id" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><ProductDetail /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/products/create" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CreateProduct /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/products/:id/edit" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><EditProduct /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/customers" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Customers /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/customers/create" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CreateCustomer /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/customers/:id/edit" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><EditCustomer /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/orders" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Orders /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/orders/create" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CreateOrder /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/returns/:id/slip" element={
                        <PrivateRoute>
                            <ReturnSlip />
                        </PrivateRoute>
                    } />
                    <Route path="/orders/:id/invoice" element={
                        <PrivateRoute>
                            <OrderInvoice />
                        </PrivateRoute>
                    } />
                    <Route path="/orders/:id" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><OrderDetail /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/returns/:id" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><ReturnDetail /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/customers/:id/balance" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CustomerBalance /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/customers/:id/statement" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewStatement}>
                                <Sidebar />
                                <Layout><StatementPage party={STATEMENT_PARTIES.customer} /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/customers/:id/statement/print" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewStatement}>
                                <StatementPrintPage party={STATEMENT_PARTIES.customer} />
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/inventory" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Inventory /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/reports" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewReports}>
                                <Sidebar />
                                <Layout><Reports /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/audit-log" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><AuditLog /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/reports/print" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewReports}>
                                <ReportPrint />
                            </RoleRoute>
                            </PrivateRoute>
                    } />
                    <Route path="/suppliers" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><Suppliers /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/suppliers/create" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><CreateSupplier /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/suppliers/:id/balance" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><SupplierBalance /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/suppliers/:id/statement" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><StatementPage party={STATEMENT_PARTIES.supplier} /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/suppliers/:id/statement/print" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <StatementPrintPage party={STATEMENT_PARTIES.supplier} />
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/suppliers/:id/edit" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><EditSupplier /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-returns/:id/slip" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <SupplierReturnSlip />
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-returns/:id" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><SupplierReturnDetail /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-returns" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><SupplierReturns /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/purchase-orders" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><PurchaseOrders /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/purchase-orders/create" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><CreatePurchaseOrder /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/purchase-orders/:id/invoice" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <PurchaseOrderInvoice />
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/purchase-orders/:id" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><PurchaseOrderDetail /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/expenses" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Expenses /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/cash-sheets" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CashSheets key="customers" of="customers" /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/cash-sheets/create" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CashSheet key="customers" of="customers" /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/cash-sheets/:id" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CashSheetDetail of="customers" /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/cash-sheets/:id/print" element={
                        <PrivateRoute>
                            <CashSheetPrint of="customers" />
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-sheets" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><CashSheets key="suppliers" of="suppliers" /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-sheets/create" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><CashSheet key="suppliers" of="suppliers" /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-sheets/:id" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <Sidebar />
                                <Layout><CashSheetDetail of="suppliers" /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/supplier-sheets/:id/print" element={
                        <PrivateRoute>
                            <RoleRoute allow={canViewCostData}>
                                <CashSheetPrint of="suppliers" />
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/cash-sheet" element={<Navigate to="/cash-sheets/create" replace />} />
                    <Route path="/returns" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><CustomerReturns /></Layout>
                        </PrivateRoute>
                    } />
                    <Route path="/stock-transfers" element={
                        <PrivateRoute>
                            <RoleRoute allow={canTransferStock}>
                                <Sidebar />
                                <Layout><StockTransfers /></Layout>
                            </RoleRoute>
                        </PrivateRoute>
                    } />
                    <Route path="/settings" element={
                        <PrivateRoute>
                            <Sidebar />
                            <Layout><Settings /></Layout>
                        </PrivateRoute>
                    } />

                </Routes>
                <OfflineBanner />
                <Toast/>
                <ChatWidgetGuard />
            </AuthGate>
            </ChatProvider>
            </ToastProvider>
        </BrowserRouter>
    )
}