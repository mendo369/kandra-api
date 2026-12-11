import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from "class-validator";

export class UpdateBoardDto {
	@ApiPropertyOptional({ example: "Tablero Renombrado" })
	@IsOptional()
	@IsString()
	@MinLength(2)
	@MaxLength(120)
	name?: string;

	@ApiPropertyOptional({ example: "Nueva descripción del tablero" })
	@IsOptional()
	@IsString()
	@MaxLength(300)
	description?: string;
}

export class ArchiveBoardDto {
	@ApiProperty({ example: true })
	@IsBoolean()
	archived: boolean;
}

export class CreateLabelDto {
	@ApiProperty({ example: "QA" })
	@IsString()
	@MinLength(1)
	@MaxLength(40)
	name: string;

	@ApiProperty({ example: "blue" })
	@IsString()
	@MinLength(2)
	@MaxLength(20)
	color: string;
}
