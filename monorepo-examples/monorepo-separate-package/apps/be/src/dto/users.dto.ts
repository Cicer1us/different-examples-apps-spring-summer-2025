import { PartialType } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateUsersDto {
  @IsString()
  username: string;

  @IsString()
  email: string;

  @IsString()
  password: string;

  constructor(partial: Partial<CreateUsersDto>) {
    Object.assign(this, partial);
  }
}

export class UpdateUserDto extends PartialType(CreateUsersDto) {
  constructor(partial: Partial<UpdateUserDto>) {
    super();
    Object.assign(this, partial);
  }
}
