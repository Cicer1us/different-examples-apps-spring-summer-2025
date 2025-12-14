import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './entities/user.entity';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { StripeService } from './stripe.service';
import Stripe from 'stripe';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly stripeService: StripeService,
  ) {}

  getHello(): string {
    return new Date().toString();
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    const existingUser = await this.findUserByEmail(dto.email);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const customer = await this.stripeService.stripe.customers.create({
      email: dto.email,
    });

    const user = new this.userModel({
      ...dto,
      stripeCustomerId: customer.id,
    });
    return user.save();
  }

  async setupStripePaymentIntent(email: string) {
    const user = await this.findUserByEmail(email);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const stripeCustomerId = user.stripeCustomerId;

    const paymentIntent = await this.stripeService.stripe.setupIntents.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
    });

    return { client_secret: paymentIntent.client_secret };
  }

  async createStripePaymentIntentOffSession(
    email: string,
    paymentMethodId: string,
  ) {
    const user = await this.findUserByEmail(email);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const stripeCustomerId = user.stripeCustomerId;

    try {
      const paymentIntent =
        await this.stripeService.stripe.paymentIntents.create({
          amount: 100,
          currency: 'usd',
          automatic_payment_methods: { enabled: true },
          customer: stripeCustomerId,
          payment_method: paymentMethodId,
          return_url: 'http://localhost:5173/checkout',
          off_session: true,
          confirm: true,
        });

      if (paymentIntent.status === 'succeeded') {
        console.log('Payment successful!');
      } else if (paymentIntent.status === 'requires_action') {
        console.log('Payment requires user action:', paymentIntent.next_action);
      } else {
        console.error(
          'Payment failed or requires attention:',
          paymentIntent.status,
        );
      }

      return {
        client_secret: paymentIntent.client_secret,
      };
    } catch (err) {
      const code = err?.code ? err.code : 'Uknown code';

      console.log('Error code is: ', code);

      if (!err?.raw && !err?.raw?.payment_intent.id) return;

      const paymentIntentRetrieved =
        await this.stripeService.stripe.paymentIntents.retrieve(
          err.raw.payment_intent.id,
        );

      console.log('PI retrieved: ', paymentIntentRetrieved.id);
    }
  }

  async createStripePaymentIntentAndCustomerSession(email: string) {
    const user = await this.findUserByEmail(email);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const stripeCustomerId = user.stripeCustomerId;

    const paymentIntent = await this.stripeService.stripe.paymentIntents.create(
      {
        customer: stripeCustomerId,
        amount: 100,
        currency: 'usd',
        automatic_payment_methods: { enabled: true },
      },
    );

    const customerSession =
      await this.stripeService.stripe.customerSessions.create({
        customer: stripeCustomerId,
        components: {
          payment_element: {
            enabled: true,
            features: {
              payment_method_redisplay: 'enabled',
              payment_method_save: 'enabled',
              payment_method_save_usage: 'on_session',
              payment_method_remove: 'enabled',
            },
          },
        },
      });

    return {
      client_secret: paymentIntent.client_secret,
      customer_session_client_secret: customerSession.client_secret,
    };
  }

  async stripeWebhook(event: Stripe.Event) {
    const type = event.type;

    switch (type) {
      case 'payment_intent.succeeded':
        console.log('PaymentIntent was successful!');

        await this.handlePaymentIntentStatus(event, 'succeeded');

        break;
      case 'payment_intent.processing':
        console.log('Payment intent processing!');

        await this.handlePaymentIntentStatus(event, 'processing');

        break;

      case 'payment_intent.payment_failed':
        console.log('PaymentIntent failed!');

        await this.handlePaymentIntentStatus(event, 'failed');

        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return { received: true };
  }

  private async handlePaymentIntentStatus(event: Stripe.Event, status: string) {
    const data = event.data.object as Stripe.PaymentIntent;
    const customer = data.customer as string;

    const user = await this.userModel.findOne({
      stripeCustomerId: customer,
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.userModel.findOneAndUpdate(
      { _id: user._id },
      {
        stripePaymentIntentStatus: status,
      },
    );
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findUserPaymentMethods(email: string) {
    const user = await this.findUserByEmail(email);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    return this.stripeService.stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: 'card',
    });
  }

  async findAllUsers(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async updateUser(dto: UpdateUserDto): Promise<User | null> {
    return this.userModel.findOneAndUpdate(
      { email: dto.email },
      { ...dto },
      { new: true, useFindAndModify: false },
    );
  }

  async deleteUser(email: string): Promise<User | null> {
    return this.userModel.findOneAndDelete({ email }).exec();
  }
}
