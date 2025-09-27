import {
  Entity,
  Column,
  ObjectIdColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ObjectId,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('users')
export class UserEntity {
  @ObjectIdColumn()
  @ApiProperty({ type: String, description: 'Associated role ID' })
  _id: ObjectId;

  @Column()
  @ApiProperty({ type: String, description: 'First name of the user' })
  firstName: string;

  @Column()
  @ApiProperty({ type: String, description: 'Last name of the user' })
  lastName: string;

  @Column({ unique: true })
  @ApiProperty({ type: String, description: 'Email address of the user' })
  email: string;

  @Column()
  @ApiProperty({ type: String, description: 'Password of the user' })
  password: string;

  @Column()
  @ApiProperty({ type: String, description: 'Phone number of the user' })
  phoneNumber: string;

  @Column()
  @ApiProperty({ type: String, description: 'ID of the associated role' })
  roleId: string;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'City of the user',
    required: false,
  })
  city?: string;

  @Column({ nullable: true })
  @ApiProperty({
    type: String,
    description: 'Department of the user',
    required: false,
  })
  department?: string;

  @Column({
    type: 'bool',
    nullable: false,
    default: () => false,
  })
  @ApiProperty({ default: false })
  isVerified: boolean = false;

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
  })
  @ApiProperty({ default: true })
  enabled: boolean = true;

  @CreateDateColumn({
    type: 'timestamp with local time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp with local time zone',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
