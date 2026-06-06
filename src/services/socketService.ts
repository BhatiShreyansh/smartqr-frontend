import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../constants';
import { StorageService } from '../utils/storage';

class SocketService {
  private socket: Socket | null = null;
  private currentShopId: string | null = null;

  /**
   * Connect to the Socket.IO server
   */
  public async connect(): Promise<void> {
    if (this.socket?.connected) {
      return;
    }

    const token = await StorageService.getAccessToken();
    
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token,
      },
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected to server:', this.socket?.id);
      
      // Re-join shop room if we had one
      if (this.currentShopId) {
        this.joinShop(this.currentShopId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('[Socket] Connection Error:', error);
    });
  }

  /**
   * Disconnect from the server
   */
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentShopId = null;
      console.log('[Socket] Disconnected manually');
    }
  }

  /**
   * Join a specific shop's room to receive its events
   */
  public joinShop(shopId: string): void {
    this.currentShopId = shopId;
    if (this.socket?.connected) {
      this.socket.emit('joinShop', shopId);
      console.log(`[Socket] Joined shop room: shop-${shopId}`);
    }
  }

  /**
   * Leave the current shop's room
   */
  public leaveShop(shopId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leaveShop', shopId);
      console.log(`[Socket] Left shop room: shop-${shopId}`);
    }
    this.currentShopId = null;
  }

  /**
   * Listen for an event
   */
  public on(eventName: string, callback: (...args: any[]) => void): void {
    if (!this.socket) {
      console.warn(`[Socket] Cannot listen to ${eventName}, socket not connected yet.`);
      return;
    }
    this.socket.on(eventName, callback);
  }

  /**
   * Stop listening for an event
   */
  public off(eventName: string, callback?: (...args: any[]) => void): void {
    if (!this.socket) return;
    if (callback) {
      this.socket.off(eventName, callback);
    } else {
      this.socket.off(eventName);
    }
  }
}

export const socketService = new SocketService();
export default socketService;
