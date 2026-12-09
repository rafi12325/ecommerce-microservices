import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserResponseDto;
}

/**
 * UsersService
 * Penyimpanan data in-memory (array) agar studi kasus tidak bergantung pada database.
 * Data akan hilang setiap service di-restart.
 */
@Injectable()
export class UsersService {
  private readonly users: User[] = [];
  private nextId = 1;

  constructor() {
    this.seed();
  }

  findAll(): UserResponseDto[] {
    return this.users.map((user) => UserResponseDto.fromEntity(user));
  }

  findOne(id: number): UserResponseDto {
    return UserResponseDto.fromEntity(this.findEntityOrFail(id));
  }

  create(createUserDto: CreateUserDto): UserResponseDto {
    const email = this.normalizeEmail(createUserDto.email);

    // Validasi email unik -> 409 Conflict.
    if (this.findByEmail(email)) {
      throw new ConflictException(`Email ${email} sudah terdaftar`);
    }

    const user = new User({
      id: this.nextId++,
      name: createUserDto.name,
      email,
      password: createUserDto.password,
      role: createUserDto.role ?? 'user',
      createdAt: new Date(),
    });

    this.users.push(user);
    return UserResponseDto.fromEntity(user);
  }

  update(id: number, updateUserDto: UpdateUserDto): UserResponseDto {
    const user = this.findEntityOrFail(id);

    if (updateUserDto.email) {
      const email = this.normalizeEmail(updateUserDto.email);
      const owner = this.findByEmail(email);

      if (owner && owner.id !== id) {
        throw new ConflictException(`Email ${email} sudah digunakan user lain`);
      }

      user.email = email;
    }

    if (updateUserDto.name !== undefined) {
      user.name = updateUserDto.name;
    }
    if (updateUserDto.password !== undefined) {
      user.password = updateUserDto.password;
    }
    if (updateUserDto.role !== undefined) {
      user.role = updateUserDto.role;
    }

    return UserResponseDto.fromEntity(user);
  }

  remove(id: number): void {
    const index = this.users.findIndex((user) => user.id === id);

    if (index === -1) {
      throw new NotFoundException(`User dengan id ${id} tidak ditemukan`);
    }

    this.users.splice(index, 1);
  }

  login(loginDto: LoginDto): LoginResult {
    const user = this.findByEmail(this.normalizeEmail(loginDto.email));

    if (!user || user.password !== loginDto.password) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return {
      accessToken: this.generateSimulatedToken(user),
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: UserResponseDto.fromEntity(user),
    };
  }

  private findEntityOrFail(id: number): User {
    const user = this.users.find((item) => item.id === id);

    if (!user) {
      throw new NotFoundException(`User dengan id ${id} tidak ditemukan`);
    }

    return user;
  }

  private findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  /** Token simulasi (bukan JWT bertanda tangan) agar studi kasus tetap sederhana. */
  private generateSimulatedToken(user: User): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        role: user.role,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString('base64url');

    return `${header}.${payload}.simulated-signature`;
  }

  /** Data awal supaya endpoint bisa langsung dicoba tanpa registrasi manual. */
  private seed(): void {
    const now = Date.now();

    this.users.push(
      new User({
        id: this.nextId++,
        name: 'Admin Toko',
        email: 'admin@shop.test',
        password: 'admin12345',
        role: 'admin',
        createdAt: new Date(now - 86_400_000),
      }),
      new User({
        id: this.nextId++,
        name: 'Budi Santoso',
        email: 'budi@shop.test',
        password: 'budi12345',
        role: 'user',
        createdAt: new Date(now - 3_600_000),
      }),
      new User({
        id: this.nextId++,
        name: 'Siti Aminah',
        email: 'siti@shop.test',
        password: 'siti12345',
        role: 'user',
        createdAt: new Date(now),
      }),
    );
  }
}
