import { ConflictException, Injectable } from '@nestjs/common';
import { RegisterUserDto } from './dto/registerUser.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}
  async createUser(registerUserDto: RegisterUserDto) {
    try {
      const { fname, lname, email, password } = registerUserDto;
      return await this.userModel.create({
        fname,
        lname,
        email,
        password,
      });
    } catch (error: unknown) {
      const typedError = error as {
        code?: number;
        keyPattern: any;
        keyValue: any;
      };
      const DUPLICATE_KEY_CODE = 11000;
      if (typedError.code === DUPLICATE_KEY_CODE) {
        let errorMsg = '';
        for (const key in typedError.keyPattern) {
          if (typedError.keyPattern[key] === 1) {
            errorMsg += `${key} with value ${typedError.keyValue[key]} is already taken.`;
          }
        }
        throw new ConflictException(errorMsg);
      }
      throw error;
    }
  }

  async findUserByEmail(email: string) {
    return this.userModel.findOne({ email }).exec();
  }

  async getUserById(id: string) {
    const user = await this.userModel.findById(id).exec();
    return user;
  }
}
