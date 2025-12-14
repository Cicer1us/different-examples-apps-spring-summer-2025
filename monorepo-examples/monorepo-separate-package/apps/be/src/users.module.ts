import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { TypeormDbConfigModule, UserEntity } from '@database-typeorm/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeormDbConfigModule, TypeOrmModule.forFeature([UserEntity])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
