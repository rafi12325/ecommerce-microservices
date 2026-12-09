import { Exclude, Expose, plainToInstance } from 'class-transformer';
import { User, UserRole } from '../entities/user.entity';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  role: UserRole;

  @Expose()
  createdAt: Date;

  // Password tidak pernah dikirim ke client.
  @Exclude()
  password?: string;

  static fromEntity(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  }
}
