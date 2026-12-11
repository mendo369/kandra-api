import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class RegisterDto {
	@ApiProperty({ example: "Luis Mendoza", minLength: 2, maxLength: 100 })
	@IsString()
	@MinLength(2)
	@MaxLength(100)
	fullName: string;

	@ApiProperty({ example: "luis@univalle.edu.co" })
	@IsEmail()
	email: string;

	@ApiProperty({ example: "Password123!", minLength: 8, maxLength: 72 })
	@IsString()
	@MinLength(8)
	@MaxLength(72)
	password: string;
}
