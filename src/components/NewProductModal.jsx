import { createPortal } from 'react-dom'
import Modal from './Modal'
import ProductForm from './ProductForm'
import { useTranslation } from '../i18n/useTranslation'

// The full Add product form in a modal; onCreated receives the saved product. Mount it only while
// open. initialSuppliers are linked from the start (the supplier the user is working with).
export default function NewProductModal({ initialName = '', initialSuppliers = [], onClose, onCreated }) {
    const { t } = useTranslation()

    return createPortal(
        <Modal open onClose={onClose} title={t('products.create.title')} maxWidth="max-w-4xl">
            <ProductForm
                initialName={initialName}
                initialSuppliers={initialSuppliers}
                focus={initialName.trim() ? 'sku' : 'name'}
                draftKey={`newProduct:${initialSuppliers.map(s => s.id).join()}:${initialName.trim()}`}
                onSaved={onCreated}
                onCancel={onClose}
            />
        </Modal>,
        document.body,
    )
}
