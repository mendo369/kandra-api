import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Post,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	type AuthUser,
	CurrentUser,
} from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Post("register")
	register(@Body() dto: RegisterDto) {
		return this.authService.register(dto);
	}

	@Post("login")
	@HttpCode(HttpStatus.OK)
	login(@Body() dto: LoginDto) {
		return this.authService.login(dto);
	}

	@Get("me")
	@ApiBearerAuth("JWT-auth")
	@UseGuards(JwtAuthGuard)
	me(@CurrentUser() user: AuthUser) {
		return user;
	}

	@Post("logout")
	@ApiBearerAuth("JWT-auth")
	@UseGuards(JwtAuthGuard)
	@HttpCode(HttpStatus.OK)
	logout() {
		return { message: "Sesión cerrada correctamente" };
	}
}
