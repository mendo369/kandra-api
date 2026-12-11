import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsArray,
	IsInt,
	IsISO8601,
	IsOptional,
	IsString,
	MaxLength,
	Min,
	MinLength,
} from "class-validator";

export class CreateCardDto {
	@ApiProperty({ example: "list-uuid" })
	@IsString()
	listId: string;

	@ApiProperty({ example: "Implementar autenticación JWT" })
	@IsString()
	@MinLength(1)
	@MaxLength(180)
	title: string;

	@ApiPropertyOptional({ example: "Configurar Passport JWT y bcrypt" })
	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ApiPropertyOptional({ example: "2026-12-20T12:00:00.000Z", nullable: true })
	@IsOptional()
	@IsISO8601()
	dueDate?: string | null;
}

export class UpdateCardDto {
	@ApiPropertyOptional({ example: "Implementar autenticación JWT + RBAC" })
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(180)
	title?: string;

	@ApiPropertyOptional({ example: "Descripción actualizada" })
	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;

	@ApiPropertyOptional({ example: "2026-12-22T12:00:00.000Z", nullable: true })
	@IsOptional()
	@IsISO8601()
	dueDate?: string | null;

	@ApiPropertyOptional({ type: [String], example: ["user-uuid-1"] })
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	assigneeIds?: string[];

	@ApiPropertyOptional({ type: [String], example: ["label-uuid-1"] })
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	labelIds?: string[];
}

export class MoveCardDto {
	@ApiProperty({ example: "target-list-uuid" })
	@IsString()
	targetListId: string;

	@ApiProperty({ example: 0, minimum: 0 })
	@IsInt()
	@Min(0)
	position: number;
}
