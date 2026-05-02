import { Injectable } from '@nestjs/common';
import { Seller } from './entities/seller.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiResponse } from 'src/interfaces/api-response.interface';
import * as bcrypt from 'bcrypt';
import { successResponse } from 'src/utils/responses.util';

@Injectable()
export class SellersService {
  constructor(
    @InjectRepository(Seller) private sellersRepository: Repository<Seller>,
  ){}

  async createSeller({firstName, lastName, sellerCode, password}
    : {firstName: string, lastName: string, sellerCode: string, password: string}): Promise<ApiResponse<Seller> | ApiResponse<null>>
  {
    const seller = new Seller();
    seller.firstName = firstName;
    seller.lastName = lastName;
    seller.sellerCode = sellerCode;
    seller.passwordHash = await bcrypt.hash(password, 12);

    const savedSeller = await this.sellersRepository.save(seller);

    return successResponse(savedSeller);
  }
}
