import {
	IsBoolean,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from "class-validator";

export class UpdateBoardDto {
	@IsOptional()
	@IsString()
	@MinLength(2)
	@MaxLength(120)
	name?: string;

	@IsOptional()
	@IsString()
	@MaxLength(300)
	description?: string;
}

export class ArchiveBoardDto {
	@IsBoolean()
	archived: boolean;
}

export class CreateLabelDto {
	@IsString()
	@MinLength(1)
	@MaxLength(40)
	name: string;

	@IsString()
	@MinLength(2)
	@MaxLength(20)
	color: string;
}
