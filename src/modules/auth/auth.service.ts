import {
	ConflictException,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly jwtService: JwtService,
	) {}

	async register(dto: RegisterDto) {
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
				passwordHash,
			},
			// select evita devolver passwordHash en la respuesta
			select: { id: true, fullName: true, email: true, createdAt: true },
		});

		const accessToken = await this.jwtService.signAsync({
			sub: user.id,
			email: user.email,
		});

		return { user, accessToken };
	}

	async login(dto: LoginDto) {
		const email = dto.email.trim().toLowerCase();

		const user = await this.prisma.user.findUnique({ where: { email } });
		if (!user) {
			throw new UnauthorizedException("Credenciales inválidas");
		}

		const isValid = await bcrypt.compare(dto.password, user.passwordHash);
		if (!isValid) {
			throw new UnauthorizedException("Credenciales inválidas");
		}

		const accessToken = await this.jwtService.signAsync({
			sub: user.id,
			email: user.email,
		});

		return {
			user: { id: user.id, fullName: user.fullName, email: user.email },
			accessToken,
		};
	}
}
