import { Injectable } from '@nestjs/common';
import { Product } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiResponse } from 'src/interfaces/api-response.interface';
import { errorResponse, successResponse } from 'src/utils/responses.util';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}
  
  async findByBarcode(barcode: string): Promise<ApiResponse<Product> | ApiResponse<null>> {
    const product = await this.productsRepository.findOneBy({ barcode })

    if (!product) {
      return errorResponse();
    }

    return successResponse(product);
  }

  async createProduct({name, barcode, quantity, price}: {name: string, barcode: string, quantity: number, price: number}){
    const product = new Product();
    product.name = name;
    product.barcode = barcode;
    product.quantity = quantity;
    product.price = price;

    return successResponse(await this.productsRepository.save(product));
  }
}
