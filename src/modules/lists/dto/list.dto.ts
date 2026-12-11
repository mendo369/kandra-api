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
	@IsString()
	@MinLength(1)
	@MaxLength(80)
	title: string;

	@IsOptional()
	@IsInt()
	@Min(1)
	wipLimit?: number | null;
}

export class UpdateListDto {
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(80)
	title?: string;

	@IsOptional()
	@IsInt()
	@Min(1)
	wipLimit?: number | null;
}

export class ReorderListsDto {
	@IsArray()
	@ArrayMinSize(1)
	@IsString({ each: true })
	orderedIds: string[];
}

export class ArchiveListDto {
	@IsBoolean()
	archived: boolean;
}
