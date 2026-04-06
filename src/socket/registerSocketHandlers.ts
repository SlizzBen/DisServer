import { Server, Socket } from "socket.io";
import { randomUUID } from "crypto";
import { RoomStore } from "./roomStore";
import {
  JoinRoomPayload,
  ParticipantDto,
  UserMuteStatePayload,
  WebRtcAnswerPayload,
  WebRtcIceCandidatePayload,
  WebRtcOfferPayload,
} from "./types";

const ROOM_ID = "main";

function toParticipantDto(
  socketId: string,
  userId: string,
  nickname: string,
  isMuted: boolean
): ParticipantDto {
  return {
    socketId,
    userId,
    nickname,
    isMuted,
  };
}

export function registerSocketHandlers(io: Server, roomStore: RoomStore): void {
  io.on("connection", (socket: Socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    socket.on("room:join", (payload: JoinRoomPayload) => {
      const nickname = payload?.nickname?.trim();

      if (!nickname) {
        socket.emit("room:error", { message: "Nickname is required" });
        return;
      }

      const existingUser = roomStore.getUserBySocketId(socket.id);
      if (existingUser) {
        return;
      }

      const userId = randomUUID();

      const newUser = {
        socketId: socket.id,
        userId,
        nickname,
        isMuted: false,
      };

      roomStore.addUser(newUser);
      socket.join(ROOM_ID);

      const participants = roomStore.getAllUsers().map((user) =>
        toParticipantDto(user.socketId, user.userId, user.nickname, user.isMuted)
      );

      socket.emit("room:participants", participants);

      socket.to(ROOM_ID).emit(
        "room:user-joined",
        toParticipantDto(newUser.socketId, newUser.userId, newUser.nickname, newUser.isMuted)
      );

      console.log(`[room] joined: ${nickname} (${socket.id})`);
    });

    socket.on("room:leave", () => {
      handleLeave(io, socket, roomStore);
    });

    socket.on("user:mute-state", (payload: UserMuteStatePayload) => {
      const updatedUser = roomStore.updateMuteState(socket.id, payload.isMuted);
      if (!updatedUser) {
        return;
      }

      io.to(ROOM_ID).emit("user:mute-state-changed", {
        socketId: updatedUser.socketId,
        isMuted: updatedUser.isMuted,
      });
    });

    socket.on("webrtc:offer", (payload: WebRtcOfferPayload) => {
      io.to(payload.targetSocketId).emit("webrtc:offer", {
        fromSocketId: socket.id,
        sdp: payload.sdp,
      });
    });

    socket.on("webrtc:answer", (payload: WebRtcAnswerPayload) => {
      io.to(payload.targetSocketId).emit("webrtc:answer", {
        fromSocketId: socket.id,
        sdp: payload.sdp,
      });
    });

    socket.on("webrtc:ice-candidate", (payload: WebRtcIceCandidatePayload) => {
      io.to(payload.targetSocketId).emit("webrtc:ice-candidate", {
        fromSocketId: socket.id,
        candidate: payload.candidate,
      });
    });

    socket.on("disconnect", () => {
      console.log(`[socket] disconnected: ${socket.id}`);
      handleLeave(io, socket, roomStore);
    });
  });
}

function handleLeave(io: Server, socket: Socket, roomStore: RoomStore): void {
  const removedUser = roomStore.removeUser(socket.id);
  socket.leave(ROOM_ID);

  if (!removedUser) {
    return;
  }

  io.to(ROOM_ID).emit("room:user-left", {
    socketId: removedUser.socketId,
    userId: removedUser.userId,
  });

  console.log(`[room] left: ${removedUser.nickname} (${removedUser.socketId})`);
}