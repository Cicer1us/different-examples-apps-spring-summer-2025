import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
})
export class User {
  @Prop()
  email: string;

  @Prop({ nullable: true })
  stripeCustomerId: string;

  @Prop({ nullable: true })
  stripePaymentIntentStatus: 'succeeded' | 'processing' | 'failed';
}

export const UserSchema = SchemaFactory.createForClass(User);
