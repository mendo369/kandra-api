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
	@IsString()
	listId: string;

	@IsString()
	@MinLength(1)
	@MaxLength(180)
	title: string;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;

	@IsOptional()
	@IsISO8601()
	dueDate?: string | null;
}

export class UpdateCardDto {
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(180)
	title?: string;

	@IsOptional()
	@IsString()
	@MaxLength(2000)
	description?: string;

	@IsOptional()
	@IsISO8601()
	dueDate?: string | null;

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	assigneeIds?: string[];

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	labelIds?: string[];
}

export class MoveCardDto {
	@IsString()
	targetListId: string;

	@IsInt()
	@Min(0)
	position: number;
}
