import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ReceiptsService } from './receipts.service';
import { Product } from 'src/products/entities/product.entity';

@Controller('receipts')
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Post('/create')
  createReceipt(@Body() body: {shiftId: number}){
    return this.receiptsService.createReceipt(body.shiftId);
  }

  @Patch('/form/:receiptId')
  formReceipt(@Param('receiptId') receiptId: number){
    return this.receiptsService.formReceipt(receiptId);
  }

  @Post('/create-item/barcode/:receiptId')
  createReceiptItemByProductBarcode(@Param('receiptId') receiptId: number, @Body() body: {barcode: string}){
    return this.receiptsService.createReceiptItemByProductBarcode(receiptId, body.barcode);
  }

  @Post('/create-item/id/:receiptId')
  createReceiptItemByProductId(@Param('receiptId') receiptId: number, @Body() body: {productId: number}){
    return this.receiptsService.createReceiptItemByProductId(receiptId, body.productId);
  }

  @Patch('/update-item/:receiptItemId')
  updateReceiptItem(@Param('receiptItemId') receiptItemId: number, @Body() body: {quantity: number}){
    return this.receiptsService.updateReceiptItem(receiptItemId, body.quantity)
  }

  @Delete('/remove-item/:receiptItemId')
  removeReceiptItem(@Param('receiptItemId') receiptItemId: number){
    return this.receiptsService.removeReceiptItem(receiptItemId)
  }
}
