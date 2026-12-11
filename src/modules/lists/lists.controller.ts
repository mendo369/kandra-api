import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BoardRole } from '@prisma/client';
import { BoardRoles } from '../../common/decorators/board-roles.decorator';
import {
  type AuthUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import { BoardRoleGuard } from '../../common/guards/board-role.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
	ArchiveListDto,
	CreateListDto,
	ReorderListsDto,
	UpdateListDto,
} from "./dto/list.dto";
import { ListsService } from "./lists.service";

@ApiTags('Lists')
@ApiBearerAuth('JWT-auth')
@Controller('boards/:boardId/lists')
@UseGuards(JwtAuthGuard, BoardRoleGuard)
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get()
  @BoardRoles(BoardRole.ADMIN, BoardRole.MEMBER, BoardRole.OBSERVER)
  findAll(@Param('boardId') boardId: string) {
    return this.listsService.findAll(boardId);
  }

  @Post()
  @BoardRoles(BoardRole.ADMIN)
  create(
    @Param('boardId') boardId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateListDto,
  ) {
    return this.listsService.create(boardId, user.id, dto);
  }

  @Patch('reorder')
  @BoardRoles(BoardRole.ADMIN)
  reorder(
    @Param('boardId') boardId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: ReorderListsDto,
  ) {
    return this.listsService.reorder(boardId, user.id, dto.orderedIds);
  }

  @Patch(':listId')
  @BoardRoles(BoardRole.ADMIN)
  update(
    @Param('boardId') boardId: string,
    @Param('listId') listId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateListDto,
  ) {
    return this.listsService.update(boardId, listId, user.id, dto);
  }

  @Patch(':listId/archive')
  @BoardRoles(BoardRole.ADMIN)
  archive(
    @Param('boardId') boardId: string,
    @Param('listId') listId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: ArchiveListDto,
  ) {
    return this.listsService.setArchived(boardId, listId, user.id, dto.archived);
  }
}
