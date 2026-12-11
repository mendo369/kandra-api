import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { Express, Request, Response } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { setupSwagger } from "./swagger";

let cachedServer: Express | null = null;

async function bootstrapServer(): Promise<Express> {
	if (!cachedServer) {
		const app = await NestFactory.create(AppModule);

		app.use(helmet({ contentSecurityPolicy: false }));
		app.setGlobalPrefix("api");

		const rawOrigins = process.env.FRONTEND_URL?.trim();
		const corsOrigin =
			rawOrigins === "*"
				? true
				: rawOrigins
					? rawOrigins.split(",").map((o) => o.trim())
					: ["http://localhost:4200"];

		app.enableCors({
			origin: corsOrigin,
			credentials: true,
		});

		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true,
			}),
		);

		setupSwagger(app);

		await app.init();
		cachedServer = app.getHttpAdapter().getInstance() as Express;
	}

	return cachedServer;
}

export default async function handler(req: Request, res: Response) {
	const server = await bootstrapServer();
	return server(req, res);
}
