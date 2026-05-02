import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Seller } from 'src/sellers/entities/seller.entity';
import { Repository } from 'typeorm';
import { Shift } from './entities/shift.entity';
import { errorResponse, successResponse } from 'src/utils/responses.util';
import * as bcrypt from 'bcrypt';
import { ApiResponse } from 'src/interfaces/api-response.interface';
import { Receipt } from 'src/receipts/entities/receipt.entity';

@Injectable()
export class ShiftsService {
  constructor(
    @InjectRepository(Seller) private sellersRepository: Repository<Seller>,
    @InjectRepository(Shift) private shiftsRepository: Repository<Shift>,
    @InjectRepository(Receipt) private receiptsRepository: Repository<Receipt>,
  ){}

  async openShift({sellerCode, password}: {sellerCode: string, password: string}): Promise<ApiResponse<Shift> | ApiResponse<null>> {
    const seller = await this.sellersRepository.findOne({
      where: {sellerCode: sellerCode},
      select: ['id', 'firstName', 'lastName', 'passwordHash']
    });

    if (!seller){
      return errorResponse();
    }

    const isMatch = await bcrypt.compare(password, seller.passwordHash);

    if (!isMatch) {
      return errorResponse();
    }

    const shift = new Shift();
    shift.seller = seller;
    
    const savedShift = await this.shiftsRepository.save(shift);

    return successResponse(await this.shiftsRepository.findOne({
      where: {id: savedShift.id},
      relations: ["seller"]
    }));
  }

  async closeShift(shiftId: number) {
    const shift = await this.shiftsRepository.findOne({
      where: {id: shiftId},
      relations: ["seller"]
    });

    if (!shift) {
      return errorResponse();
    }

    await this.receiptsRepository
      .createQueryBuilder()
      .delete()
      .from(Receipt)
      .where('shiftId = :shiftId', { shiftId })
      .andWhere('(totalCost IS NULL OR totalCost = 0)')
      .execute();

    shift.endTime = new Date();
    await this.shiftsRepository.save(shift);

    return successResponse(shift);
  }

  async getRecentShifts(): Promise<ApiResponse<Shift[]>> {
    const shifts = await this.shiftsRepository.find({
      relations: ['seller', 'receipts'],
      order: {
        startTime: 'DESC',
      },
      take: 5,
    });

    return successResponse(shifts);
  }
}
