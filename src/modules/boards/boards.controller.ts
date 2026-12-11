import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { BoardRole } from "@prisma/client";
import { BoardRoles } from "../../common/decorators/board-roles.decorator";
import {
	type AuthUser,
	CurrentUser,
} from "../../common/decorators/current-user.decorator";
import { BoardRoleGuard } from "../../common/guards/board-role.guard";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { BoardsService } from "./boards.service";
import { CreateBoardDto } from "./dto/create-board.dto";
import {
	ArchiveBoardDto,
	CreateLabelDto,
	UpdateBoardDto,
} from "./dto/update-board.dto";

@ApiTags("Boards")
@ApiBearerAuth("JWT-auth")
@Controller("boards")
@UseGuards(JwtAuthGuard)
export class BoardsController {
	constructor(private readonly boardsService: BoardsService) {}

	@Get()
	@ApiQuery({ name: "archived", required: false, type: Boolean })
	findAll(@CurrentUser() user: AuthUser, @Query("archived") archived?: string) {
		return this.boardsService.findAllForUser(user.id, archived === "true");
	}

	@Post()
	create(@CurrentUser() user: AuthUser, @Body() dto: CreateBoardDto) {
		return this.boardsService.create(user.id, dto);
	}

	@Get(":boardId")
	@UseGuards(BoardRoleGuard)
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
	findOne(@Param("boardId") boardId: string, @CurrentUser() user: AuthUser) {
		return this.boardsService.findOne(boardId, user.id);
	}

	@Patch(":boardId")
	@UseGuards(BoardRoleGuard)
	@BoardRoles(BoardRole.ADMIN)
	update(
		@Param("boardId") boardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: UpdateBoardDto,
	) {
		return this.boardsService.update(boardId, user.id, dto);
	}

	@Patch(":boardId/archive")
	@UseGuards(BoardRoleGuard)
	@BoardRoles(BoardRole.ADMIN)
	archive(
		@Param("boardId") boardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: ArchiveBoardDto,
	) {
		return this.boardsService.setArchived(boardId, user.id, dto.archived);
	}

	@Post(":boardId/labels")
	@UseGuards(BoardRoleGuard)
	@BoardRoles(BoardRole.ADMIN)
	createLabel(@Param("boardId") boardId: string, @Body() dto: CreateLabelDto) {
		return this.boardsService.createLabel(boardId, dto);
	}

	@Delete(":boardId/labels/:labelId")
	@UseGuards(BoardRoleGuard)
	@BoardRoles(BoardRole.ADMIN)
	removeLabel(
		@Param("boardId") boardId: string,
		@Param("labelId") labelId: string,
	) {
		return this.boardsService.removeLabel(boardId, labelId);
	}
}
