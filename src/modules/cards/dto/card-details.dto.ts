import {
	IsBoolean,
	IsOptional,
	IsString,
	MaxLength,
	MinLength,
} from "class-validator";

export class CreateChecklistItemDto {
	@IsString()
	@MinLength(1)
	@MaxLength(200)
	text: string;
}

export class UpdateChecklistItemDto {
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(200)
	text?: string;

	@IsOptional()
	@IsBoolean()
	completed?: boolean;
}

export class CreateCommentDto {
	@IsString()
	@MinLength(1)
	@MaxLength(1000)
	content: string;
}
