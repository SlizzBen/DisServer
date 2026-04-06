import { ConnectedUser } from "./types";

export class RoomStore {
  private readonly users = new Map<string, ConnectedUser>();

  public addUser(user: ConnectedUser): void {
    this.users.set(user.socketId, user);
  }

  public removeUser(socketId: string): ConnectedUser | undefined {
    const user = this.users.get(socketId);
    this.users.delete(socketId);

    return user;
  }

  public getAllUsers(): ConnectedUser[] {
    return Array.from(this.users.values());
  }

  public getUserBySocketId(socketId: string): ConnectedUser | undefined {
    return this.users.get(socketId);
  }

  public updateMuteState(socketId: string, isMuted: boolean): ConnectedUser | undefined {
    const user = this.users.get(socketId);
    if (!user) {
      return undefined;
    }

    user.isMuted = isMuted;
    return user;
  }
}