import {
  Entity,
  Column,
  ObjectIdColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ObjectId,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { PermissionEntity } from '@src/permissions/entity/permission.entity';

@Entity('roles')
export class RoleEntity {
  @ObjectIdColumn()
  @ApiProperty({ type: String, description: 'Unique ID of the role' })
  _id: ObjectId;

  @Column({ unique: true })
  @ApiProperty({ type: String, description: 'Name of the role' })
  name: string;

  @Column({ nullable: true })
  @ApiProperty({
    required: false,
    type: String,
    description: 'Description of the role',
  })
  description?: string;

  @ManyToMany(() => PermissionEntity, (permission) => permission.roles)
  @JoinTable()
  permissions: PermissionEntity[];

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
