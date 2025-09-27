import {
  Entity,
  Column,
  ObjectIdColumn,
  ObjectId,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { RoleEntity } from '@src/roles/entity/role.entity';

@Entity('permissions')
export class PermissionEntity {
  @ObjectIdColumn()
  @ApiProperty({ type: String, description: 'Unique permit ID' })
  _id: ObjectId;

  @Column()
  @ApiProperty({ description: 'Access route, e.g: /inventory' })
  access: string;

  @Column('simple-array')
  @ApiProperty({
    type: [String],
    description: 'Allowed methods, e.g: ["GET", "POST"]',
  })
  methods: string[];

  @ManyToMany(() => RoleEntity, (role) => role.permissions)
  @JoinTable()
  roles: RoleEntity[];

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  @ApiProperty({ type: Date })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  @ApiProperty({ type: Date })
  updatedAt: Date;
}
