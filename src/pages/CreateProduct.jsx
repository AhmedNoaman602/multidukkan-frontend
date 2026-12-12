import { useNavigate, useLocation } from 'react-router-dom'
import BackButton from '../components/BackButton'
import ProductForm from '../components/ProductForm'
import { useTranslation } from '../i18n/useTranslation'

export default function CreateProduct() {
    const location = useLocation()
    const navigate = useNavigate()
    const { t } = useTranslation()

    return (
        <div className="pb-24">
            <div className="flex items-center gap-4 mb-6">
                <BackButton label={t('products.create.backToProducts')} to="/products" />
                <h2 className="text-2xl font-bold text-white">{t('products.create.title')}</h2>
            </div>

            <ProductForm duplicate={location.state?.duplicate} onSaved={() => navigate('/products')} />
        </div>
    )
}
