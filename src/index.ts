import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { RoomStore } from "./socket/roomStore";
import { registerSocketHandlers } from "./socket/registerSocketHandlers";

const PORT = Number(process.env.PORT ?? 3001);
const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";

const app = express();

app.use(
  cors({
    origin: [CLIENT_URL],
    credentials: true,
  })
);

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: [CLIENT_URL],
    credentials: true,
  },
});

const roomStore = new RoomStore();

registerSocketHandlers(io, roomStore);

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`HTTP server running on port ${PORT}`);
});