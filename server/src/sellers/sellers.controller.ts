import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SellersService } from './sellers.service';

@Controller('sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Post('create')
  createSeller(@Body() body: {firstName: string, lastName: string, sellerCode: string, password: string}){
    return this.sellersService.createSeller(body);
  }
}
