import type { IReceiptItem } from "./IReceiptItem";

export interface IReceipt {
  id: number
  totalCost: number
  createdAt: Date
  updatedAt: Date
  items: IReceiptItem[];
}