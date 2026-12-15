import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface CartLine {
  productId: number
  sku: string
  name: string
  unit: string
  price: number
  quantity: number
  warrantyMonths: number
  stockQuantity: number
}

interface CartContextValue {
  lines: CartLine[]
  add: (line: Omit<CartLine, 'quantity'>, qty: number) => void
  updateQuantity: (productId: number, qty: number) => void
  remove: (productId: number) => void
  clear: () => void
  totalCount: number
  subtotal: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    const saved = localStorage.getItem('cart')
    return saved ? (JSON.parse(saved) as CartLine[]) : []
  })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(lines))
  }, [lines])

  const add = (line: Omit<CartLine, 'quantity'>, qty: number) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === line.productId)
      if (existing) {
        return prev.map((l) =>
          l.productId === line.productId
            ? { ...line, quantity: Math.min(l.quantity + qty, line.stockQuantity) }
            : l,
        )
      }
      return [...prev, { ...line, quantity: qty }]
    })
  }

  const updateQuantity = (productId: number, qty: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.productId === productId ? { ...l, quantity: Math.max(1, Math.min(qty, l.stockQuantity)) } : l,
      ),
    )
  }

  const remove = (productId: number) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId))
  }

  const clear = () => setLines([])

  const totalCount = lines.reduce((s, l) => s + l.quantity, 0)
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0)

  return (
    <CartContext.Provider value={{ lines, add, updateQuantity, remove, clear, totalCount, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
