export interface AuthResponse {
  token: string
  userId: number
  fullName: string
  email: string | null
  phone: string | null
  role: 'CUSTOMER' | 'ADMIN'
}

export interface Address {
  id: number
  label: string
  receiverName: string
  receiverPhone: string
  fullAddress: string
  note: string | null
  isDefault: boolean
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
}

export interface Brand {
  id: number
  name: string
  slug: string
  logoUrl: string | null
}

export interface SpecPair {
  key: string
  value: string
}

export interface ProductCard {
  id: number
  sku: string
  name: string
  slug: string
  categoryName: string
  brandName: string
  unit: string
  price: number
  salePrice: number | null
  effectivePrice: number
  stockQuantity: number
  warrantyMonths: number
  imageUrl: string | null
  shortDescription: string | null
}

export interface ProductDetail extends ProductCard {
  categoryId: number
  brandId: number
  description: string | null
  specs: SpecPair[]
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface OrderItem {
  id: number
  productId: number
  sku: string
  productName: string
  unit: string
  quantity: number
  unitPrice: number
  lineAmount: number
  warrantyExpireDate: string | null
}

export interface InvoiceBrief {
  invoiceId: number
  invoiceNumber: string
  invoiceType: 'RETAIL' | 'VAT_COMPANY'
  status: 'DRAFT' | 'ISSUED' | 'CANCELLED'
}

export interface Order {
  id: number
  orderCode: string
  customerName: string
  customerPhone: string
  shippingAddress: string
  subtotalAmount: number
  vatRate: number
  vatAmount: number
  totalAmount: number
  requireVatInvoice: boolean
  paymentMethod: 'COD' | 'BANK_TRANSFER_QR'
  paymentStatus: 'PENDING' | 'PAID'
  orderStatus: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED'
  cancelReason: string | null
  note: string | null
  createdAt: string
  items: OrderItem[]
  invoice: InvoiceBrief | null
}

export interface CreateOrderPayload {
  customerName?: string
  customerPhone?: string
  shippingAddress?: string
  addressId?: number
  vatRate: number
  requireVatInvoice: boolean
  companyName?: string
  taxCode?: string
  companyAddress?: string
  buyerEmail?: string
  paymentMethod: 'COD' | 'BANK_TRANSFER_QR'
  note?: string
  items: { productId: number; quantity: number }[]
  saveAddress?: boolean
  addressLabel?: string
}

export interface WarrantyResponse {
  orderCode: string
  maskedPhone: string
  orderDate: string
  items: {
    sku: string
    productName: string
    quantity: number
    warrantyExpireDate: string | null
    stillUnderWarranty: boolean
  }[]
}

export interface Dashboard {
  revenue: number
  orderCount: number
  pendingOrderCount: number
  inventoryValue: number
  newQuoteCount: number
  draftInvoiceCount: number
  lowStockProducts: { id: number; sku: string; name: string; unit: string; stockQuantity: number; minStockThreshold: number }[]
}

export interface AdminProduct {
  product: ProductDetail
  costPrice: number
  minStockThreshold: number
  active: boolean
}

export interface Supplier {
  id: number
  code: string
  name: string
  contactPerson: string | null
  phone: string | null
  email: string | null
  address: string | null
  taxCode: string | null
  note: string | null
  active: boolean
}

export interface Receipt {
  id: number
  receiptCode: string
  type: 'IMPORT' | 'EXPORT'
  supplierName: string | null
  reason: string
  totalAmount: number
  note: string | null
  createdByName: string | null
  createdAt: string
  items: { productId: number; sku: string; productName: string; quantity: number; unitPrice: number; lineAmount: number }[]
}

export interface StockMovement {
  id: number
  sku: string
  productName: string
  movementType: string
  quantityChange: number
  stockBefore: number
  stockAfter: number
  referenceCode: string | null
  createdByName: string | null
  note: string | null
  createdAt: string
}

export interface Quote {
  id: number
  customerName: string
  companyName: string | null
  phone: string
  email: string | null
  projectType: string | null
  note: string | null
  status: 'NEW' | 'CONTACTED' | 'QUOTED' | 'CLOSED'
  createdAt: string
}

export interface InvoiceDetail {
  id: number
  invoiceNumber: string
  orderId: number
  orderCode: string
  invoiceType: 'RETAIL' | 'VAT_COMPANY'
  buyerName: string
  companyName: string | null
  taxCode: string | null
  companyAddress: string | null
  buyerEmail: string | null
  subtotalAmount: number
  vatRate: number
  vatAmount: number
  totalAmount: number
  status: 'DRAFT' | 'ISSUED' | 'CANCELLED'
  issuedAt: string | null
  createdByName: string | null
  createdAt: string
  lines: {
    sku: string
    productName: string
    unit: string
    quantity: number
    unitPrice: number
    lineAmount: number
  }[]
}

export function formatVnd(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('vi-VN').format(value) + ' ₫'
}
