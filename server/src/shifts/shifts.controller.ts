import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ShiftsService } from './shifts.service';

@Controller('shifts')
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Post('/open')
  openShift(@Body() dto: {sellerCode: string, password: string}) {
    return this.shiftsService.openShift(dto);
  }

  @Patch('/close/:id')
  closeShift(@Param('id') id: number) {
    return this.shiftsService.closeShift(id);
  }

  @Get('/history')
  getRecentShifts(){
    return this.shiftsService.getRecentShifts();
  }
}
