import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { AppService } from './dogs.service';
import { CreateDogDto } from './dtos/create-dog.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('dogs')
@Controller()
export class DogsController {
  constructor(private readonly appService: AppService) {}

  @Get('dogs')
  getDogs() {
    return this.appService.findAllDogs();
  }

  @Post('dogs')
  createDog(@Body() dto: CreateDogDto) {
    return this.appService.createDog(dto);
  }

  @Delete('dogs/:id')
  removeDog(@Param('id') id: string) {
    return this.appService.removeDog(id);
  }
}
