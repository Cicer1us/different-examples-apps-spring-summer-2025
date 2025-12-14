import { UserEntity } from '@database-typeorm/config';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsersDto, UpdateUserDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntity>,
  ) {}

  findAll(): Promise<UserEntity[]> {
    return this.usersRepository.find();
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOneBy({ id });

    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }

    return user;
  }

  create(user: CreateUsersDto) {
    const newUser = this.usersRepository.create(user);
    return this.usersRepository.save(newUser);
  }

  update(id: string, user: UpdateUserDto) {
    return this.usersRepository.update(id, user);
  }

  remove(id: string) {
    return this.usersRepository.delete(id);
  }
}
