import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { RoomStore } from "./socket/roomStore";
import { registerSocketHandlers } from "./socket/registerSocketHandlers";

const PORT = 3001;

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
  },
});

const roomStore = new RoomStore();

registerSocketHandlers(io, roomStore);

httpServer.listen(PORT, () => {
  console.log(`HTTP server running on http://localhost:${PORT}`);
});