export interface ConnectedUser {
  socketId: string;
  userId: string;
  nickname: string;
  isMuted: boolean;
}

export interface JoinRoomPayload {
  nickname: string;
}

export interface ParticipantDto {
  socketId: string;
  userId: string;
  nickname: string;
  isMuted: boolean;
}

export interface WebRtcOfferPayload {
  targetSocketId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface WebRtcAnswerPayload {
  targetSocketId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface WebRtcIceCandidatePayload {
  targetSocketId: string;
  candidate: RTCIceCandidateInit;
}

export interface UserMuteStatePayload {
  isMuted: boolean;
}