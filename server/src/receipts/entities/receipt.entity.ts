import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, OneToMany, UpdateDateColumn, ManyToOne } from 'typeorm';
import { ReceiptItem } from './receipt-item.entity';
import { Shift } from 'src/shifts/entities/shift.entity';

@Entity('receipts')
export class Receipt {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('decimal', { nullable: true, precision: 10, scale: 2 })
  totalCost?: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;

  @OneToMany(() => ReceiptItem, (item) => item.receipt, { cascade: true })
  items!: ReceiptItem[];

  @ManyToOne(() => Shift, (shift) => shift.receipts)
  shift!: Shift;
}