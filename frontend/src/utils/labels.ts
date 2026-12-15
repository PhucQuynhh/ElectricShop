export const ORDER_STATUS: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
}

export const PAYMENT_STATUS: Record<string, string> = { PENDING: 'Chưa thanh toán', PAID: 'Đã thanh toán' }

export const PAYMENT_METHOD: Record<string, string> = { COD: 'COD', BANK_TRANSFER_QR: 'Chuyển khoản VietQR' }

export const INVOICE_STATUS: Record<string, string> = { DRAFT: 'Nháp', ISSUED: 'Đã phát hành', CANCELLED: 'Đã hủy' }

export const INVOICE_TYPE: Record<string, string> = { RETAIL: 'Bán lẻ', VAT_COMPANY: 'GTGT công ty' }

export const QUOTE_STATUS: Record<string, string> = {
  NEW: 'Mới',
  CONTACTED: 'Đã liên hệ',
  QUOTED: 'Đã báo giá',
  CLOSED: 'Đã đóng',
}

export const MOVEMENT_TYPE: Record<string, string> = {
  IMPORT: 'Nhập kho',
  EXPORT: 'Xuất kho',
  ORDER_DEDUCT: 'Trừ theo đơn',
  ORDER_CANCEL_RESTORE: 'Hoàn do hủy đơn',
  ADJUSTMENT: 'Điều chỉnh',
}

export function formatDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—'
}

export function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleDateString('vi-VN') : '—'
}
