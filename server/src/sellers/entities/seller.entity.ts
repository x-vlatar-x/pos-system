import { Shift } from "src/shifts/entities/shift.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('sellers')
export class Seller {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column({ unique: true })
  sellerCode!: string;

  @Column({ select: false }) 
  passwordHash!: string;

  @OneToMany(() => Shift, (shift) => shift.seller)
  shifts!: Shift[];
}