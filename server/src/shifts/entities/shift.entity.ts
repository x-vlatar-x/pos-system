import { Receipt } from "src/receipts/entities/receipt.entity";
import { Seller } from "src/sellers/entities/seller.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('shifts')
export class Shift {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn()
  startTime!: Date;

  @Column({ type: 'timestamp', nullable: true })
  endTime!: Date;

  @ManyToOne(() => Seller, (seller) => seller.shifts, { onDelete: 'CASCADE' })
  seller!: Seller;

  @OneToMany(() => Receipt, (receipt) => receipt.shift)
  receipts!: Receipt[];
}