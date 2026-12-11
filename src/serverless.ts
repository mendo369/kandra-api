import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { Express, Request, Response } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module";

let cachedServer: Express | null = null;

async function bootstrapServer(): Promise<Express> {
	if (!cachedServer) {
		const app = await NestFactory.create(AppModule);

		app.use(helmet());
		app.setGlobalPrefix("api");

		const origins = process.env.FRONTEND_URL
			? process.env.FRONTEND_URL.split(",").map((o) => o.trim())
			: ["http://localhost:4200"];

		app.enableCors({
			origin: origins.length === 1 ? origins[0] : origins,
			credentials: true,
		});

		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true,
			}),
		);

		await app.init();
		cachedServer = app.getHttpAdapter().getInstance() as Express;
	}

	return cachedServer;
}

export default async function handler(req: Request, res: Response) {
	const server = await bootstrapServer();
	return server(req, res);
}
