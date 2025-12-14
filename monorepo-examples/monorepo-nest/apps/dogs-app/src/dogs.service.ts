import { Dog } from '@app/mongo-models';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class AppService {
  constructor(@InjectModel(Dog.name) private dogModel: Model<Dog>) {}

  findAllDogs(): Promise<Dog[]> {
    return this.dogModel.find().exec();
  }

  createDog(dogData: Partial<Dog>): Promise<Dog> {
    const newDog = new this.dogModel(dogData);
    return newDog.save();
  }

  async removeDog(id: string) {
    return (await this.dogModel.findByIdAndDelete(id).exec())?.toObject();
  }
}
