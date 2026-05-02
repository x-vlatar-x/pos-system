import { Injectable } from '@nestjs/common';
import { Receipt } from './entities/receipt.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ReceiptItem } from './entities/receipt-item.entity';
import { Product } from 'src/products/entities/product.entity';
import { ApiResponse } from 'src/interfaces/api-response.interface';
import { errorResponse, successResponse } from 'src/utils/responses.util';
import { Shift } from 'src/shifts/entities/shift.entity';

@Injectable()
export class ReceiptsService {
  constructor(
    @InjectRepository(Product) private productsRepository: Repository<Product>,
    @InjectRepository(Shift) private shiftsRepository: Repository<Shift>,
    @InjectRepository(Receipt) private receiptsRepository: Repository<Receipt>,
    @InjectRepository(ReceiptItem) private receiptItemsRepository: Repository<ReceiptItem>,
    private dataSource: DataSource
  ) {}

  async findReceipt(receiptId: number): Promise<ApiResponse<Receipt> | ApiResponse<null>> {
    const receipt = await this.receiptsRepository.findOne({where: {id: receiptId}});

    if (!receipt) {
      return errorResponse();
    }

    return successResponse(receipt);
  }

  async createReceipt(shiftId: number): Promise<ApiResponse<Receipt> | ApiResponse<null>> {
    const shift = await this.shiftsRepository.findOne({
      where: {id: shiftId}
    });

    if (!shift){
      return errorResponse();
    }

    const receipt = new Receipt();
    receipt.shift = shift;

    const savedReceipt = await this.receiptsRepository.save(receipt);

    return successResponse(await this.receiptsRepository.findOne({
      where: {id: savedReceipt.id}, relations: ['items', 'items.product']
    }));
  }

  // async formReceipt(receiptId: number): Promise<ApiResponse<Receipt> | ApiResponse<null>> {
  //   const receipt = await this.receiptsRepository.findOne({
  //     where: { id: receiptId },relations: ['items', 'items.product']
  //   });

  //   if (!receipt || !receipt.items) {
  //     return errorResponse();
  //   }

  //   receipt.totalCost = receipt.items.reduce((acc, item) => {
  //     return acc + (Number(item.priceAtSale) * item.quantity);
  //   }, 0);

  //   return successResponse(await this.receiptsRepository.save(receipt));
  // }

  async formReceipt(receiptId: number): Promise<ApiResponse<Receipt> | ApiResponse<null>> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const receipt = await queryRunner.manager.findOne(Receipt, {
        where: { id: receiptId },
        relations: ['items', 'items.product'],
      });

      if (!receipt || !receipt.items || receipt.items.length === 0) {
        await queryRunner.release();
        return errorResponse();
      }

      let total = 0;

      for (const item of receipt.items) {
        const product = item.product;
        
        if (product.quantity < item.quantity) {
          throw new Error(`Недостатньо товару: ${product.name}`);
        }

        product.quantity -= item.quantity;
        
        await queryRunner.manager.save(product);

        total += Number(item.priceAtSale) * item.quantity;
      }

      receipt.totalCost = total;
      const savedReceipt = await queryRunner.manager.save(receipt);

      await queryRunner.commitTransaction();

      return successResponse(savedReceipt);

    } catch (err) {
      await queryRunner.rollbackTransaction();
      return errorResponse();
    } finally {
      await queryRunner.release();
    }
  }

  async createReceiptItemByProductBarcode(receiptId: number, produtBarcode: string): Promise<ApiResponse<ReceiptItem> | ApiResponse<null>> {
    const receipt = await this.receiptsRepository.findOne({where: {id: receiptId}});
    const product = await this.productsRepository.findOne({where: {barcode: produtBarcode}});
    
    if (!receipt || !product) {
      return errorResponse();
    }

    const receiptItem = new ReceiptItem();
    receiptItem.receipt = receipt;
    receiptItem.product = product;
    receiptItem.quantity = 1;
    receiptItem.priceAtSale = product.price;
    
    const savedItem = await this.receiptItemsRepository.save(receiptItem);

    return successResponse(await this.receiptItemsRepository.findOne({
      where: { id: savedItem.id }, 
      relations: ['product']
    }));
  }

  async createReceiptItemByProductId(receiptId: number, produtId: number): Promise<ApiResponse<ReceiptItem> | ApiResponse<null>> {
    const receipt = await this.receiptsRepository.findOne({where: {id: receiptId}});
    const product = await this.productsRepository.findOne({where: {id: produtId}});
    
    if (!receipt || !product) {
      return errorResponse();
    }

    const receiptItem = new ReceiptItem();
    receiptItem.receipt = receipt;
    receiptItem.product = product;
    receiptItem.quantity = 1;
    receiptItem.priceAtSale = product.price;
    
    const savedItem = await this.receiptItemsRepository.save(receiptItem);

     return successResponse(await this.receiptItemsRepository.findOne({
      where: { id: savedItem.id }, 
      relations: ['product']
    }));
  }

  async updateReceiptItem(receiptItemId: number, quantity: number): Promise<ApiResponse<ReceiptItem> | ApiResponse<null>> {
    const receiptItem = await this.receiptItemsRepository.findOne({
      where: {id: receiptItemId},
      relations: ['product']
    });

    if (!receiptItem){
      return errorResponse();
    }

    if (quantity < 0 || quantity > receiptItem.product.quantity) {
      return errorResponse();
    }

    receiptItem.quantity = quantity;

    return successResponse(await this.receiptItemsRepository.save(receiptItem));
  }

  async removeReceiptItem(receiptItemId: number): Promise<ApiResponse<ReceiptItem> | ApiResponse<null>> {
    const receiptItem = await this.receiptItemsRepository.findOne({where: {id: receiptItemId}});

    if (!receiptItem){
      return errorResponse();
    }

    return successResponse(await this.receiptItemsRepository.remove(receiptItem));
  }
}
