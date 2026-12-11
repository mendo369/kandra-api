import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class LoginDto {
	@ApiProperty({ example: "luis@univalle.edu.co" })
	@IsEmail()
	email: string;

	@ApiProperty({ example: "Password123!" })
	@IsString()
	@MinLength(1)
	password: string;
}
