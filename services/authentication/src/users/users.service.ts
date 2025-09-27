/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  BadRequestException,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { compare, hash } from 'bcryptjs';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { CreateUserDto } from './dto/create-user.dto';
import {
  generateResetPasswordCacheKey,
  generateVerificationCacheKey,
  RESET_PASSWORD_CODE_TTL,
  VERIFICATION_CODE_TTL,
} from '@src/common/cache/cache.utils';
import { VerifyCodeDto } from '@src/auth/dto/verify-code.dto';
import { logger } from '@sentry/core';
import { RequestVerificationCodeDto } from './dto/request-verification-code.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetNewPasswordDto } from './dto/reset-new-password.dto';
import { RoleEntity } from '../roles/entity/role.entity';
import { ObjectId } from 'mongodb';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { customAlphabet, nanoid } from 'nanoid';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class UsersService {
  private readonly notificationsUrl: string;

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.notificationsUrl = this.configService.get<string>(
      'NOTIFICATIONS_SERVICE_API_URL',
      'http://localhost:3001/api/v1',
    );
  }

  private generateVerificationCode(length: number = 6): string {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    const nanoid = customAlphabet(alphabet, length);

    return nanoid();
  }

  private generateChangePasswordCode(length: number = 32): string {
    return nanoid(length);
  }

  async createUser(newUserData: CreateUserDto): Promise<UserEntity> {
    const {
      email,
      password,
      phoneNumber,
      roleId,
      firstName,
      lastName,
      city,
      department,
    } = newUserData;

    const userExist = await this.userRepository.findOne({ where: { email } });
    if (userExist) {
      throw new BadRequestException('This email is already registered');
    }

    let assignedRoleId;
    if (roleId && typeof roleId === 'string' && roleId.trim().length === 24) {
      const role = await this.roleRepository.findOne({
        where: { _id: new ObjectId(roleId) },
      });

      if (!role) throw new BadRequestException('Role not found');
      assignedRoleId = role._id.toString();
    } else {
      const defaultRole = await this.roleRepository.findOne({
        where: { name: 'deliver' },
      });

      if (!defaultRole)
        throw new BadRequestException('No default driver role available');

      assignedRoleId = defaultRole._id.toString();
    }

    const hashedPassword = await hash(password, 10);

    const verificationCode = this.generateVerificationCode();
    await this.cacheManager.set(
      generateVerificationCacheKey(email),
      verificationCode,
      VERIFICATION_CODE_TTL,
    );

    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      phoneNumber,
      roleId: assignedRoleId,
      firstName,
      lastName,
      city,
      department,
    });

    try {
      this.httpService.post(
        `${this.notificationsUrl}/user/send-verification-code`,
        {
          email,
          code: verificationCode,
        },
      );
    } catch (error) {
      logger.error('Error sending verification code:', error);
    }

    return this.userRepository.save(user);
  }

  async requestVerificationCode(
    verificationData: RequestVerificationCodeDto,
  ): Promise<void> {
    const { email } = verificationData;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { isVerified } = user;
    if (isVerified) {
      throw new BadRequestException('User already verified');
    }

    const verificationCode = this.generateVerificationCode();
    await this.cacheManager.set(
      generateVerificationCacheKey(email),
      verificationCode,
      VERIFICATION_CODE_TTL,
    );

    try {
      await lastValueFrom(
        this.httpService.post(
          `${this.notificationsUrl}/user/send-verification-code`,
          {
            email,
            code: verificationCode,
          },
        ),
      );
    } catch (error) {
      logger.error('Error sending verification code:', error);
    }
  }

  async verifyUser(verificationData: VerifyCodeDto): Promise<UpdateResult> {
    const { email, code } = verificationData;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { isVerified } = user;
    if (isVerified) {
      throw new BadRequestException('User already verified');
    }

    const cachedCode = await this.cacheManager.get<string>(
      generateVerificationCacheKey(email),
    );

    if (!cachedCode) {
      throw new UnauthorizedException('No code found for this email');
    }

    if (cachedCode !== code) {
      throw new UnauthorizedException('Invalid verification code');
    }

    try {
      await this.cacheManager.del(generateVerificationCacheKey(email));
    } catch (error) {
      logger.error('Error deleting verification code from cache:', error);
    }

    return this.userRepository.update(user._id, {
      isVerified: true,
    });
  }

  async updatePassword(
    updatePasswordData: ChangePasswordDto,
  ): Promise<UpdateResult> {
    const { email, oldPassword, newPassword } = updatePasswordData;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { _id, password } = user;

    const passwordValid = await compare(oldPassword, password);
    if (!passwordValid) {
      throw new UnauthorizedException("The passwords doesn't match");
    }

    const hashedPassword = await hash(newPassword, 10);

    return this.userRepository.update(_id, {
      password: hashedPassword,
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { _id: new ObjectId(id) } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByPhoneNumber(phoneNumber: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { phoneNumber } });
  }

  async findByRoleName(roleName: string): Promise<UserEntity[]> {
    const role = await this.roleRepository.findOne({
      where: { name: roleName },
    });
    if (!role) {
      // Or handle as an empty array if a role not existing is not an error
      throw new NotFoundException(`Role with name '${roleName}' not found.`);
    }
    return this.userRepository.find({ where: { roleId: role._id.toString() } });
  }

  async requestPasswordResetCode(
    verificationData: RequestVerificationCodeDto,
  ): Promise<void> {
    const { email } = verificationData;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const resetPasswordCode = this.generateChangePasswordCode();
    await this.cacheManager.set(
      generateResetPasswordCacheKey(email),
      resetPasswordCode,
      RESET_PASSWORD_CODE_TTL,
    );

    try {
      await lastValueFrom(
        this.httpService.post(
          `${this.notificationsUrl}/user/send-reset-password-code`,
          {
            email,
            code: resetPasswordCode,
          },
        ),
      );
    } catch (error) {
      logger.error('Error sending verification code:', error);
    }
  }

  async updatePasswordDirectly(
    updatePasswordData: ResetNewPasswordDto,
  ): Promise<UpdateResult> {
    const { email, code, newPassword } = updatePasswordData;

    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { _id } = user;
    const resetPasswordCacheKey = generateResetPasswordCacheKey(email);

    const cachedCode = await this.cacheManager.get<string>(
      resetPasswordCacheKey,
    );

    if (!cachedCode) {
      throw new UnauthorizedException('No code found for this email');
    }

    if (cachedCode !== code) {
      throw new UnauthorizedException('Invalid code');
    }

    try {
      await this.cacheManager.del(resetPasswordCacheKey);
    } catch (error) {
      logger.error('Error deleting verification code from cache:', error);
    }

    const hashedPassword = await hash(newPassword, 10);

    return this.userRepository.update(_id, {
      password: hashedPassword,
    });
  }

  // TODO: Delete this method
  async getUserRoleByEmail(
    email: string,
  ): Promise<{ fullName: string; role: string }> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const roleId = user.roleId;
    const role = await this.roleRepository.findOne({
      where: { _id: new ObjectId(roleId) },
    });

    if (!role) {
      throw new NotFoundException('Role not found for this user');
    }

    return {
      fullName: `${user.firstName} ${user.lastName}`,
      role: RoleEntity.name,
    };
  }

  async findOne(id: string): Promise<UserEntity> {
    if (!ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID format');
    }
    const user = await this.userRepository.findOne({
      where: { _id: new ObjectId(id) as any },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findAll(): Promise<UserEntity[]> {
    return this.userRepository.find();
  }
}
