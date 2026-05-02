import type { IProduct } from "./IProduct"

export interface IReceiptItem {
  id: number
  quantity: number
  priceAtSale: number
  product: IProduct
}