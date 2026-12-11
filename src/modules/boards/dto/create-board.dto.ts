import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateBoardDto {
	@ApiProperty({ example: "Proyecto Desarrollo de Software 1" })
	@IsString()
	@MinLength(2)
	@MaxLength(120)
	name: string;

	@ApiPropertyOptional({ example: "Tablero Kanban del sprint final" })
	@IsOptional()
	@IsString()
	@MaxLength(300)
	description?: string;
}
