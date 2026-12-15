const env = import.meta.env

export const BANK = {
  id: (env.VITE_BANK_ID as string) || 'MB',
  accountNumber: (env.VITE_BANK_ACCOUNT as string) || '',
  accountName: (env.VITE_BANK_ACCOUNT_NAME as string) || 'ELECTROPRO',
}

export function vietQrUrl(amount: number, orderCode: string): string {
  const params = new URLSearchParams({ amount: String(amount), addInfo: orderCode, accountName: BANK.accountName })
  return `https://img.vietqr.io/image/${BANK.id}-${BANK.accountNumber}-compact2.png?${params}`
}

export const COMPANY = {
  name: 'CÔNG TY TNHH THIẾT BỊ ĐIỆN ELECTROPRO',
  address: '123 Giải Phóng, Hai Bà Trưng, Hà Nội',
  taxCode: '0100000001',
  phone: '0901 000 001',
  email: 'lienhe@electropro.vn',
}
