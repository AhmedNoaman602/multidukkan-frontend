// Mirrors the server's view-cost-data and view-reports gates.
export function canViewCostData(user) {
    return user?.role === 'tenant_admin'
}

// Mirrors SupplierPolicy::create.
export function canCreateSupplier(user) {
    return user?.role === 'tenant_admin'
}

export function canViewReports(user) {
    return user?.role === 'tenant_admin'
}

// Mirrors the server's give-cash-refund gate. A missing flag (user saved before /me refreshed) means on.
export function canGiveRefund(user) {
    return user?.role !== 'store_staff' || user?.staff_cash_refunds_enabled !== false
}

// Mirrors CustomerPolicy::viewStatement.
export function canViewStatement(user) {
    return user?.role === 'tenant_admin' || user?.role === 'store_manager'
}

// Mirrors StockTransferPolicy::create — the server also checks the source store.
export function canTransferStock(user) {
    return user?.role === 'tenant_admin' || user?.role === 'store_manager'
}
