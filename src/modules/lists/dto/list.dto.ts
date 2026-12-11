import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	ArrayMinSize,
	IsArray,
	IsBoolean,
	IsInt,
	IsOptional,
	IsString,
	MaxLength,
	Min,
	MinLength,
} from "class-validator";

export class CreateListDto {
	@ApiProperty({ example: "En revisión" })
	@IsString()
	@MinLength(1)
	@MaxLength(80)
	title: string;

	@ApiPropertyOptional({ example: 3, nullable: true })
	@IsOptional()
	@IsInt()
	@Min(1)
	wipLimit?: number | null;
}

export class UpdateListDto {
	@ApiPropertyOptional({ example: "En progreso" })
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(80)
	title?: string;

	@ApiPropertyOptional({ example: 4, nullable: true })
	@IsOptional()
	@IsInt()
	@Min(1)
	wipLimit?: number | null;
}

export class ReorderListsDto {
	@ApiProperty({ type: [String], example: ["list-uuid-1", "list-uuid-2"] })
	@IsArray()
	@ArrayMinSize(1)
	@IsString({ each: true })
	orderedIds: string[];
}

export class ArchiveListDto {
	@ApiProperty({ example: true })
	@IsBoolean()
	archived: boolean;
}
