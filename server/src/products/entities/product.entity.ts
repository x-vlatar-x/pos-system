import { ReceiptItem } from 'src/receipts/entities/receipt-item.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  barcode!: string;
  
  @Column()
  quantity!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  price!: number;

  @OneToMany(() => ReceiptItem, (item) => item.product)
  receiptItems!: ReceiptItem[];
}