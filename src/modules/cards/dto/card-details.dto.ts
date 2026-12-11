import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from "class-validator";

export class CreateChecklistItemDto {
	@ApiProperty({ example: "Validar límite WIP en el servidor" })
	@IsString()
	@MinLength(1)
	@MaxLength(200)
	text: string;
}

export class UpdateChecklistItemDto {
	@ApiPropertyOptional({ example: "Validar límite WIP en servidor y UI" })
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(200)
	text?: string;

	@ApiPropertyOptional({ example: true })
	@IsOptional()
	@IsBoolean()
	completed?: boolean;
}

export class CreateCommentDto {
	@ApiProperty({ example: "Listo para revisión en staging." })
	@IsString()
	@MinLength(1)
	@MaxLength(1000)
	content: string;
}
