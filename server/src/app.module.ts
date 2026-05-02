import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReceiptsModule } from './receipts/receipts.module';
import { SellersModule } from './sellers/sellers.module';
import { ShiftsModule } from './shifts/shifts.module';

@Module({
  imports: [
    ProductsModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '12345678',
      database: 'pos-system',
      autoLoadEntities: true,
      synchronize: true
    }),
    ReceiptsModule,
    SellersModule,
    ShiftsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
