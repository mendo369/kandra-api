import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateBoardDto {
	@IsString()
	@MinLength(2)
	@MaxLength(120)
	name: string;

	@IsOptional()
	@IsString()
	@MaxLength(300)
	description?: string;
}
