import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { AuditActionType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateListDto, UpdateListDto } from "./dto/list.dto";

@Injectable()
export class ListsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly audit: AuditService,
	) {}

	async findAll(boardId: string) {
		return this.prisma.list.findMany({
			where: { boardId, archived: false },
			orderBy: { position: "asc" },
			include: {
				_count: { select: { cards: true } },
			},
		});
	}

	async create(boardId: string, actorId: string, dto: CreateListDto) {
		const count = await this.prisma.list.count({
			where: { boardId, archived: false },
		});

		const list = await this.prisma.list.create({
			data: {
				boardId,
				title: dto.title.trim(),
				position: count,
				wipLimit: dto.wipLimit ?? null,
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.LIST,
			summary: `Creó la lista "${list.title}"${list.wipLimit ? ` (WIP máx. ${list.wipLimit})` : ""}.`,
		});

		return list;
	}

	async update(
		boardId: string,
		listId: string,
		actorId: string,
		dto: UpdateListDto,
	) {
		const current = await this.prisma.list.findFirst({
			where: { id: listId, boardId },
			include: { _count: { select: { cards: true } } },
		});
		if (!current) {
			throw new NotFoundException("Lista no encontrada en este tablero");
		}

		if (
			dto.wipLimit !== undefined &&
			dto.wipLimit !== null &&
			dto.wipLimit < current._count.cards
		) {
			throw new BadRequestException(
				`No puedes fijar el límite WIP en ${dto.wipLimit} porque la lista ya tiene ${current._count.cards} tarjetas`,
			);
		}

		const updated = await this.prisma.list.update({
			where: { id: listId },
			data: {
				...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
				...(dto.wipLimit !== undefined ? { wipLimit: dto.wipLimit } : {}),
			},
		});

		if (dto.wipLimit !== undefined) {
			await this.audit.log({
				boardId,
				actorId,
				actionType: AuditActionType.WIP,
				summary: updated.wipLimit
					? `Estableció el límite WIP de "${updated.title}" en ${updated.wipLimit} tarjetas.`
					: `Quitó el límite WIP de la lista "${updated.title}".`,
			});
		} else if (dto.title !== undefined) {
			await this.audit.log({
				boardId,
				actorId,
				actionType: AuditActionType.LIST,
				summary: `Renombró la lista "${current.title}" a "${updated.title}".`,
			});
		}

		return updated;
	}

	async reorder(boardId: string, actorId: string, orderedIds: string[]) {
		const existing = await this.prisma.list.findMany({
			where: { boardId, id: { in: orderedIds } },
			select: { id: true },
		});

		if (existing.length !== orderedIds.length) {
			throw new BadRequestException(
				"Una o más listas no pertenecen a este tablero",
			);
		}

		await this.prisma.$transaction(
			orderedIds.map((id, index) =>
				this.prisma.list.update({
					where: { id },
					data: { position: index },
				}),
			),
		);

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.LIST,
			summary: "Reordenó las listas del tablero.",
		});

		return this.findAll(boardId);
	}

	async setArchived(
		boardId: string,
		listId: string,
		actorId: string,
		archived: boolean,
	) {
		const current = await this.prisma.list.findFirst({
			where: { id: listId, boardId },
		});
		if (!current) {
			throw new NotFoundException("Lista no encontrada en este tablero");
		}

		const updated = await this.prisma.list.update({
			where: { id: listId },
			data: { archived },
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.LIST,
			summary: archived
				? `Archivó la lista "${updated.title}".`
				: `Restauró la lista "${updated.title}".`,
		});

		return updated;
	}
}
