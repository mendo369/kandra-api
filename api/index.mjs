// dist-esm/serverless.js
import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";

// dist-esm/app.module.js
import { Module as Module8 } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

// dist-esm/app.controller.js
import { Controller, Get } from "@nestjs/common";

// dist-esm/app.service.js
import { Injectable } from "@nestjs/common";
var __decorate = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AppService = class AppService2 {
  getHello() {
    return "Connection Successful!";
  }
};
AppService = __decorate([
  Injectable()
], AppService);

// dist-esm/app.controller.js
var __decorate2 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AppController = class AppController2 {
  appService;
  constructor(appService) {
    this.appService = appService;
  }
  getHello() {
    return this.appService.getHello();
  }
};
__decorate2([
  Get(),
  __metadata("design:type", Function),
  __metadata("design:paramtypes", []),
  __metadata("design:returntype", String)
], AppController.prototype, "getHello", null);
AppController = __decorate2([
  Controller(),
  __metadata("design:paramtypes", [AppService])
], AppController);

// dist-esm/modules/audit/audit.module.js
import { Global, Module } from "@nestjs/common";

// dist-esm/modules/audit/audit.controller.js
import { Controller as Controller2, Get as Get2, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { AuditActionType, BoardRole } from "@prisma/client";

// dist-esm/common/decorators/board-roles.decorator.js
import { SetMetadata } from "@nestjs/common";
var BOARD_ROLES_KEY = "board_roles";
var BoardRoles = (...roles) => SetMetadata(BOARD_ROLES_KEY, roles);

// dist-esm/common/guards/board-role.guard.js
import { ForbiddenException, Injectable as Injectable3 } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

// dist-esm/prisma/prisma.service.js
import { Injectable as Injectable2 } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
var __decorate3 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PrismaService = class PrismaService2 extends PrismaClient {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
};
PrismaService = __decorate3([
  Injectable2()
], PrismaService);

// dist-esm/common/guards/board-role.guard.js
var __decorate4 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata2 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BoardRoleGuard = class BoardRoleGuard2 {
  reflector;
  prisma;
  constructor(reflector, prisma) {
    this.reflector = reflector;
    this.prisma = prisma;
  }
  async canActivate(context) {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const boardId = request.params?.boardId;
    if (!user || !boardId) {
      throw new ForbiddenException("Acceso denegado al tablero");
    }
    const membership = await this.prisma.boardMember.findUnique({
      where: {
        boardId_userId: { boardId, userId: user.id }
      },
      select: { role: true }
    });
    if (!membership) {
      throw new ForbiddenException("No perteneces a este tablero");
    }
    const requiredRoles = this.reflector.getAllAndOverride(BOARD_ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (requiredRoles?.length && !requiredRoles.includes(membership.role)) {
      throw new ForbiddenException(`Tu rol (${membership.role}) no tiene permisos para esta acci\xF3n`);
    }
    request.boardRole = membership.role;
    return true;
  }
};
BoardRoleGuard = __decorate4([
  Injectable3(),
  __metadata2("design:paramtypes", [
    Reflector,
    PrismaService
  ])
], BoardRoleGuard);

// dist-esm/common/guards/jwt-auth.guard.js
import { Injectable as Injectable4 } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
var __decorate5 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var JwtAuthGuard = class JwtAuthGuard2 extends AuthGuard("jwt") {
};
JwtAuthGuard = __decorate5([
  Injectable4()
], JwtAuthGuard);

// dist-esm/modules/audit/audit.service.js
import { Injectable as Injectable5 } from "@nestjs/common";
var __decorate6 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata3 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuditService = class AuditService2 {
  prisma;
  constructor(prisma) {
    this.prisma = prisma;
  }
  async log(input) {
    return this.prisma.auditLog.create({
      data: {
        boardId: input.boardId,
        actorId: input.actorId,
        actionType: input.actionType,
        summary: input.summary
      }
    });
  }
  async findByBoard(boardId, filters) {
    return this.prisma.auditLog.findMany({
      where: {
        boardId,
        ...filters?.actionType ? { actionType: filters.actionType } : {},
        ...filters?.q ? { summary: { contains: filters.q.trim(), mode: "insensitive" } } : {}
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        actor: {
          select: { id: true, fullName: true, email: true }
        }
      }
    });
  }
};
AuditService = __decorate6([
  Injectable5(),
  __metadata3("design:paramtypes", [PrismaService])
], AuditService);

// dist-esm/modules/audit/audit.controller.js
var __decorate7 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata4 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var AuditController = class AuditController2 {
  auditService;
  constructor(auditService) {
    this.auditService = auditService;
  }
  findAll(boardId, actionType, q) {
    return this.auditService.findByBoard(boardId, { actionType, q });
  }
};
__decorate7([
  Get2(),
  ApiQuery({ name: "actionType", required: false, enum: AuditActionType }),
  ApiQuery({ name: "q", required: false, type: String }),
  BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER),
  __param(0, Param("boardId")),
  __param(1, Query("actionType")),
  __param(2, Query("q")),
  __metadata4("design:type", Function),
  __metadata4("design:paramtypes", [String, String, String]),
  __metadata4("design:returntype", void 0)
], AuditController.prototype, "findAll", null);
AuditController = __decorate7([
  ApiTags("Audit"),
  ApiBearerAuth("JWT-auth"),
  Controller2("boards/:boardId/audit"),
  UseGuards(JwtAuthGuard, BoardRoleGuard),
  __metadata4("design:paramtypes", [AuditService])
], AuditController);

// dist-esm/modules/audit/audit.module.js
var __decorate8 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AuditModule = class AuditModule2 {
};
AuditModule = __decorate8([
  Global(),
  Module({
    controllers: [AuditController],
    providers: [AuditService],
    exports: [AuditService]
  })
], AuditModule);

// dist-esm/modules/auth/auth.module.js
import { Module as Module2 } from "@nestjs/common";
import { ConfigService as ConfigService2 } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";

// dist-esm/modules/auth/auth.controller.js
import { Body, Controller as Controller3, Get as Get3, HttpCode, HttpStatus, Post, UseGuards as UseGuards2 } from "@nestjs/common";
import { ApiBearerAuth as ApiBearerAuth2, ApiTags as ApiTags2 } from "@nestjs/swagger";

// dist-esm/common/decorators/current-user.decorator.js
import { createParamDecorator } from "@nestjs/common";
var CurrentUser = createParamDecorator((_data, ctx) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});

// dist-esm/modules/auth/auth.service.js
import { ConflictException, Injectable as Injectable6, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
var __decorate9 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata5 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService = class AuthService2 {
  prisma;
  jwtService;
  constructor(prisma, jwtService) {
    this.prisma = prisma;
    this.jwtService = jwtService;
  }
  async register(dto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("Ya existe una cuenta con ese correo");
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        passwordHash
      },
      select: { id: true, fullName: true, email: true, createdAt: true }
    });
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email
    });
    return { user, accessToken };
  }
  async login(dto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException("Credenciales inv\xE1lidas");
    }
    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException("Credenciales inv\xE1lidas");
    }
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email
    });
    return {
      user: { id: user.id, fullName: user.fullName, email: user.email },
      accessToken
    };
  }
};
AuthService = __decorate9([
  Injectable6(),
  __metadata5("design:paramtypes", [
    PrismaService,
    JwtService
  ])
], AuthService);

// dist-esm/modules/auth/dto/login.dto.js
import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";
var __decorate10 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata6 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var LoginDto = class {
  email;
  password;
};
__decorate10([
  ApiProperty({ example: "luis@univalle.edu.co" }),
  IsEmail(),
  __metadata6("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate10([
  ApiProperty({ example: "Password123!" }),
  IsString(),
  MinLength(1),
  __metadata6("design:type", String)
], LoginDto.prototype, "password", void 0);

// dist-esm/modules/auth/dto/register.dto.js
import { ApiProperty as ApiProperty2 } from "@nestjs/swagger";
import { IsEmail as IsEmail2, IsString as IsString2, MaxLength, MinLength as MinLength2 } from "class-validator";
var __decorate11 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata7 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RegisterDto = class {
  fullName;
  email;
  password;
};
__decorate11([
  ApiProperty2({ example: "Luis Mendoza", minLength: 2, maxLength: 100 }),
  IsString2(),
  MinLength2(2),
  MaxLength(100),
  __metadata7("design:type", String)
], RegisterDto.prototype, "fullName", void 0);
__decorate11([
  ApiProperty2({ example: "luis@univalle.edu.co" }),
  IsEmail2(),
  __metadata7("design:type", String)
], RegisterDto.prototype, "email", void 0);
__decorate11([
  ApiProperty2({ example: "Password123!", minLength: 8, maxLength: 72 }),
  IsString2(),
  MinLength2(8),
  MaxLength(72),
  __metadata7("design:type", String)
], RegisterDto.prototype, "password", void 0);

// dist-esm/modules/auth/auth.controller.js
var __decorate12 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata8 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param2 = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var AuthController = class AuthController2 {
  authService;
  constructor(authService) {
    this.authService = authService;
  }
  register(dto) {
    return this.authService.register(dto);
  }
  login(dto) {
    return this.authService.login(dto);
  }
  me(user) {
    return user;
  }
  logout() {
    return { message: "Sesi\xF3n cerrada correctamente" };
  }
};
__decorate12([
  Post("register"),
  __param2(0, Body()),
  __metadata8("design:type", Function),
  __metadata8("design:paramtypes", [RegisterDto]),
  __metadata8("design:returntype", void 0)
], AuthController.prototype, "register", null);
__decorate12([
  Post("login"),
  HttpCode(HttpStatus.OK),
  __param2(0, Body()),
  __metadata8("design:type", Function),
  __metadata8("design:paramtypes", [LoginDto]),
  __metadata8("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate12([
  Get3("me"),
  ApiBearerAuth2("JWT-auth"),
  UseGuards2(JwtAuthGuard),
  __param2(0, CurrentUser()),
  __metadata8("design:type", Function),
  __metadata8("design:paramtypes", [Object]),
  __metadata8("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate12([
  Post("logout"),
  ApiBearerAuth2("JWT-auth"),
  UseGuards2(JwtAuthGuard),
  HttpCode(HttpStatus.OK),
  __metadata8("design:type", Function),
  __metadata8("design:paramtypes", []),
  __metadata8("design:returntype", void 0)
], AuthController.prototype, "logout", null);
AuthController = __decorate12([
  ApiTags2("Auth"),
  Controller3("auth"),
  __metadata8("design:paramtypes", [AuthService])
], AuthController);

// dist-esm/modules/auth/strategies/jwt.strategy.js
import { Injectable as Injectable7, UnauthorizedException as UnauthorizedException2 } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
var __decorate13 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata9 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var JwtStrategy = class JwtStrategy2 extends PassportStrategy(Strategy) {
  prisma;
  constructor(configService, prisma) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow("JWT_SECRET")
    });
    this.prisma = prisma;
  }
  async validate(payload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, fullName: true }
    });
    if (!user) {
      throw new UnauthorizedException2("Sesi\xF3n no v\xE1lida");
    }
    return user;
  }
};
JwtStrategy = __decorate13([
  Injectable7(),
  __metadata9("design:paramtypes", [
    ConfigService,
    PrismaService
  ])
], JwtStrategy);

// dist-esm/modules/auth/auth.module.js
var __decorate14 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AuthModule = class AuthModule2 {
};
AuthModule = __decorate14([
  Module2({
    imports: [
      PassportModule,
      JwtModule.registerAsync({
        inject: [ConfigService2],
        useFactory: (config) => ({
          secret: config.getOrThrow("JWT_SECRET"),
          signOptions: { expiresIn: "1d" }
        })
      })
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy]
  })
], AuthModule);

// dist-esm/modules/boards/boards.module.js
import { Module as Module3 } from "@nestjs/common";

// dist-esm/modules/boards/boards.controller.js
import { Body as Body2, Controller as Controller4, Delete, Get as Get4, Param as Param2, Patch, Post as Post2, Query as Query2, UseGuards as UseGuards3 } from "@nestjs/common";
import { ApiBearerAuth as ApiBearerAuth3, ApiQuery as ApiQuery2, ApiTags as ApiTags3 } from "@nestjs/swagger";
import { BoardRole as BoardRole3 } from "@prisma/client";

// dist-esm/modules/boards/boards.service.js
import { ConflictException as ConflictException2, Injectable as Injectable8, NotFoundException } from "@nestjs/common";
import { AuditActionType as AuditActionType2, BoardRole as BoardRole2 } from "@prisma/client";
var __decorate15 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata10 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BoardsService = class BoardsService2 {
  prisma;
  audit;
  constructor(prisma, audit) {
    this.prisma = prisma;
    this.audit = audit;
  }
  async findAllForUser(userId, archived) {
    const memberships = await this.prisma.boardMember.findMany({
      where: {
        userId,
        board: { archived }
      },
      include: {
        board: {
          include: {
            _count: {
              select: {
                members: true,
                lists: { where: { archived: false } }
              }
            }
          }
        }
      },
      orderBy: { board: { updatedAt: "desc" } }
    });
    return memberships.map((m) => ({
      ...m.board,
      myRole: m.role
    }));
  }
  async create(userId, dto) {
    const board = await this.prisma.board.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() ?? "",
        members: {
          create: { userId, role: BoardRole2.ADMIN }
        },
        lists: {
          create: [
            { title: "Por hacer", position: 0 },
            { title: "En progreso", position: 1, wipLimit: 3 },
            { title: "Hecho", position: 2 }
          ]
        },
        labels: {
          create: [
            { name: "Frontend", color: "blue" },
            { name: "Backend", color: "emerald" },
            { name: "Base de datos", color: "amber" },
            { name: "Urgente", color: "rose" }
          ]
        }
      },
      include: {
        _count: { select: { members: true, lists: true } }
      }
    });
    await this.audit.log({
      boardId: board.id,
      actorId: userId,
      actionType: AuditActionType2.BOARD,
      summary: `Cre\xF3 el tablero "${board.name}".`
    });
    return { ...board, myRole: BoardRole2.ADMIN };
  }
  async findOne(boardId, userId) {
    const board = await this.prisma.board.findUnique({
      where: { id: boardId },
      include: {
        labels: true,
        members: {
          include: {
            user: { select: { id: true, fullName: true, email: true } }
          },
          orderBy: { joinedAt: "asc" }
        },
        lists: {
          where: { archived: false },
          orderBy: { position: "asc" },
          include: {
            cards: {
              orderBy: { position: "asc" },
              include: {
                assignees: {
                  include: {
                    user: { select: { id: true, fullName: true, email: true } }
                  }
                },
                labels: { include: { label: true } },
                checklist: { orderBy: { position: "asc" } },
                _count: { select: { comments: true } }
              }
            }
          }
        }
      }
    });
    if (!board) {
      throw new NotFoundException("Tablero no encontrado");
    }
    const myMembership = board.members.find((m) => m.userId === userId);
    return {
      ...board,
      myRole: myMembership?.role ?? null
    };
  }
  async update(boardId, userId, dto) {
    const updated = await this.prisma.board.update({
      where: { id: boardId },
      data: {
        ...dto.name !== void 0 ? { name: dto.name.trim() } : {},
        ...dto.description !== void 0 ? { description: dto.description.trim() } : {}
      }
    });
    await this.audit.log({
      boardId,
      actorId: userId,
      actionType: AuditActionType2.BOARD,
      summary: `Actualiz\xF3 el tablero "${updated.name}".`
    });
    return updated;
  }
  async setArchived(boardId, userId, archived) {
    const updated = await this.prisma.board.update({
      where: { id: boardId },
      data: { archived }
    });
    await this.audit.log({
      boardId,
      actorId: userId,
      actionType: AuditActionType2.BOARD,
      summary: archived ? `Archiv\xF3 el tablero "${updated.name}".` : `Restaur\xF3 el tablero "${updated.name}".`
    });
    return updated;
  }
  async createLabel(boardId, dto) {
    const name = dto.name.trim();
    const existing = await this.prisma.label.findUnique({
      where: { boardId_name: { boardId, name } }
    });
    if (existing) {
      throw new ConflictException2("Ya existe una etiqueta con ese nombre");
    }
    return this.prisma.label.create({
      data: { boardId, name, color: dto.color.trim() }
    });
  }
  async removeLabel(boardId, labelId) {
    const label = await this.prisma.label.findFirst({
      where: { id: labelId, boardId }
    });
    if (!label) {
      throw new NotFoundException("Etiqueta no encontrada en este tablero");
    }
    await this.prisma.label.delete({ where: { id: labelId } });
    return { message: "Etiqueta eliminada" };
  }
};
BoardsService = __decorate15([
  Injectable8(),
  __metadata10("design:paramtypes", [
    PrismaService,
    AuditService
  ])
], BoardsService);

// dist-esm/modules/boards/dto/create-board.dto.js
import { ApiProperty as ApiProperty3, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString as IsString3, MaxLength as MaxLength2, MinLength as MinLength3 } from "class-validator";
var __decorate16 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata11 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CreateBoardDto = class {
  name;
  description;
};
__decorate16([
  ApiProperty3({ example: "Proyecto Desarrollo de Software 1" }),
  IsString3(),
  MinLength3(2),
  MaxLength2(120),
  __metadata11("design:type", String)
], CreateBoardDto.prototype, "name", void 0);
__decorate16([
  ApiPropertyOptional({ example: "Tablero Kanban del sprint final" }),
  IsOptional(),
  IsString3(),
  MaxLength2(300),
  __metadata11("design:type", String)
], CreateBoardDto.prototype, "description", void 0);

// dist-esm/modules/boards/dto/update-board.dto.js
import { ApiProperty as ApiProperty4, ApiPropertyOptional as ApiPropertyOptional2 } from "@nestjs/swagger";
import { IsBoolean, IsOptional as IsOptional2, IsString as IsString4, MaxLength as MaxLength3, MinLength as MinLength4 } from "class-validator";
var __decorate17 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata12 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var UpdateBoardDto = class {
  name;
  description;
};
__decorate17([
  ApiPropertyOptional2({ example: "Tablero Renombrado" }),
  IsOptional2(),
  IsString4(),
  MinLength4(2),
  MaxLength3(120),
  __metadata12("design:type", String)
], UpdateBoardDto.prototype, "name", void 0);
__decorate17([
  ApiPropertyOptional2({ example: "Nueva descripci\xF3n del tablero" }),
  IsOptional2(),
  IsString4(),
  MaxLength3(300),
  __metadata12("design:type", String)
], UpdateBoardDto.prototype, "description", void 0);
var ArchiveBoardDto = class {
  archived;
};
__decorate17([
  ApiProperty4({ example: true }),
  IsBoolean(),
  __metadata12("design:type", Boolean)
], ArchiveBoardDto.prototype, "archived", void 0);
var CreateLabelDto = class {
  name;
  color;
};
__decorate17([
  ApiProperty4({ example: "QA" }),
  IsString4(),
  MinLength4(1),
  MaxLength3(40),
  __metadata12("design:type", String)
], CreateLabelDto.prototype, "name", void 0);
__decorate17([
  ApiProperty4({ example: "blue" }),
  IsString4(),
  MinLength4(2),
  MaxLength3(20),
  __metadata12("design:type", String)
], CreateLabelDto.prototype, "color", void 0);

// dist-esm/modules/boards/boards.controller.js
var __decorate18 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata13 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param3 = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var BoardsController = class BoardsController2 {
  boardsService;
  constructor(boardsService) {
    this.boardsService = boardsService;
  }
  findAll(user, archived) {
    return this.boardsService.findAllForUser(user.id, archived === "true");
  }
  create(user, dto) {
    return this.boardsService.create(user.id, dto);
  }
  findOne(boardId, user) {
    return this.boardsService.findOne(boardId, user.id);
  }
  update(boardId, user, dto) {
    return this.boardsService.update(boardId, user.id, dto);
  }
  archive(boardId, user, dto) {
    return this.boardsService.setArchived(boardId, user.id, dto.archived);
  }
  createLabel(boardId, dto) {
    return this.boardsService.createLabel(boardId, dto);
  }
  removeLabel(boardId, labelId) {
    return this.boardsService.removeLabel(boardId, labelId);
  }
};
__decorate18([
  Get4(),
  ApiQuery2({ name: "archived", required: false, type: Boolean }),
  __param3(0, CurrentUser()),
  __param3(1, Query2("archived")),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [Object, String]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "findAll", null);
__decorate18([
  Post2(),
  __param3(0, CurrentUser()),
  __param3(1, Body2()),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [Object, CreateBoardDto]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "create", null);
__decorate18([
  Get4(":boardId"),
  UseGuards3(BoardRoleGuard),
  BoardRoles(BoardRole3.ADMIN, BoardRole3.MEMBER, BoardRole3.OBSERVER),
  __param3(0, Param2("boardId")),
  __param3(1, CurrentUser()),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [String, Object]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "findOne", null);
__decorate18([
  Patch(":boardId"),
  UseGuards3(BoardRoleGuard),
  BoardRoles(BoardRole3.ADMIN),
  __param3(0, Param2("boardId")),
  __param3(1, CurrentUser()),
  __param3(2, Body2()),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [String, Object, UpdateBoardDto]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "update", null);
__decorate18([
  Patch(":boardId/archive"),
  UseGuards3(BoardRoleGuard),
  BoardRoles(BoardRole3.ADMIN),
  __param3(0, Param2("boardId")),
  __param3(1, CurrentUser()),
  __param3(2, Body2()),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [String, Object, ArchiveBoardDto]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "archive", null);
__decorate18([
  Post2(":boardId/labels"),
  UseGuards3(BoardRoleGuard),
  BoardRoles(BoardRole3.ADMIN),
  __param3(0, Param2("boardId")),
  __param3(1, Body2()),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [String, CreateLabelDto]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "createLabel", null);
__decorate18([
  Delete(":boardId/labels/:labelId"),
  UseGuards3(BoardRoleGuard),
  BoardRoles(BoardRole3.ADMIN),
  __param3(0, Param2("boardId")),
  __param3(1, Param2("labelId")),
  __metadata13("design:type", Function),
  __metadata13("design:paramtypes", [String, String]),
  __metadata13("design:returntype", void 0)
], BoardsController.prototype, "removeLabel", null);
BoardsController = __decorate18([
  ApiTags3("Boards"),
  ApiBearerAuth3("JWT-auth"),
  Controller4("boards"),
  UseGuards3(JwtAuthGuard),
  __metadata13("design:paramtypes", [BoardsService])
], BoardsController);

// dist-esm/modules/boards/boards.module.js
var __decorate19 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var BoardsModule = class BoardsModule2 {
};
BoardsModule = __decorate19([
  Module3({
    controllers: [BoardsController],
    providers: [BoardsService]
  })
], BoardsModule);

// dist-esm/modules/cards/cards.module.js
import { Module as Module4 } from "@nestjs/common";

// dist-esm/modules/cards/cards.controller.js
import { Body as Body3, Controller as Controller5, Delete as Delete2, Get as Get5, Param as Param3, Patch as Patch2, Post as Post3, Query as Query3, UseGuards as UseGuards4 } from "@nestjs/common";
import { ApiBearerAuth as ApiBearerAuth4, ApiQuery as ApiQuery3, ApiTags as ApiTags4 } from "@nestjs/swagger";
import { BoardRole as BoardRole5 } from "@prisma/client";

// dist-esm/modules/cards/cards.service.js
import { BadRequestException, ConflictException as ConflictException3, ForbiddenException as ForbiddenException2, Injectable as Injectable9, NotFoundException as NotFoundException2 } from "@nestjs/common";
import { AuditActionType as AuditActionType3, BoardRole as BoardRole4 } from "@prisma/client";
var __decorate20 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata14 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CARD_INCLUDE = {
  assignees: {
    include: {
      user: { select: { id: true, fullName: true, email: true } }
    }
  },
  labels: { include: { label: true } },
  checklist: { orderBy: { position: "asc" } },
  comments: {
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: { id: true, fullName: true, email: true } }
    }
  }
};
var CardsService = class CardsService2 {
  prisma;
  audit;
  constructor(prisma, audit) {
    this.prisma = prisma;
    this.audit = audit;
  }
  async findAll(boardId, filters) {
    const where = {
      list: { boardId, archived: false }
    };
    const q = filters.q?.trim();
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } }
      ];
    }
    if (filters.assigneeId) {
      where.assignees = { some: { userId: filters.assigneeId } };
    }
    if (filters.labelId) {
      where.labels = { some: { labelId: filters.labelId } };
    }
    if (filters.due === "none") {
      where.dueDate = null;
    } else if (filters.due === "overdue" || filters.due === "upcoming") {
      const startOfToday = /* @__PURE__ */ new Date();
      startOfToday.setHours(0, 0, 0, 0);
      where.dueDate = filters.due === "overdue" ? { lt: startOfToday } : { gte: startOfToday };
    }
    return this.prisma.card.findMany({
      where,
      orderBy: [{ list: { position: "asc" } }, { position: "asc" }],
      include: CARD_INCLUDE
    });
  }
  async findOne(boardId, cardId) {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } },
      include: CARD_INCLUDE
    });
    if (!card) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    return card;
  }
  async create(boardId, actorId, dto) {
    const list = await this.prisma.list.findFirst({
      where: { id: dto.listId, boardId, archived: false },
      include: { _count: { select: { cards: true } } }
    });
    if (!list) {
      throw new NotFoundException2("Lista destino no encontrada en este tablero");
    }
    if (list.wipLimit !== null && list._count.cards >= list.wipLimit) {
      throw new ConflictException3(`La lista "${list.title}" alcanz\xF3 su l\xEDmite WIP (${list.wipLimit}/${list.wipLimit})`);
    }
    const card = await this.prisma.card.create({
      data: {
        listId: list.id,
        title: dto.title.trim(),
        description: dto.description?.trim() ?? "",
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        position: list._count.cards
      },
      include: CARD_INCLUDE
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Cre\xF3 la tarjeta "${card.title}" en "${list.title}".`
    });
    return card;
  }
  async update(boardId, cardId, actorId, dto) {
    const current = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } }
    });
    if (!current) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    if (dto.assigneeIds !== void 0 && dto.assigneeIds.length > 0) {
      const validMembers = await this.prisma.boardMember.count({
        where: { boardId, userId: { in: dto.assigneeIds } }
      });
      if (validMembers !== dto.assigneeIds.length) {
        throw new BadRequestException("Uno o m\xE1s responsables no pertenecen a este tablero");
      }
    }
    if (dto.labelIds !== void 0 && dto.labelIds.length > 0) {
      const validLabels = await this.prisma.label.count({
        where: { boardId, id: { in: dto.labelIds } }
      });
      if (validLabels !== dto.labelIds.length) {
        throw new BadRequestException("Una o m\xE1s etiquetas no pertenecen a este tablero");
      }
    }
    const updated = await this.prisma.card.update({
      where: { id: cardId },
      data: {
        ...dto.title !== void 0 ? { title: dto.title.trim() } : {},
        ...dto.description !== void 0 ? { description: dto.description.trim() } : {},
        ...dto.dueDate !== void 0 ? { dueDate: dto.dueDate ? new Date(dto.dueDate) : null } : {},
        ...dto.assigneeIds !== void 0 ? {
          assignees: {
            deleteMany: {},
            create: dto.assigneeIds.map((userId) => ({ userId }))
          }
        } : {},
        ...dto.labelIds !== void 0 ? {
          labels: {
            deleteMany: {},
            create: dto.labelIds.map((labelId) => ({ labelId }))
          }
        } : {}
      },
      include: CARD_INCLUDE
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Actualiz\xF3 la tarjeta "${updated.title}".`
    });
    return updated;
  }
  async move(boardId, cardId, actorId, dto) {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } },
      include: { list: true }
    });
    if (!card) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    const targetList = await this.prisma.list.findFirst({
      where: { id: dto.targetListId, boardId, archived: false },
      include: { _count: { select: { cards: true } } }
    });
    if (!targetList) {
      throw new NotFoundException2("Lista destino no encontrada en este tablero");
    }
    const movingAcrossLists = card.listId !== targetList.id;
    if (movingAcrossLists && targetList.wipLimit !== null && targetList._count.cards >= targetList.wipLimit) {
      throw new ConflictException3(`Movimiento bloqueado: "${targetList.title}" alcanz\xF3 su l\xEDmite WIP (${targetList.wipLimit}/${targetList.wipLimit})`);
    }
    await this.prisma.$transaction(async (tx) => {
      if (movingAcrossLists) {
        const sourceCards = await tx.card.findMany({
          where: { listId: card.listId, id: { not: card.id } },
          orderBy: { position: "asc" },
          select: { id: true }
        });
        for (let i = 0; i < sourceCards.length; i++) {
          await tx.card.update({
            where: { id: sourceCards[i].id },
            data: { position: i }
          });
        }
      }
      const targetCards = await tx.card.findMany({
        where: { listId: targetList.id, id: { not: card.id } },
        orderBy: { position: "asc" },
        select: { id: true }
      });
      const insertIndex = Math.min(dto.position, targetCards.length);
      const nextOrder = [...targetCards.map((c) => c.id)];
      nextOrder.splice(insertIndex, 0, card.id);
      for (let i = 0; i < nextOrder.length; i++) {
        await tx.card.update({
          where: { id: nextOrder[i] },
          data: { listId: targetList.id, position: i }
        });
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: movingAcrossLists ? `Movi\xF3 "${card.title}" de "${card.list.title}" a "${targetList.title}".` : `Reorden\xF3 "${card.title}" dentro de "${targetList.title}".`
    });
    return this.findOne(boardId, cardId);
  }
  async remove(boardId, cardId, actorId) {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } }
    });
    if (!card) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    await this.prisma.card.delete({ where: { id: cardId } });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Elimin\xF3 la tarjeta "${card.title}".`
    });
    return { message: "Tarjeta eliminada" };
  }
  async addChecklistItem(boardId, cardId, actorId, dto) {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } },
      include: { _count: { select: { checklist: true } } }
    });
    if (!card) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    const item = await this.prisma.checklistItem.create({
      data: {
        cardId,
        text: dto.text.trim(),
        position: card._count.checklist
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Agreg\xF3 un \xEDtem al checklist de "${card.title}".`
    });
    return item;
  }
  async updateChecklistItem(boardId, cardId, itemId, actorId, dto) {
    const item = await this.prisma.checklistItem.findFirst({
      where: { id: itemId, cardId, card: { list: { boardId } } },
      include: { card: { select: { title: true } } }
    });
    if (!item) {
      throw new NotFoundException2("\xCDtem de checklist no encontrado");
    }
    const updated = await this.prisma.checklistItem.update({
      where: { id: itemId },
      data: {
        ...dto.text !== void 0 ? { text: dto.text.trim() } : {},
        ...dto.completed !== void 0 ? { completed: dto.completed } : {}
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Actualiz\xF3 el checklist de "${item.card.title}".`
    });
    return updated;
  }
  async removeChecklistItem(boardId, cardId, itemId) {
    const item = await this.prisma.checklistItem.findFirst({
      where: { id: itemId, cardId, card: { list: { boardId } } }
    });
    if (!item) {
      throw new NotFoundException2("\xCDtem de checklist no encontrado");
    }
    await this.prisma.checklistItem.delete({ where: { id: itemId } });
    return { message: "\xCDtem eliminado" };
  }
  async addComment(boardId, cardId, actorId, dto) {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, list: { boardId } }
    });
    if (!card) {
      throw new NotFoundException2("Tarjeta no encontrada en este tablero");
    }
    const comment = await this.prisma.comment.create({
      data: {
        cardId,
        authorId: actorId,
        content: dto.content.trim()
      },
      include: {
        author: { select: { id: true, fullName: true, email: true } }
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType3.CARD,
      summary: `Coment\xF3 en la tarjeta "${card.title}".`
    });
    return comment;
  }
  async removeComment(boardId, cardId, commentId, actorId) {
    const comment = await this.prisma.comment.findFirst({
      where: { id: commentId, cardId, card: { list: { boardId } } }
    });
    if (!comment) {
      throw new NotFoundException2("Comentario no encontrado");
    }
    if (comment.authorId !== actorId) {
      const membership = await this.prisma.boardMember.findUnique({
        where: { boardId_userId: { boardId, userId: actorId } },
        select: { role: true }
      });
      if (membership?.role !== BoardRole4.ADMIN) {
        throw new ForbiddenException2("Solo el autor o un administrador puede eliminar este comentario");
      }
    }
    await this.prisma.comment.delete({ where: { id: commentId } });
    return { message: "Comentario eliminado" };
  }
};
CardsService = __decorate20([
  Injectable9(),
  __metadata14("design:paramtypes", [
    PrismaService,
    AuditService
  ])
], CardsService);

// dist-esm/modules/cards/dto/card.dto.js
import { ApiProperty as ApiProperty5, ApiPropertyOptional as ApiPropertyOptional3 } from "@nestjs/swagger";
import { IsArray, IsInt, IsISO8601, IsOptional as IsOptional3, IsString as IsString5, MaxLength as MaxLength4, Min, MinLength as MinLength5 } from "class-validator";
var __decorate21 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata15 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CreateCardDto = class {
  listId;
  title;
  description;
  dueDate;
};
__decorate21([
  ApiProperty5({ example: "list-uuid" }),
  IsString5(),
  __metadata15("design:type", String)
], CreateCardDto.prototype, "listId", void 0);
__decorate21([
  ApiProperty5({ example: "Implementar autenticaci\xF3n JWT" }),
  IsString5(),
  MinLength5(1),
  MaxLength4(180),
  __metadata15("design:type", String)
], CreateCardDto.prototype, "title", void 0);
__decorate21([
  ApiPropertyOptional3({ example: "Configurar Passport JWT y bcrypt" }),
  IsOptional3(),
  IsString5(),
  MaxLength4(2e3),
  __metadata15("design:type", String)
], CreateCardDto.prototype, "description", void 0);
__decorate21([
  ApiPropertyOptional3({ example: "2026-12-20T12:00:00.000Z", nullable: true }),
  IsOptional3(),
  IsISO8601(),
  __metadata15("design:type", Object)
], CreateCardDto.prototype, "dueDate", void 0);
var UpdateCardDto = class {
  title;
  description;
  dueDate;
  assigneeIds;
  labelIds;
};
__decorate21([
  ApiPropertyOptional3({ example: "Implementar autenticaci\xF3n JWT + RBAC" }),
  IsOptional3(),
  IsString5(),
  MinLength5(1),
  MaxLength4(180),
  __metadata15("design:type", String)
], UpdateCardDto.prototype, "title", void 0);
__decorate21([
  ApiPropertyOptional3({ example: "Descripci\xF3n actualizada" }),
  IsOptional3(),
  IsString5(),
  MaxLength4(2e3),
  __metadata15("design:type", String)
], UpdateCardDto.prototype, "description", void 0);
__decorate21([
  ApiPropertyOptional3({ example: "2026-12-22T12:00:00.000Z", nullable: true }),
  IsOptional3(),
  IsISO8601(),
  __metadata15("design:type", Object)
], UpdateCardDto.prototype, "dueDate", void 0);
__decorate21([
  ApiPropertyOptional3({ type: [String], example: ["user-uuid-1"] }),
  IsOptional3(),
  IsArray(),
  IsString5({ each: true }),
  __metadata15("design:type", Array)
], UpdateCardDto.prototype, "assigneeIds", void 0);
__decorate21([
  ApiPropertyOptional3({ type: [String], example: ["label-uuid-1"] }),
  IsOptional3(),
  IsArray(),
  IsString5({ each: true }),
  __metadata15("design:type", Array)
], UpdateCardDto.prototype, "labelIds", void 0);
var MoveCardDto = class {
  targetListId;
  position;
};
__decorate21([
  ApiProperty5({ example: "target-list-uuid" }),
  IsString5(),
  __metadata15("design:type", String)
], MoveCardDto.prototype, "targetListId", void 0);
__decorate21([
  ApiProperty5({ example: 0, minimum: 0 }),
  IsInt(),
  Min(0),
  __metadata15("design:type", Number)
], MoveCardDto.prototype, "position", void 0);

// dist-esm/modules/cards/dto/card-details.dto.js
import { ApiProperty as ApiProperty6, ApiPropertyOptional as ApiPropertyOptional4 } from "@nestjs/swagger";
import { IsBoolean as IsBoolean2, IsOptional as IsOptional4, IsString as IsString6, MaxLength as MaxLength5, MinLength as MinLength6 } from "class-validator";
var __decorate22 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata16 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CreateChecklistItemDto = class {
  text;
};
__decorate22([
  ApiProperty6({ example: "Validar l\xEDmite WIP en el servidor" }),
  IsString6(),
  MinLength6(1),
  MaxLength5(200),
  __metadata16("design:type", String)
], CreateChecklistItemDto.prototype, "text", void 0);
var UpdateChecklistItemDto = class {
  text;
  completed;
};
__decorate22([
  ApiPropertyOptional4({ example: "Validar l\xEDmite WIP en servidor y UI" }),
  IsOptional4(),
  IsString6(),
  MinLength6(1),
  MaxLength5(200),
  __metadata16("design:type", String)
], UpdateChecklistItemDto.prototype, "text", void 0);
__decorate22([
  ApiPropertyOptional4({ example: true }),
  IsOptional4(),
  IsBoolean2(),
  __metadata16("design:type", Boolean)
], UpdateChecklistItemDto.prototype, "completed", void 0);
var CreateCommentDto = class {
  content;
};
__decorate22([
  ApiProperty6({ example: "Listo para revisi\xF3n en staging." }),
  IsString6(),
  MinLength6(1),
  MaxLength5(1e3),
  __metadata16("design:type", String)
], CreateCommentDto.prototype, "content", void 0);

// dist-esm/modules/cards/cards.controller.js
var __decorate23 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata17 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param4 = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var CardsController = class CardsController2 {
  cardsService;
  constructor(cardsService) {
    this.cardsService = cardsService;
  }
  findAll(boardId, q, assigneeId, labelId, due) {
    return this.cardsService.findAll(boardId, { q, assigneeId, labelId, due });
  }
  findOne(boardId, cardId) {
    return this.cardsService.findOne(boardId, cardId);
  }
  create(boardId, user, dto) {
    return this.cardsService.create(boardId, user.id, dto);
  }
  update(boardId, cardId, user, dto) {
    return this.cardsService.update(boardId, cardId, user.id, dto);
  }
  move(boardId, cardId, user, dto) {
    return this.cardsService.move(boardId, cardId, user.id, dto);
  }
  remove(boardId, cardId, user) {
    return this.cardsService.remove(boardId, cardId, user.id);
  }
  addChecklistItem(boardId, cardId, user, dto) {
    return this.cardsService.addChecklistItem(boardId, cardId, user.id, dto);
  }
  updateChecklistItem(boardId, cardId, itemId, user, dto) {
    return this.cardsService.updateChecklistItem(boardId, cardId, itemId, user.id, dto);
  }
  removeChecklistItem(boardId, cardId, itemId) {
    return this.cardsService.removeChecklistItem(boardId, cardId, itemId);
  }
  addComment(boardId, cardId, user, dto) {
    return this.cardsService.addComment(boardId, cardId, user.id, dto);
  }
  removeComment(boardId, cardId, commentId, user) {
    return this.cardsService.removeComment(boardId, cardId, commentId, user.id);
  }
};
__decorate23([
  Get5(),
  ApiQuery3({ name: "q", required: false, type: String }),
  ApiQuery3({ name: "assigneeId", required: false, type: String }),
  ApiQuery3({ name: "labelId", required: false, type: String }),
  ApiQuery3({ name: "due", required: false, enum: ["overdue", "upcoming", "none"] }),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER, BoardRole5.OBSERVER),
  __param4(0, Param3("boardId")),
  __param4(1, Query3("q")),
  __param4(2, Query3("assigneeId")),
  __param4(3, Query3("labelId")),
  __param4(4, Query3("due")),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, String, String, String]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "findAll", null);
__decorate23([
  Get5(":cardId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER, BoardRole5.OBSERVER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "findOne", null);
__decorate23([
  Post3(),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, CurrentUser()),
  __param4(2, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, Object, CreateCardDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "create", null);
__decorate23([
  Patch2(":cardId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, CurrentUser()),
  __param4(3, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, Object, UpdateCardDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "update", null);
__decorate23([
  Patch2(":cardId/move"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, CurrentUser()),
  __param4(3, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, Object, MoveCardDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "move", null);
__decorate23([
  Delete2(":cardId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, CurrentUser()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, Object]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "remove", null);
__decorate23([
  Post3(":cardId/checklist"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, CurrentUser()),
  __param4(3, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, Object, CreateChecklistItemDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "addChecklistItem", null);
__decorate23([
  Patch2(":cardId/checklist/:itemId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, Param3("itemId")),
  __param4(3, CurrentUser()),
  __param4(4, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, String, Object, UpdateChecklistItemDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "updateChecklistItem", null);
__decorate23([
  Delete2(":cardId/checklist/:itemId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, Param3("itemId")),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, String]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "removeChecklistItem", null);
__decorate23([
  Post3(":cardId/comments"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, CurrentUser()),
  __param4(3, Body3()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, Object, CreateCommentDto]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "addComment", null);
__decorate23([
  Delete2(":cardId/comments/:commentId"),
  BoardRoles(BoardRole5.ADMIN, BoardRole5.MEMBER),
  __param4(0, Param3("boardId")),
  __param4(1, Param3("cardId")),
  __param4(2, Param3("commentId")),
  __param4(3, CurrentUser()),
  __metadata17("design:type", Function),
  __metadata17("design:paramtypes", [String, String, String, Object]),
  __metadata17("design:returntype", void 0)
], CardsController.prototype, "removeComment", null);
CardsController = __decorate23([
  ApiTags4("Cards"),
  ApiBearerAuth4("JWT-auth"),
  Controller5("boards/:boardId/cards"),
  UseGuards4(JwtAuthGuard, BoardRoleGuard),
  __metadata17("design:paramtypes", [CardsService])
], CardsController);

// dist-esm/modules/cards/cards.module.js
var __decorate24 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var CardsModule = class CardsModule2 {
};
CardsModule = __decorate24([
  Module4({
    controllers: [CardsController],
    providers: [CardsService]
  })
], CardsModule);

// dist-esm/modules/lists/lists.module.js
import { Module as Module5 } from "@nestjs/common";

// dist-esm/modules/lists/lists.controller.js
import { Body as Body4, Controller as Controller6, Get as Get6, Param as Param4, Patch as Patch3, Post as Post4, UseGuards as UseGuards5 } from "@nestjs/common";
import { ApiBearerAuth as ApiBearerAuth5, ApiTags as ApiTags5 } from "@nestjs/swagger";
import { BoardRole as BoardRole6 } from "@prisma/client";

// dist-esm/modules/lists/dto/list.dto.js
import { ApiProperty as ApiProperty7, ApiPropertyOptional as ApiPropertyOptional5 } from "@nestjs/swagger";
import { ArrayMinSize, IsArray as IsArray2, IsBoolean as IsBoolean3, IsInt as IsInt2, IsOptional as IsOptional5, IsString as IsString7, MaxLength as MaxLength6, Min as Min2, MinLength as MinLength7 } from "class-validator";
var __decorate25 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata18 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CreateListDto = class {
  title;
  wipLimit;
};
__decorate25([
  ApiProperty7({ example: "En revisi\xF3n" }),
  IsString7(),
  MinLength7(1),
  MaxLength6(80),
  __metadata18("design:type", String)
], CreateListDto.prototype, "title", void 0);
__decorate25([
  ApiPropertyOptional5({ example: 3, nullable: true }),
  IsOptional5(),
  IsInt2(),
  Min2(1),
  __metadata18("design:type", Object)
], CreateListDto.prototype, "wipLimit", void 0);
var UpdateListDto = class {
  title;
  wipLimit;
};
__decorate25([
  ApiPropertyOptional5({ example: "En progreso" }),
  IsOptional5(),
  IsString7(),
  MinLength7(1),
  MaxLength6(80),
  __metadata18("design:type", String)
], UpdateListDto.prototype, "title", void 0);
__decorate25([
  ApiPropertyOptional5({ example: 4, nullable: true }),
  IsOptional5(),
  IsInt2(),
  Min2(1),
  __metadata18("design:type", Object)
], UpdateListDto.prototype, "wipLimit", void 0);
var ReorderListsDto = class {
  orderedIds;
};
__decorate25([
  ApiProperty7({ type: [String], example: ["list-uuid-1", "list-uuid-2"] }),
  IsArray2(),
  ArrayMinSize(1),
  IsString7({ each: true }),
  __metadata18("design:type", Array)
], ReorderListsDto.prototype, "orderedIds", void 0);
var ArchiveListDto = class {
  archived;
};
__decorate25([
  ApiProperty7({ example: true }),
  IsBoolean3(),
  __metadata18("design:type", Boolean)
], ArchiveListDto.prototype, "archived", void 0);

// dist-esm/modules/lists/lists.service.js
import { BadRequestException as BadRequestException2, Injectable as Injectable10, NotFoundException as NotFoundException3 } from "@nestjs/common";
import { AuditActionType as AuditActionType4 } from "@prisma/client";
var __decorate26 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata19 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ListsService = class ListsService2 {
  prisma;
  audit;
  constructor(prisma, audit) {
    this.prisma = prisma;
    this.audit = audit;
  }
  async findAll(boardId) {
    return this.prisma.list.findMany({
      where: { boardId, archived: false },
      orderBy: { position: "asc" },
      include: {
        _count: { select: { cards: true } }
      }
    });
  }
  async create(boardId, actorId, dto) {
    const count = await this.prisma.list.count({
      where: { boardId, archived: false }
    });
    const list = await this.prisma.list.create({
      data: {
        boardId,
        title: dto.title.trim(),
        position: count,
        wipLimit: dto.wipLimit ?? null
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType4.LIST,
      summary: `Cre\xF3 la lista "${list.title}"${list.wipLimit ? ` (WIP m\xE1x. ${list.wipLimit})` : ""}.`
    });
    return list;
  }
  async update(boardId, listId, actorId, dto) {
    const current = await this.prisma.list.findFirst({
      where: { id: listId, boardId },
      include: { _count: { select: { cards: true } } }
    });
    if (!current) {
      throw new NotFoundException3("Lista no encontrada en este tablero");
    }
    if (dto.wipLimit !== void 0 && dto.wipLimit !== null && dto.wipLimit < current._count.cards) {
      throw new BadRequestException2(`No puedes fijar el l\xEDmite WIP en ${dto.wipLimit} porque la lista ya tiene ${current._count.cards} tarjetas`);
    }
    const updated = await this.prisma.list.update({
      where: { id: listId },
      data: {
        ...dto.title !== void 0 ? { title: dto.title.trim() } : {},
        ...dto.wipLimit !== void 0 ? { wipLimit: dto.wipLimit } : {}
      }
    });
    if (dto.wipLimit !== void 0) {
      await this.audit.log({
        boardId,
        actorId,
        actionType: AuditActionType4.WIP,
        summary: updated.wipLimit ? `Estableci\xF3 el l\xEDmite WIP de "${updated.title}" en ${updated.wipLimit} tarjetas.` : `Quit\xF3 el l\xEDmite WIP de la lista "${updated.title}".`
      });
    } else if (dto.title !== void 0) {
      await this.audit.log({
        boardId,
        actorId,
        actionType: AuditActionType4.LIST,
        summary: `Renombr\xF3 la lista "${current.title}" a "${updated.title}".`
      });
    }
    return updated;
  }
  async reorder(boardId, actorId, orderedIds) {
    const existing = await this.prisma.list.findMany({
      where: { boardId, id: { in: orderedIds } },
      select: { id: true }
    });
    if (existing.length !== orderedIds.length) {
      throw new BadRequestException2("Una o m\xE1s listas no pertenecen a este tablero");
    }
    await this.prisma.$transaction(orderedIds.map((id, index) => this.prisma.list.update({
      where: { id },
      data: { position: index }
    })));
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType4.LIST,
      summary: "Reorden\xF3 las listas del tablero."
    });
    return this.findAll(boardId);
  }
  async setArchived(boardId, listId, actorId, archived) {
    const current = await this.prisma.list.findFirst({
      where: { id: listId, boardId }
    });
    if (!current) {
      throw new NotFoundException3("Lista no encontrada en este tablero");
    }
    const updated = await this.prisma.list.update({
      where: { id: listId },
      data: { archived }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType4.LIST,
      summary: archived ? `Archiv\xF3 la lista "${updated.title}".` : `Restaur\xF3 la lista "${updated.title}".`
    });
    return updated;
  }
};
ListsService = __decorate26([
  Injectable10(),
  __metadata19("design:paramtypes", [
    PrismaService,
    AuditService
  ])
], ListsService);

// dist-esm/modules/lists/lists.controller.js
var __decorate27 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata20 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param5 = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var ListsController = class ListsController2 {
  listsService;
  constructor(listsService) {
    this.listsService = listsService;
  }
  findAll(boardId) {
    return this.listsService.findAll(boardId);
  }
  create(boardId, user, dto) {
    return this.listsService.create(boardId, user.id, dto);
  }
  reorder(boardId, user, dto) {
    return this.listsService.reorder(boardId, user.id, dto.orderedIds);
  }
  update(boardId, listId, user, dto) {
    return this.listsService.update(boardId, listId, user.id, dto);
  }
  archive(boardId, listId, user, dto) {
    return this.listsService.setArchived(boardId, listId, user.id, dto.archived);
  }
};
__decorate27([
  Get6(),
  BoardRoles(BoardRole6.ADMIN, BoardRole6.MEMBER, BoardRole6.OBSERVER),
  __param5(0, Param4("boardId")),
  __metadata20("design:type", Function),
  __metadata20("design:paramtypes", [String]),
  __metadata20("design:returntype", void 0)
], ListsController.prototype, "findAll", null);
__decorate27([
  Post4(),
  BoardRoles(BoardRole6.ADMIN),
  __param5(0, Param4("boardId")),
  __param5(1, CurrentUser()),
  __param5(2, Body4()),
  __metadata20("design:type", Function),
  __metadata20("design:paramtypes", [String, Object, CreateListDto]),
  __metadata20("design:returntype", void 0)
], ListsController.prototype, "create", null);
__decorate27([
  Patch3("reorder"),
  BoardRoles(BoardRole6.ADMIN),
  __param5(0, Param4("boardId")),
  __param5(1, CurrentUser()),
  __param5(2, Body4()),
  __metadata20("design:type", Function),
  __metadata20("design:paramtypes", [String, Object, ReorderListsDto]),
  __metadata20("design:returntype", void 0)
], ListsController.prototype, "reorder", null);
__decorate27([
  Patch3(":listId"),
  BoardRoles(BoardRole6.ADMIN),
  __param5(0, Param4("boardId")),
  __param5(1, Param4("listId")),
  __param5(2, CurrentUser()),
  __param5(3, Body4()),
  __metadata20("design:type", Function),
  __metadata20("design:paramtypes", [String, String, Object, UpdateListDto]),
  __metadata20("design:returntype", void 0)
], ListsController.prototype, "update", null);
__decorate27([
  Patch3(":listId/archive"),
  BoardRoles(BoardRole6.ADMIN),
  __param5(0, Param4("boardId")),
  __param5(1, Param4("listId")),
  __param5(2, CurrentUser()),
  __param5(3, Body4()),
  __metadata20("design:type", Function),
  __metadata20("design:paramtypes", [String, String, Object, ArchiveListDto]),
  __metadata20("design:returntype", void 0)
], ListsController.prototype, "archive", null);
ListsController = __decorate27([
  ApiTags5("Lists"),
  ApiBearerAuth5("JWT-auth"),
  Controller6("boards/:boardId/lists"),
  UseGuards5(JwtAuthGuard, BoardRoleGuard),
  __metadata20("design:paramtypes", [ListsService])
], ListsController);

// dist-esm/modules/lists/lists.module.js
var __decorate28 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ListsModule = class ListsModule2 {
};
ListsModule = __decorate28([
  Module5({
    controllers: [ListsController],
    providers: [ListsService]
  })
], ListsModule);

// dist-esm/modules/members/members.module.js
import { Module as Module6 } from "@nestjs/common";

// dist-esm/modules/members/members.controller.js
import { Body as Body5, Controller as Controller7, Delete as Delete3, Get as Get7, Param as Param5, Patch as Patch4, Post as Post5, Query as Query4, UseGuards as UseGuards6 } from "@nestjs/common";
import { ApiBearerAuth as ApiBearerAuth6, ApiQuery as ApiQuery4, ApiTags as ApiTags6 } from "@nestjs/swagger";
import { BoardRole as BoardRole9 } from "@prisma/client";

// dist-esm/modules/members/dto/member.dto.js
import { ApiProperty as ApiProperty8 } from "@nestjs/swagger";
import { BoardRole as BoardRole7 } from "@prisma/client";
import { IsEmail as IsEmail3, IsEnum } from "class-validator";
var __decorate29 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata21 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var InviteMemberDto = class {
  email;
  role;
};
__decorate29([
  ApiProperty8({ example: "compa\xF1ero@univalle.edu.co" }),
  IsEmail3(),
  __metadata21("design:type", String)
], InviteMemberDto.prototype, "email", void 0);
__decorate29([
  ApiProperty8({ enum: BoardRole7, example: BoardRole7.MEMBER }),
  IsEnum(BoardRole7),
  __metadata21("design:type", String)
], InviteMemberDto.prototype, "role", void 0);
var UpdateMemberRoleDto = class {
  role;
};
__decorate29([
  ApiProperty8({ enum: BoardRole7, example: BoardRole7.ADMIN }),
  IsEnum(BoardRole7),
  __metadata21("design:type", String)
], UpdateMemberRoleDto.prototype, "role", void 0);

// dist-esm/modules/members/members.service.js
import { BadRequestException as BadRequestException3, ConflictException as ConflictException4, Injectable as Injectable11, NotFoundException as NotFoundException4 } from "@nestjs/common";
import { AuditActionType as AuditActionType5, BoardRole as BoardRole8 } from "@prisma/client";
var __decorate30 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata22 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MembersService = class MembersService2 {
  prisma;
  audit;
  constructor(prisma, audit) {
    this.prisma = prisma;
    this.audit = audit;
  }
  async findAll(boardId, filters) {
    const q = filters?.q?.trim();
    return this.prisma.boardMember.findMany({
      where: {
        boardId,
        ...filters?.role ? { role: filters.role } : {},
        ...q ? {
          user: {
            OR: [
              { fullName: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } }
            ]
          }
        } : {}
      },
      include: {
        user: { select: { id: true, fullName: true, email: true } }
      },
      orderBy: { joinedAt: "asc" }
    });
  }
  async invite(boardId, actorId, dto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, fullName: true, email: true }
    });
    if (!user) {
      throw new NotFoundException4("No existe un usuario registrado con ese correo");
    }
    const existing = await this.prisma.boardMember.findUnique({
      where: { boardId_userId: { boardId, userId: user.id } }
    });
    if (existing) {
      throw new ConflictException4("Ese usuario ya es miembro de este tablero");
    }
    const member = await this.prisma.boardMember.create({
      data: { boardId, userId: user.id, role: dto.role },
      include: {
        user: { select: { id: true, fullName: true, email: true } }
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType5.MEMBER,
      summary: `Invit\xF3 a ${user.fullName} con rol ${dto.role}.`
    });
    return member;
  }
  async updateRole(boardId, actorId, memberUserId, newRole) {
    const current = await this.prisma.boardMember.findUnique({
      where: { boardId_userId: { boardId, userId: memberUserId } },
      include: { user: { select: { fullName: true } } }
    });
    if (!current) {
      throw new NotFoundException4("Miembro no encontrado en este tablero");
    }
    if (current.role === BoardRole8.ADMIN && newRole !== BoardRole8.ADMIN) {
      await this.ensureNotLastAdmin(boardId);
    }
    const updated = await this.prisma.boardMember.update({
      where: { boardId_userId: { boardId, userId: memberUserId } },
      data: { role: newRole },
      include: {
        user: { select: { id: true, fullName: true, email: true } }
      }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType5.MEMBER,
      summary: `Cambi\xF3 el rol de ${current.user.fullName} a ${newRole}.`
    });
    return updated;
  }
  async remove(boardId, actorId, memberUserId) {
    const current = await this.prisma.boardMember.findUnique({
      where: { boardId_userId: { boardId, userId: memberUserId } },
      include: { user: { select: { fullName: true } } }
    });
    if (!current) {
      throw new NotFoundException4("Miembro no encontrado en este tablero");
    }
    if (current.role === BoardRole8.ADMIN) {
      await this.ensureNotLastAdmin(boardId);
    }
    await this.prisma.boardMember.delete({
      where: { boardId_userId: { boardId, userId: memberUserId } }
    });
    await this.audit.log({
      boardId,
      actorId,
      actionType: AuditActionType5.MEMBER,
      summary: `Removi\xF3 a ${current.user.fullName} del tablero.`
    });
    return { message: "Miembro removido del tablero" };
  }
  async ensureNotLastAdmin(boardId) {
    const adminCount = await this.prisma.boardMember.count({
      where: { boardId, role: BoardRole8.ADMIN }
    });
    if (adminCount <= 1) {
      throw new BadRequestException3("El tablero debe conservar al menos un administrador");
    }
  }
};
MembersService = __decorate30([
  Injectable11(),
  __metadata22("design:paramtypes", [
    PrismaService,
    AuditService
  ])
], MembersService);

// dist-esm/modules/members/members.controller.js
var __decorate31 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata23 = function(k, v) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param6 = function(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
};
var MembersController = class MembersController2 {
  membersService;
  constructor(membersService) {
    this.membersService = membersService;
  }
  findAll(boardId, q, role) {
    return this.membersService.findAll(boardId, { q, role });
  }
  invite(boardId, user, dto) {
    return this.membersService.invite(boardId, user.id, dto);
  }
  updateRole(boardId, memberUserId, user, dto) {
    return this.membersService.updateRole(boardId, user.id, memberUserId, dto.role);
  }
  remove(boardId, memberUserId, user) {
    return this.membersService.remove(boardId, user.id, memberUserId);
  }
};
__decorate31([
  Get7(),
  ApiQuery4({ name: "q", required: false, type: String }),
  ApiQuery4({ name: "role", required: false, enum: BoardRole9 }),
  BoardRoles(BoardRole9.ADMIN, BoardRole9.MEMBER, BoardRole9.OBSERVER),
  __param6(0, Param5("boardId")),
  __param6(1, Query4("q")),
  __param6(2, Query4("role")),
  __metadata23("design:type", Function),
  __metadata23("design:paramtypes", [String, String, String]),
  __metadata23("design:returntype", void 0)
], MembersController.prototype, "findAll", null);
__decorate31([
  Post5(),
  BoardRoles(BoardRole9.ADMIN),
  __param6(0, Param5("boardId")),
  __param6(1, CurrentUser()),
  __param6(2, Body5()),
  __metadata23("design:type", Function),
  __metadata23("design:paramtypes", [String, Object, InviteMemberDto]),
  __metadata23("design:returntype", void 0)
], MembersController.prototype, "invite", null);
__decorate31([
  Patch4(":memberUserId"),
  BoardRoles(BoardRole9.ADMIN),
  __param6(0, Param5("boardId")),
  __param6(1, Param5("memberUserId")),
  __param6(2, CurrentUser()),
  __param6(3, Body5()),
  __metadata23("design:type", Function),
  __metadata23("design:paramtypes", [String, String, Object, UpdateMemberRoleDto]),
  __metadata23("design:returntype", void 0)
], MembersController.prototype, "updateRole", null);
__decorate31([
  Delete3(":memberUserId"),
  BoardRoles(BoardRole9.ADMIN),
  __param6(0, Param5("boardId")),
  __param6(1, Param5("memberUserId")),
  __param6(2, CurrentUser()),
  __metadata23("design:type", Function),
  __metadata23("design:paramtypes", [String, String, Object]),
  __metadata23("design:returntype", void 0)
], MembersController.prototype, "remove", null);
MembersController = __decorate31([
  ApiTags6("Members"),
  ApiBearerAuth6("JWT-auth"),
  Controller7("boards/:boardId/members"),
  UseGuards6(JwtAuthGuard, BoardRoleGuard),
  __metadata23("design:paramtypes", [MembersService])
], MembersController);

// dist-esm/modules/members/members.module.js
var __decorate32 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MembersModule = class MembersModule2 {
};
MembersModule = __decorate32([
  Module6({
    controllers: [MembersController],
    providers: [MembersService]
  })
], MembersModule);

// dist-esm/prisma/prisma.module.js
import { Global as Global2, Module as Module7 } from "@nestjs/common";
var __decorate33 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PrismaModule = class PrismaModule2 {
};
PrismaModule = __decorate33([
  Global2(),
  Module7({
    providers: [PrismaService],
    exports: [PrismaService]
  })
], PrismaModule);

// dist-esm/app.module.js
var __decorate34 = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AppModule = class AppModule2 {
};
AppModule = __decorate34([
  Module8({
    imports: [
      ConfigModule.forRoot({ isGlobal: true }),
      PrismaModule,
      AuthModule,
      AuditModule,
      BoardsModule,
      MembersModule,
      ListsModule,
      CardsModule
    ],
    controllers: [AppController],
    providers: [AppService]
  })
], AppModule);

// dist-esm/swagger.js
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
var SWAGGER_CDN_VERSION = "5.18.2";
function setupSwagger(app) {
  const config = new DocumentBuilder().setTitle("Kandra API").setDescription("API REST para la plataforma web de gesti\xF3n de tareas con tableros Kanban (Tableros, Listas, Tarjetas, Roles RBAC, L\xEDmite WIP y Auditor\xEDa).").setVersion("1.0").addBearerAuth({
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "Ingresa el accessToken JWT obtenido en /api/auth/login"
  }, "JWT-auth").build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document, {
    customSiteTitle: "Kandra API Docs",
    customCssUrl: `https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui.min.css`,
    customJs: [
      `https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui-bundle.min.js`,
      `https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/${SWAGGER_CDN_VERSION}/swagger-ui-standalone-preset.min.js`
    ],
    swaggerOptions: {
      persistAuthorization: true
    }
  });
}

// dist-esm/serverless.js
var cachedServer = null;
async function bootstrapServer() {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);
    app.use(helmet({ contentSecurityPolicy: false }));
    app.setGlobalPrefix("api");
    const rawOrigins = process.env.FRONTEND_URL?.trim();
    const corsOrigin = rawOrigins === "*" ? true : rawOrigins ? rawOrigins.split(",").map((o) => o.trim()) : ["http://localhost:4200"];
    app.enableCors({
      origin: corsOrigin,
      credentials: true
    });
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    }));
    setupSwagger(app);
    await app.init();
    cachedServer = app.getHttpAdapter().getInstance();
  }
  return cachedServer;
}
async function handler(req, res) {
  const server = await bootstrapServer();
  return server(req, res);
}
export {
  handler as default
};
