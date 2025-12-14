import { Body, Controller, Delete, Get, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUsersDto, UpdateUserDto } from './dto/users.dto';

@ApiTags('users')
@Controller()
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  create(@Body() user: CreateUsersDto) {
    return this.userService.create(user);
  }

  @Patch(':id')
  update(id: string, @Body() user: UpdateUserDto) {
    return this.userService.update(id, user);
  }

  @Delete(':id')
  remove(id: string) {
    return this.userService.remove(id);
  }
}
