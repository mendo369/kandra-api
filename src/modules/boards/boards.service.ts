import {
	ConflictException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { AuditActionType, BoardRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateBoardDto } from "./dto/create-board.dto";
import { CreateLabelDto, UpdateBoardDto } from "./dto/update-board.dto";

@Injectable()
export class BoardsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly audit: AuditService,
	) {}

	async findAllForUser(userId: string, archived: boolean) {
		const memberships = await this.prisma.boardMember.findMany({
			where: {
				userId,
				board: { archived },
			},
			include: {
				board: {
					include: {
						_count: {
							select: {
								members: true,
								lists: { where: { archived: false } },
							},
						},
					},
				},
			},
			orderBy: { board: { updatedAt: "desc" } },
		});

		return memberships.map((m) => ({
			...m.board,
			myRole: m.role,
		}));
	}

	async create(userId: string, dto: CreateBoardDto) {
		const board = await this.prisma.board.create({
			data: {
				name: dto.name.trim(),
				description: dto.description?.trim() ?? "",
				members: {
					create: { userId, role: BoardRole.ADMIN },
				},
				lists: {
					create: [
						{ title: "Por hacer", position: 0 },
						{ title: "En progreso", position: 1, wipLimit: 3 },
						{ title: "Hecho", position: 2 },
					],
				},
				labels: {
					create: [
						{ name: "Frontend", color: "blue" },
						{ name: "Backend", color: "emerald" },
						{ name: "Base de datos", color: "amber" },
						{ name: "Urgente", color: "rose" },
					],
				},
			},
			include: {
				_count: { select: { members: true, lists: true } },
			},
		});

		await this.audit.log({
			boardId: board.id,
			actorId: userId,
			actionType: AuditActionType.BOARD,
			summary: `Creó el tablero "${board.name}".`,
		});

		return { ...board, myRole: BoardRole.ADMIN };
	}

	async findOne(boardId: string, userId: string) {
		const board = await this.prisma.board.findUnique({
			where: { id: boardId },
			include: {
				labels: true,
				members: {
					include: {
						user: { select: { id: true, fullName: true, email: true } },
					},
					orderBy: { joinedAt: "asc" },
				},
				lists: {
					where: { archived: false },
					orderBy: { position: "asc" },
					include: {
						cards: {
							orderBy: { position: "asc" },
							include: {
								assignees: {
									include: {
										user: { select: { id: true, fullName: true, email: true } },
									},
								},
								labels: { include: { label: true } },
								checklist: { orderBy: { position: "asc" } },
								_count: { select: { comments: true } },
							},
						},
					},
				},
			},
		});

		if (!board) {
			throw new NotFoundException("Tablero no encontrado");
		}

		const myMembership = board.members.find((m) => m.userId === userId);
		return {
			...board,
			myRole: myMembership?.role ?? null,
		};
	}

	async update(boardId: string, userId: string, dto: UpdateBoardDto) {
		const updated = await this.prisma.board.update({
			where: { id: boardId },
			data: {
				...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
				...(dto.description !== undefined
					? { description: dto.description.trim() }
					: {}),
			},
		});

		await this.audit.log({
			boardId,
			actorId: userId,
			actionType: AuditActionType.BOARD,
			summary: `Actualizó el tablero "${updated.name}".`,
		});

		return updated;
	}

	async setArchived(boardId: string, userId: string, archived: boolean) {
		const updated = await this.prisma.board.update({
			where: { id: boardId },
			data: { archived },
		});

		await this.audit.log({
			boardId,
			actorId: userId,
			actionType: AuditActionType.BOARD,
			summary: archived
				? `Archivó el tablero "${updated.name}".`
				: `Restauró el tablero "${updated.name}".`,
		});

		return updated;
	}

	async createLabel(boardId: string, dto: CreateLabelDto) {
		const name = dto.name.trim();
		const existing = await this.prisma.label.findUnique({
			where: { boardId_name: { boardId, name } },
		});
		if (existing) {
			throw new ConflictException("Ya existe una etiqueta con ese nombre");
		}
		return this.prisma.label.create({
			data: { boardId, name, color: dto.color.trim() },
		});
	}

	async removeLabel(boardId: string, labelId: string) {
		const label = await this.prisma.label.findFirst({
			where: { id: labelId, boardId },
		});
		if (!label) {
			throw new NotFoundException("Etiqueta no encontrada en este tablero");
		}
		await this.prisma.label.delete({ where: { id: labelId } });
		return { message: "Etiqueta eliminada" };
	}
}
