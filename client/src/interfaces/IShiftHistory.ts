import type { IReceipt } from "./IReceipt";
import type { ISeller } from "./ISeller";

export interface IShiftHistory {
  id: number;
  startTime: Date;
  endTime: Date;
  seller: ISeller;
  receipts: IReceipt[];
}