import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { AuditActionType, BoardRole, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateCardDto, MoveCardDto, UpdateCardDto } from "./dto/card.dto";
import {
	CreateChecklistItemDto,
	CreateCommentDto,
	UpdateChecklistItemDto,
} from "./dto/card-details.dto";

export interface CardFilterQuery {
	q?: string;
	assigneeId?: string;
	labelId?: string;
	due?: "overdue" | "upcoming" | "none";
}

const CARD_INCLUDE = {
	assignees: {
		include: {
			user: { select: { id: true, fullName: true, email: true } },
		},
	},
	labels: { include: { label: true } },
	checklist: { orderBy: { position: "asc" as const } },
	comments: {
		orderBy: { createdAt: "asc" as const },
		include: {
			author: { select: { id: true, fullName: true, email: true } },
		},
	},
};

@Injectable()
export class CardsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly audit: AuditService,
	) {}

	async findAll(boardId: string, filters: CardFilterQuery) {
		const where: Prisma.CardWhereInput = {
			list: { boardId, archived: false },
		};

		const q = filters.q?.trim();
		if (q) {
			where.OR = [
				{ title: { contains: q, mode: "insensitive" } },
				{ description: { contains: q, mode: "insensitive" } },
			];
		}

		if (filters.assigneeId) {
			where.assignees = { some: { userId: filters.assigneeId } };
		}

		if (filters.labelId) {
			where.labels = { some: { labelId: filters.labelId } };
		}

		if (filters.due === "none") {
			where.dueDate = null;
		} else if (filters.due === "overdue" || filters.due === "upcoming") {
			const startOfToday = new Date();
			startOfToday.setHours(0, 0, 0, 0);
			where.dueDate =
				filters.due === "overdue"
					? { lt: startOfToday }
					: { gte: startOfToday };
		}

		return this.prisma.card.findMany({
			where,
			orderBy: [{ list: { position: "asc" } }, { position: "asc" }],
			include: CARD_INCLUDE,
		});
	}

	async findOne(boardId: string, cardId: string) {
		const card = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
			include: CARD_INCLUDE,
		});
		if (!card) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}
		return card;
	}

	async create(boardId: string, actorId: string, dto: CreateCardDto) {
		const list = await this.prisma.list.findFirst({
			where: { id: dto.listId, boardId, archived: false },
			include: { _count: { select: { cards: true } } },
		});
		if (!list) {
			throw new NotFoundException(
				"Lista destino no encontrada en este tablero",
			);
		}

		// Validación obligatoria de límite WIP en servidor (RF-07)
		if (list.wipLimit !== null && list._count.cards >= list.wipLimit) {
			throw new ConflictException(
				`La lista "${list.title}" alcanzó su límite WIP (${list.wipLimit}/${list.wipLimit})`,
			);
		}

		const card = await this.prisma.card.create({
			data: {
				listId: list.id,
				title: dto.title.trim(),
				description: dto.description?.trim() ?? "",
				dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
				position: list._count.cards,
			},
			include: CARD_INCLUDE,
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Creó la tarjeta "${card.title}" en "${list.title}".`,
		});

		return card;
	}

	async update(
		boardId: string,
		cardId: string,
		actorId: string,
		dto: UpdateCardDto,
	) {
		const current = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
		});
		if (!current) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}

		if (dto.assigneeIds !== undefined && dto.assigneeIds.length > 0) {
			const validMembers = await this.prisma.boardMember.count({
				where: { boardId, userId: { in: dto.assigneeIds } },
			});
			if (validMembers !== dto.assigneeIds.length) {
				throw new BadRequestException(
					"Uno o más responsables no pertenecen a este tablero",
				);
			}
		}

		if (dto.labelIds !== undefined && dto.labelIds.length > 0) {
			const validLabels = await this.prisma.label.count({
				where: { boardId, id: { in: dto.labelIds } },
			});
			if (validLabels !== dto.labelIds.length) {
				throw new BadRequestException(
					"Una o más etiquetas no pertenecen a este tablero",
				);
			}
		}

		const updated = await this.prisma.card.update({
			where: { id: cardId },
			data: {
				...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
				...(dto.description !== undefined
					? { description: dto.description.trim() }
					: {}),
				...(dto.dueDate !== undefined
					? { dueDate: dto.dueDate ? new Date(dto.dueDate) : null }
					: {}),
				...(dto.assigneeIds !== undefined
					? {
							assignees: {
								deleteMany: {},
								create: dto.assigneeIds.map((userId) => ({ userId })),
							},
						}
					: {}),
				...(dto.labelIds !== undefined
					? {
							labels: {
								deleteMany: {},
								create: dto.labelIds.map((labelId) => ({ labelId })),
							},
						}
					: {}),
			},
			include: CARD_INCLUDE,
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Actualizó la tarjeta "${updated.title}".`,
		});

		return updated;
	}

	async move(
		boardId: string,
		cardId: string,
		actorId: string,
		dto: MoveCardDto,
	) {
		const card = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
			include: { list: true },
		});
		if (!card) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}

		const targetList = await this.prisma.list.findFirst({
			where: { id: dto.targetListId, boardId, archived: false },
			include: { _count: { select: { cards: true } } },
		});
		if (!targetList) {
			throw new NotFoundException(
				"Lista destino no encontrada en este tablero",
			);
		}

		const movingAcrossLists = card.listId !== targetList.id;

		// Bloqueo WIP en servidor al mover a otra lista (RF-07)
		if (
			movingAcrossLists &&
			targetList.wipLimit !== null &&
			targetList._count.cards >= targetList.wipLimit
		) {
			throw new ConflictException(
				`Movimiento bloqueado: "${targetList.title}" alcanzó su límite WIP (${targetList.wipLimit}/${targetList.wipLimit})`,
			);
		}

		await this.prisma.$transaction(async (tx) => {
			if (movingAcrossLists) {
				// Reindexar lista origen sin la tarjeta movida
				const sourceCards = await tx.card.findMany({
					where: { listId: card.listId, id: { not: card.id } },
					orderBy: { position: "asc" },
					select: { id: true },
				});
				for (let i = 0; i < sourceCards.length; i++) {
					await tx.card.update({
						where: { id: sourceCards[i].id },
						data: { position: i },
					});
				}
			}

			// Insertar en la posición deseada de la lista destino y reindexar
			const targetCards = await tx.card.findMany({
				where: { listId: targetList.id, id: { not: card.id } },
				orderBy: { position: "asc" },
				select: { id: true },
			});

			const insertIndex = Math.min(dto.position, targetCards.length);
			const nextOrder = [...targetCards.map((c) => c.id)];
			nextOrder.splice(insertIndex, 0, card.id);

			for (let i = 0; i < nextOrder.length; i++) {
				await tx.card.update({
					where: { id: nextOrder[i] },
					data: { listId: targetList.id, position: i },
				});
			}
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: movingAcrossLists
				? `Movió "${card.title}" de "${card.list.title}" a "${targetList.title}".`
				: `Reordenó "${card.title}" dentro de "${targetList.title}".`,
		});

		return this.findOne(boardId, cardId);
	}

	async remove(boardId: string, cardId: string, actorId: string) {
		const card = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
		});
		if (!card) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}

		await this.prisma.card.delete({ where: { id: cardId } });

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Eliminó la tarjeta "${card.title}".`,
		});

		return { message: "Tarjeta eliminada" };
	}

	async addChecklistItem(
		boardId: string,
		cardId: string,
		actorId: string,
		dto: CreateChecklistItemDto,
	) {
		const card = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
			include: { _count: { select: { checklist: true } } },
		});
		if (!card) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}

		const item = await this.prisma.checklistItem.create({
			data: {
				cardId,
				text: dto.text.trim(),
				position: card._count.checklist,
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Agregó un ítem al checklist de "${card.title}".`,
		});

		return item;
	}

	async updateChecklistItem(
		boardId: string,
		cardId: string,
		itemId: string,
		actorId: string,
		dto: UpdateChecklistItemDto,
	) {
		const item = await this.prisma.checklistItem.findFirst({
			where: { id: itemId, cardId, card: { list: { boardId } } },
			include: { card: { select: { title: true } } },
		});
		if (!item) {
			throw new NotFoundException("Ítem de checklist no encontrado");
		}

		const updated = await this.prisma.checklistItem.update({
			where: { id: itemId },
			data: {
				...(dto.text !== undefined ? { text: dto.text.trim() } : {}),
				...(dto.completed !== undefined ? { completed: dto.completed } : {}),
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Actualizó el checklist de "${item.card.title}".`,
		});

		return updated;
	}

	async removeChecklistItem(boardId: string, cardId: string, itemId: string) {
		const item = await this.prisma.checklistItem.findFirst({
			where: { id: itemId, cardId, card: { list: { boardId } } },
		});
		if (!item) {
			throw new NotFoundException("Ítem de checklist no encontrado");
		}

		await this.prisma.checklistItem.delete({ where: { id: itemId } });
		return { message: "Ítem eliminado" };
	}

	async addComment(
		boardId: string,
		cardId: string,
		actorId: string,
		dto: CreateCommentDto,
	) {
		const card = await this.prisma.card.findFirst({
			where: { id: cardId, list: { boardId } },
		});
		if (!card) {
			throw new NotFoundException("Tarjeta no encontrada en este tablero");
		}

		const comment = await this.prisma.comment.create({
			data: {
				cardId,
				authorId: actorId,
				content: dto.content.trim(),
			},
			include: {
				author: { select: { id: true, fullName: true, email: true } },
			},
		});

		await this.audit.log({
			boardId,
			actorId,
			actionType: AuditActionType.CARD,
			summary: `Comentó en la tarjeta "${card.title}".`,
		});

		return comment;
	}

	async removeComment(
		boardId: string,
		cardId: string,
		commentId: string,
		actorId: string,
	) {
		const comment = await this.prisma.comment.findFirst({
			where: { id: commentId, cardId, card: { list: { boardId } } },
		});
		if (!comment) {
			throw new NotFoundException("Comentario no encontrado");
		}

		// Solo el autor del comentario o un ADMIN del tablero puede borrarlo
		if (comment.authorId !== actorId) {
			const membership = await this.prisma.boardMember.findUnique({
				where: { boardId_userId: { boardId, userId: actorId } },
				select: { role: true },
			});
			if (membership?.role !== BoardRole.ADMIN) {
				throw new ForbiddenException(
					"Solo el autor o un administrador puede eliminar este comentario",
				);
			}
		}

		await this.prisma.comment.delete({ where: { id: commentId } });
		return { message: "Comentario eliminado" };
	}
}
