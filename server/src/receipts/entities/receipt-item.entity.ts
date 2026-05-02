import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Receipt } from "./receipt.entity";
import { Product } from "src/products/entities/product.entity";

@Entity('receipt_items')
export class ReceiptItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  quantity!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  priceAtSale!: number;

  @ManyToOne(() => Receipt, (receipt) => receipt.items, {
    onDelete: 'CASCADE'
  })
  receipt!: Receipt;

  @ManyToOne(() => Product)
  product!: Product;
}