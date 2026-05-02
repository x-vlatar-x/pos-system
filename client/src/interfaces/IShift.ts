import type { ISeller } from "./ISeller";

export interface IShift {
  id: number;
  startTime: Date;
  endTime: Date;
  seller: ISeller;
}