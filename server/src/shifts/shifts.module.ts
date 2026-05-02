import { Module } from '@nestjs/common';
import { ShiftsService } from './shifts.service';
import { ShiftsController } from './shifts.controller';
import { Shift } from './entities/shift.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seller } from 'src/sellers/entities/seller.entity';
import { Receipt } from 'src/receipts/entities/receipt.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Seller, Shift, Receipt])
  ],
  controllers: [ShiftsController],
  providers: [ShiftsService],
})
export class ShiftsModule {}
