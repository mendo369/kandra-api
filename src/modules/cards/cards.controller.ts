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
import { CardsService } from "./cards.service";
import { CreateCardDto, MoveCardDto, UpdateCardDto } from "./dto/card.dto";
import {
	CreateChecklistItemDto,
	CreateCommentDto,
	UpdateChecklistItemDto,
} from "./dto/card-details.dto";

@ApiTags("Cards")
@ApiBearerAuth("JWT-auth")
@Controller("boards/:boardId/cards")
@UseGuards(JwtAuthGuard, BoardRoleGuard)
export class CardsController {
	constructor(private readonly cardsService: CardsService) {}

	@Get()
	@ApiQuery({ name: "q", required: false, type: String })
	@ApiQuery({ name: "assigneeId", required: false, type: String })
	@ApiQuery({ name: "labelId", required: false, type: String })
	@ApiQuery({ name: "due", required: false, enum: ["overdue", "upcoming", "none"] })
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
	findAll(
		@Param("boardId") boardId: string,
		@Query("q") q?: string,
		@Query("assigneeId") assigneeId?: string,
		@Query("labelId") labelId?: string,
		@Query("due") due?: "overdue" | "upcoming" | "none",
	) {
		return this.cardsService.findAll(boardId, { q, assigneeId, labelId, due });
	}

	@Get(":cardId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
	findOne(@Param("boardId") boardId: string, @Param("cardId") cardId: string) {
		return this.cardsService.findOne(boardId, cardId);
	}

	@Post()
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	create(
		@Param("boardId") boardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: CreateCardDto,
	) {
		return this.cardsService.create(boardId, user.id, dto);
	}

	@Patch(":cardId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	update(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: UpdateCardDto,
	) {
		return this.cardsService.update(boardId, cardId, user.id, dto);
	}

	@Patch(":cardId/move")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	move(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: MoveCardDto,
	) {
		return this.cardsService.move(boardId, cardId, user.id, dto);
	}

	@Delete(":cardId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	remove(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@CurrentUser() user: AuthUser,
	) {
		return this.cardsService.remove(boardId, cardId, user.id);
	}

	@Post(":cardId/checklist")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	addChecklistItem(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: CreateChecklistItemDto,
	) {
		return this.cardsService.addChecklistItem(boardId, cardId, user.id, dto);
	}

	@Patch(":cardId/checklist/:itemId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	updateChecklistItem(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@Param("itemId") itemId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: UpdateChecklistItemDto,
	) {
		return this.cardsService.updateChecklistItem(
			boardId,
			cardId,
			itemId,
			user.id,
			dto,
		);
	}

	@Delete(":cardId/checklist/:itemId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	removeChecklistItem(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@Param("itemId") itemId: string,
	) {
		return this.cardsService.removeChecklistItem(boardId, cardId, itemId);
	}

	@Post(":cardId/comments")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	addComment(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@CurrentUser() user: AuthUser,
		@Body() dto: CreateCommentDto,
	) {
		return this.cardsService.addComment(boardId, cardId, user.id, dto);
	}

	@Delete(":cardId/comments/:commentId")
	@BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER)
	removeComment(
		@Param("boardId") boardId: string,
		@Param("cardId") cardId: string,
		@Param("commentId") commentId: string,
		@CurrentUser() user: AuthUser,
	) {
		return this.cardsService.removeComment(boardId, cardId, commentId, user.id);
	}
}
