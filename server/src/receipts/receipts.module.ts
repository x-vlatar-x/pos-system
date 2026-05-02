import { Module } from '@nestjs/common';
import { ReceiptsService } from './receipts.service';
import { ReceiptsController } from './receipts.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Receipt } from './entities/receipt.entity';
import { ReceiptItem } from './entities/receipt-item.entity';
import { Product } from 'src/products/entities/product.entity';
import { Shift } from 'src/shifts/entities/shift.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Shift, Receipt, ReceiptItem, Product])
  ],
  controllers: [ReceiptsController],
  providers: [ReceiptsService],
})
export class ReceiptsModule {}
