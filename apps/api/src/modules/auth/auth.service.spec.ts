import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;

  const mockUser = {
    id: 'user-1',
    firstName: 'Max',
    lastName: 'Müller',
    email: 'admin@serviceops.de',
    passwordHash: '',
    role: 'admin',
    phone: '+49 170 1234567',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeAll(async () => {
    mockUser.passwordHash = await bcrypt.hash('password123', 10);
  });

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
      },
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('mock-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return access token on valid login', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);
    const result = await service.login('admin@serviceops.de', 'password123');
    expect(result.accessToken).toBe('mock-token');
    expect(result.user.email).toBe('admin@serviceops.de');
  });

  it('should throw on invalid email', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login('bad@email.de', 'password123')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw on wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);
    await expect(service.login('admin@serviceops.de', 'wrongpassword')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw for inactive user', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...mockUser, isActive: false });
    await expect(service.login('admin@serviceops.de', 'password123')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
