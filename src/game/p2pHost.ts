import { CoopRoom } from './coopRoom';
import {
  COOP_MAX_PLAYERS,
  type ClientNetMsg,
  type CoopGameOverPayload,
  type CoopSnapshot,
  type RoomDetail,
  type ServerNetMsg,
  sanitizeDifficulty,
  sanitizeGameMode,
  sanitizeNickname,
  sanitizeRoomCode,
  sanitizeRoomName,
} from './netTypes';
import { sanitizePlayerStyle } from './playerStyle';
import type { CustomDifficultySettings, DifficultyId, GameMode, PlayerStyle, WeaponId } from './types';
import { DEFAULT_WEAPON_ID, isWeaponId } from './weapons';

export const MAX_SIGNAL_BYTES = 32768;
export const ICE_GATHER_TIMEOUT_MS = 3500;

export const LAN_ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
  iceCandidatePoolSize: 2,
};

/**
 * Checks whether an SDP contains at least one direct IPv4/IPv6 or srflx candidate
 * (instead of only obfuscated mDNS .local hostnames that often fail on phone hotspots).
 */
export function hasDirectIceCandidate(sdp: string): boolean {
  if (typeof sdp !== 'string') return false;
  const lines = sdp.split(/\r?\n/);
  for (const line of lines) {
    if (!line.startsWith('a=candidate:')) continue;
    const parts = line.trim().split(/\s+/);
    const ip = parts[4] ?? '';
    const typ = parts[7] ?? '';
    if (typ === 'srflx' || typ === 'relay') return true;
    if (ip && !ip.endsWith('.local') && (ip.includes('.') || ip.includes(':'))) return true;
  }
  return false;
}

export interface SignalPayload {
  v: 1;
  type: 'offer' | 'answer';
  sdp: string;
  code?: string;
}

const CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeLocalCode(): string {
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += CODE_ALPHA[Math.floor(Math.random() * CODE_ALPHA.length)];
  }
  return out;
}

function makePeerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  }
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
}

/**
 * Compact UTF-8 safe base64url encoder for manual LAN WebRTC invite/answer codes.
 */
export function encodeSignalCode(payload: SignalPayload): string {
  const json = JSON.stringify(payload);
  if (typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return Buffer.from(json, 'utf8').toString('base64url');
}

/**
 * Strictly validates and decodes a manual LAN WebRTC invite/answer code.
 */
export function decodeSignalCode(raw: string, expectedType?: 'offer' | 'answer'): SignalPayload | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/\s+/g, '');
  if (!cleaned || cleaned.length > MAX_SIGNAL_BYTES) return null;
  if (!/^[A-Za-z0-9\-_=]+$/.test(cleaned)) return null;
  try {
    let json = '';
    if (typeof atob === 'function') {
      const b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      json = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    } else {
      json = Buffer.from(cleaned, 'base64url').toString('utf8');
    }
    if (json.length > MAX_SIGNAL_BYTES) return null;
    const obj = JSON.parse(json) as Partial<SignalPayload>;
    if (!obj || typeof obj !== 'object') return null;
    if (obj.v !== 1) return null;
    if (obj.type !== 'offer' && obj.type !== 'answer') return null;
    if (expectedType && obj.type !== expectedType) return null;
    if (typeof obj.sdp !== 'string' || obj.sdp.trim().length < 20 || obj.sdp.length > MAX_SIGNAL_BYTES) return null;
    if (!obj.sdp.includes('v=0')) return null;
    const out: SignalPayload = { v: 1, type: obj.type, sdp: obj.sdp };
    if (typeof obj.code === 'string') {
      const cleanCode = sanitizeRoomCode(obj.code);
      if (cleanCode) out.code = cleanCode;
    }
    return out;
  } catch {
    return null;
  }
}

function waitForIceGather(pc: RTCPeerConnection, timeoutMs = ICE_GATHER_TIMEOUT_MS): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pc.removeEventListener('icegatheringstatechange', onState);
      pc.removeEventListener('icecandidate', onCand);
      window.clearTimeout(timer);
      resolve();
    };
    const onState = () => {
      if (pc.iceGatheringState === 'complete') finish();
    };
    const onCand = (ev: RTCPeerConnectionIceEvent) => {
      if (!ev.candidate) finish();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    pc.addEventListener('icegatheringstatechange', onState);
    pc.addEventListener('icecandidate', onCand);
  });
}

export interface P2pCallbacks {
  onRoleChange: (role: 'idle' | 'host' | 'guest') => void;
  onStatusText: (text: string) => void;
  onError: (msg: string | null) => void;
  onPlayerId: (id: string) => void;
  onRoomState: (room: RoomDetail | null) => void;
  onSnapshot: (snap: CoopSnapshot | null) => void;
  onGameOver: (summary: CoopGameOverPayload | null) => void;
  onPendingInviteChange: (code: string | null) => void;
  onGuestAnswerChange: (code: string | null) => void;
  onConnectedPeersChange: (count: number) => void;
}

interface HostPeerSlot {
  id: string;
  pc: RTCPeerConnection;
  dc: RTCDataChannel | null;
  rateWin: number;
  msgCount: number;
  inpCount: number;
  joined: boolean;
}

/**
 * Serverless LAN multiplayer controller:
 * - Host device runs CoopRoom at 30Hz and streams snapshots over WebRTC DataChannels.
 * - Guest device sends inputs over WebRTC DataChannel directly to host device.
 * - Zero game server and zero admin/console handlers exist on host or guest.
 */
export class P2pLanController {
  private cb: P2pCallbacks;
  private role: 'idle' | 'host' | 'guest' = 'idle';
  private myId = '';
  private myNick = 'Игрок';
  private myStyle: PlayerStyle = { color: '#2563EB', eyeStyle: 'classic' };
  private myWeapon: WeaponId = DEFAULT_WEAPON_ID;

  // Host state
  private room: CoopRoom | null = null;
  private peers = new Map<string, HostPeerSlot>();
  private pendingPeerId: string | null = null;
  private simTimer: number | null = null;
  private lastTickMs = 0;
  private lastSnapMs = 0;

  // Guest state
  private guestPc: RTCPeerConnection | null = null;
  private guestDc: RTCDataChannel | null = null;

  constructor(cb: P2pCallbacks) {
    this.cb = cb;
  }

  setProfile(nick: string, style: PlayerStyle, weaponId: WeaponId): void {
    this.myNick = sanitizeNickname(nick, 'Игрок');
    this.myStyle = sanitizePlayerStyle(style);
    this.myWeapon = isWeaponId(weaponId) ? weaponId : DEFAULT_WEAPON_ID;
  }

  getRole(): 'idle' | 'host' | 'guest' {
    return this.role;
  }

  private ensureWebRtc(): boolean {
    if (typeof RTCPeerConnection !== 'function') {
      this.cb.onError('Браузер не поддерживает прямое соединение (WebRTC).');
      return false;
    }
    return true;
  }

  private stopSimLoop(): void {
    if (this.simTimer !== null) {
      window.clearInterval(this.simTimer);
      this.simTimer = null;
    }
  }

  private startSimLoop(): void {
    this.stopSimLoop();
    this.lastTickMs = performance.now();
    this.lastSnapMs = this.lastTickMs;
    this.simTimer = window.setInterval(() => {
      const room = this.room;
      if (!room || room.status !== 'playing') return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;
      room.step(dt);
      if (now - this.lastSnapMs >= 50) {
        this.lastSnapMs = now;
        const snap = room.takeSnapshot();
        this.cb.onSnapshot(snap);
        this.broadcastHost({ type: 'coop:snapshot', snap });
      }
    }, 33);
  }

  private broadcastHost(msg: ServerNetMsg): void {
    const raw = JSON.stringify(msg);
    for (const slot of this.peers.values()) {
      if (slot.dc && slot.dc.readyState === 'open') {
        try {
          slot.dc.send(raw);
        } catch {
          // Ignore transient send error
        }
      }
    }
  }

  private sendToSlot(slot: HostPeerSlot, msg: ServerNetMsg): void {
    if (slot.dc && slot.dc.readyState === 'open') {
      try {
        slot.dc.send(JSON.stringify(msg));
      } catch {
        // Ignore
      }
    }
  }

  private emitHostRoomState(): void {
    if (!this.room) return;
    const detail = this.room.getDetail();
    this.cb.onRoomState(detail);
    this.broadcastHost({ type: 'room:state', room: detail });
    this.cb.onConnectedPeersChange(this.countOpenPeers());
  }

  private countOpenPeers(): number {
    let n = 0;
    for (const slot of this.peers.values()) {
      if (slot.dc && slot.dc.readyState === 'open') n += 1;
    }
    return n;
  }

  private checkHostRate(slot: HostPeerSlot, isInput: boolean): boolean {
    const now = performance.now();
    if (now - slot.rateWin >= 1000) {
      slot.rateWin = now;
      slot.msgCount = 0;
      slot.inpCount = 0;
    }
    if (isInput) {
      slot.inpCount += 1;
      return slot.inpCount <= 90;
    }
    slot.msgCount += 1;
    return slot.msgCount <= 25;
  }

  private handleHostPeerMsg(slot: HostPeerSlot, rawText: string): void {
    const room = this.room;
    if (!room) return;
    let msg: ClientNetMsg;
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.type !== 'string') return;
      msg = parsed as ClientNetMsg;
    } catch {
      return;
    }
    if (!this.checkHostRate(slot, msg.type === 'coop:input')) return;

    switch (msg.type) {
      case 'hello': {
        if (!slot.joined) {
          if (room.playerCount >= COOP_MAX_PLAYERS) {
            this.sendToSlot(slot, { type: 'room:error', message: 'Комната заполнена (максимум 4 игрока).' });
            return;
          }
          const ok = room.addPlayer({
            id: slot.id,
            nick: sanitizeNickname(msg.nick, `Игрок ${room.playerCount + 1}`),
            style: sanitizePlayerStyle(msg.style),
            weaponId: isWeaponId(msg.weaponId) ? msg.weaponId : DEFAULT_WEAPON_ID,
          });
          if (!ok) {
            this.sendToSlot(slot, { type: 'room:error', message: 'Не удалось войти в комнату.' });
            return;
          }
          slot.joined = true;
        }
        this.sendToSlot(slot, { type: 'welcome', playerId: slot.id });
        this.emitHostRoomState();
        if (room.status === 'playing') {
          this.sendToSlot(slot, { type: 'coop:snapshot', snap: room.takeSnapshot() });
        }
        return;
      }
      case 'coop:ready': {
        if (!slot.joined || room.status !== 'waiting') return;
        if (room.setReady(slot.id, Boolean(msg.ready))) {
          this.emitHostRoomState();
        }
        return;
      }
      case 'coop:input': {
        if (!slot.joined || room.status !== 'playing') return;
        room.setInput(slot.id, msg.input);
        return;
      }
      case 'coop:pickUpgrade': {
        if (!slot.joined || room.status !== 'playing' || typeof msg.id !== 'string') return;
        const valid = new Set(['damage', 'fireRate', 'multishot', 'magazine', 'reload', 'pierce', 'vitality', 'crit']);
        if (!valid.has(msg.id)) return;
        room.pickUpgrade(slot.id, msg.id);
        return;
      }
      case 'room:leave': {
        this.removeHostPeer(slot.id);
        return;
      }
      default:
        // Guests cannot start matches, change settings, or run any admin/console commands.
        return;
    }
  }

  private removeHostPeer(peerId: string): void {
    const slot = this.peers.get(peerId);
    if (!slot) return;
    this.peers.delete(peerId);
    if (this.pendingPeerId === peerId) {
      this.pendingPeerId = null;
      this.cb.onPendingInviteChange(null);
    }
    try { slot.dc?.close(); } catch { /* ignore */ }
    try { slot.pc.close(); } catch { /* ignore */ }
    if (this.room && slot.joined) {
      this.room.removePlayer(peerId);
      this.emitHostRoomState();
    } else {
      this.cb.onConnectedPeersChange(this.countOpenPeers());
    }
  }

  createHostRoom(
    name: string,
    mode: GameMode,
    difficulty: DifficultyId,
    customSettings: CustomDifficultySettings
  ): void {
    if (!this.ensureWebRtc()) return;
    this.leave();
    this.role = 'host';
    this.myId = makePeerId();
    const code = makeLocalCode();
    const hostName = sanitizeRoomName(name, this.myNick);
    this.room = new CoopRoom(
      code,
      { id: this.myId, nick: this.myNick, style: this.myStyle, weaponId: this.myWeapon },
      {
        name: hostName,
        mode: sanitizeGameMode(mode),
        difficulty: sanitizeDifficulty(difficulty),
        customSettings,
      },
      (summary) => {
        this.cb.onGameOver(summary);
        this.broadcastHost({ type: 'coop:gameover', summary });
        this.emitHostRoomState();
      }
    );
    this.cb.onRoleChange('host');
    this.cb.onPlayerId(this.myId);
    this.cb.onError(null);
    this.cb.onStatusText('Этот ПК — сервер');
    this.emitHostRoomState();
  }

  async createInviteCode(): Promise<string | null> {
    if (this.role !== 'host' || !this.room) return null;
    if (this.room.playerCount >= COOP_MAX_PLAYERS) {
      this.cb.onError('Комната заполнена (максимум 4 игрока).');
      return null;
    }
    if (this.pendingPeerId) {
      this.removeHostPeer(this.pendingPeerId);
    }
    this.cb.onError(null);
    this.cb.onStatusText('Создание кода приглашения...');

    const peerId = makePeerId();
    const pc = new RTCPeerConnection(LAN_ICE_CONFIG);
    const dc = pc.createDataChannel('game', { ordered: false, maxRetransmits: 2 });
    const slot: HostPeerSlot = {
      id: peerId,
      pc,
      dc,
      rateWin: performance.now(),
      msgCount: 0,
      inpCount: 0,
      joined: false,
    };
    this.peers.set(peerId, slot);
    this.pendingPeerId = peerId;

    dc.onopen = () => {
      if (this.pendingPeerId === peerId) {
        this.pendingPeerId = null;
        this.cb.onPendingInviteChange(null);
      }
      this.cb.onError(null);
      this.cb.onStatusText('Игрок подключён по локальной сети');
      this.cb.onConnectedPeersChange(this.countOpenPeers());
    };
    dc.onmessage = (ev) => {
      if (typeof ev.data === 'string') {
        this.handleHostPeerMsg(slot, ev.data);
      }
    };
    dc.onclose = () => {
      this.removeHostPeer(peerId);
    };
    pc.oniceconnectionstatechange = () => {
      const st = pc.iceConnectionState;
      if (st === 'checking') {
        this.cb.onStatusText('Поиск пути в Wi-Fi / точке доступа...');
      } else if (st === 'failed') {
        this.cb.onError('Сеть заблокировала прямое соединение (часто бывает на точке доступа телефона или Wi-Fi с изоляцией клиентов). Попробуйте общий роутер без изоляции или отключите VPN.');
        this.removeHostPeer(peerId);
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'closed') {
        this.removeHostPeer(peerId);
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitForIceGather(pc);
      const localSdp = pc.localDescription?.sdp;
      if (!localSdp) throw new Error('empty SDP');
      const encoded = encodeSignalCode({ v: 1, type: 'offer', sdp: localSdp, code: this.room.code });
      this.cb.onPendingInviteChange(encoded);
      if (hasDirectIceCandidate(localSdp)) {
        this.cb.onStatusText('Отправьте код другу и вставьте его ответ');
      } else {
        this.cb.onStatusText('Внимание: браузер скрыл IP (.local). Если не подключится — отключите VPN или смените сеть.');
      }
      return encoded;
    } catch {
      this.removeHostPeer(peerId);
      this.cb.onError('Не удалось создать код приглашения.');
      return null;
    }
  }

  async acceptAnswerCode(raw: string): Promise<boolean> {
    if (this.role !== 'host' || !this.pendingPeerId) {
      this.cb.onError('Сначала создайте код приглашения.');
      return false;
    }
    const decoded = decodeSignalCode(raw, 'answer');
    if (!decoded) {
      this.cb.onError('Неверный код ответа от друга.');
      return false;
    }
    const slot = this.peers.get(this.pendingPeerId);
    if (!slot) {
      this.cb.onError('Ожидание подключения сброшено, создайте новый код.');
      return false;
    }
    try {
      await slot.pc.setRemoteDescription({ type: 'answer', sdp: decoded.sdp });
      this.cb.onError(null);
      this.cb.onStatusText('Соединение устанавливается...');
      return true;
    } catch {
      this.cb.onError('Не удалось применить код ответа.');
      return false;
    }
  }

  async acceptInviteAsGuest(raw: string): Promise<string | null> {
    if (!this.ensureWebRtc()) return null;
    const decoded = decodeSignalCode(raw, 'offer');
    if (!decoded) {
      this.cb.onError('Неверный код приглашения от хоста.');
      return null;
    }
    this.leave();
    this.role = 'guest';
    this.cb.onRoleChange('guest');
    this.cb.onError(null);
    this.cb.onStatusText('Создание кода ответа...');

    const pc = new RTCPeerConnection(LAN_ICE_CONFIG);
    this.guestPc = pc;

    pc.ondatachannel = (ev) => {
      const dc = ev.channel;
      this.guestDc = dc;
      dc.onopen = () => {
        this.cb.onError(null);
        this.cb.onStatusText('Подключено к ПК-хосту');
        this.cb.onGuestAnswerChange(null);
        this.sendClientMsg({
          type: 'hello',
          nick: this.myNick,
          style: this.myStyle,
          weaponId: this.myWeapon,
        });
      };
      dc.onmessage = (mev) => {
        if (typeof mev.data !== 'string') return;
        this.handleGuestMsg(mev.data);
      };
      dc.onclose = () => {
        if (this.guestDc === dc) {
          this.cb.onStatusText('Соединение с хостом закрыто');
          this.leave();
        }
      };
    };
    pc.oniceconnectionstatechange = () => {
      const st = pc.iceConnectionState;
      if (st === 'checking') {
        this.cb.onStatusText('Подключение по Wi-Fi / точке доступа...');
      } else if (st === 'failed' && this.role === 'guest') {
        this.cb.onError('Сеть заблокировала прямое соединение. Отключите VPN или попробуйте другую Wi-Fi сеть без изоляции клиентов.');
        this.leave();
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'closed' && this.role === 'guest') {
        this.leave();
      }
    };

    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: decoded.sdp });
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitForIceGather(pc);
      const localSdp = pc.localDescription?.sdp;
      if (!localSdp) throw new Error('empty answer SDP');
      const encoded = encodeSignalCode({ v: 1, type: 'answer', sdp: localSdp, code: decoded.code });
      this.cb.onGuestAnswerChange(encoded);
      if (hasDirectIceCandidate(localSdp)) {
        this.cb.onStatusText('Отправьте этот код ответа хосту');
      } else {
        this.cb.onStatusText('Внимание: браузер скрыл IP (.local). При сбое отключите VPN или смените Wi-Fi сеть.');
      }
      return encoded;
    } catch {
      this.leave();
      this.cb.onError('Не удалось обработать код приглашения.');
      return null;
    }
  }

  private handleGuestMsg(rawText: string): void {
    let msg: ServerNetMsg;
    try {
      msg = JSON.parse(rawText) as ServerNetMsg;
    } catch {
      return;
    }
    if (msg.type === 'welcome') {
      this.myId = msg.playerId;
      this.cb.onPlayerId(msg.playerId);
    } else if (msg.type === 'room:state') {
      this.cb.onRoomState(msg.room);
      if (msg.room.status === 'waiting') {
        this.cb.onSnapshot(null);
        this.cb.onGameOver(null);
      } else if (msg.room.status === 'playing') {
        this.cb.onGameOver(null);
      }
    } else if (msg.type === 'room:error') {
      this.cb.onError(msg.message);
    } else if (msg.type === 'coop:snapshot') {
      this.cb.onSnapshot(msg.snap);
    } else if (msg.type === 'coop:gameover') {
      this.cb.onGameOver(msg.summary);
    }
  }

  private sendClientMsg(msg: ClientNetMsg): void {
    if (this.guestDc && this.guestDc.readyState === 'open') {
      try {
        this.guestDc.send(JSON.stringify(msg));
      } catch {
        // Ignore transient drop
      }
    }
  }

  updateSettings(mode: GameMode, difficulty: DifficultyId, customSettings?: CustomDifficultySettings): void {
    if (this.role !== 'host' || !this.room) return;
    if (this.room.updateSettings(this.myId, { mode, difficulty, customSettings })) {
      this.emitHostRoomState();
    }
  }

  setReady(ready: boolean): void {
    if (this.role === 'host' && this.room) {
      if (this.room.setReady(this.myId, ready)) this.emitHostRoomState();
    } else if (this.role === 'guest') {
      this.sendClientMsg({ type: 'coop:ready', ready });
    }
  }

  startMatch(): void {
    if (this.role !== 'host' || !this.room) return;
    if (this.room.startMatch(this.myId)) {
      this.cb.onGameOver(null);
      this.emitHostRoomState();
      const snap = this.room.takeSnapshot();
      this.cb.onSnapshot(snap);
      this.broadcastHost({ type: 'coop:snapshot', snap });
      this.startSimLoop();
    }
  }

  returnToLobby(): void {
    if (this.role !== 'host' || !this.room) return;
    this.stopSimLoop();
    if (this.room.returnToLobby(this.myId)) {
      this.cb.onSnapshot(null);
      this.cb.onGameOver(null);
      this.emitHostRoomState();
    }
  }

  sendInput(input: unknown): void {
    if (this.role === 'host' && this.room) {
      this.room.setInput(this.myId, input);
    } else if (this.role === 'guest') {
      this.sendClientMsg({ type: 'coop:input', input: input as ClientNetMsg extends { type: 'coop:input'; input: infer I } ? I : never });
    }
  }

  pickUpgrade(id: import('./types').UpgradeId): void {
    if (this.role === 'host' && this.room) {
      this.room.pickUpgrade(this.myId, id);
    } else if (this.role === 'guest') {
      this.sendClientMsg({ type: 'coop:pickUpgrade', id });
    }
  }

  leave(): void {
    this.stopSimLoop();
    if (this.role === 'guest') {
      this.sendClientMsg({ type: 'room:leave' });
      try { this.guestDc?.close(); } catch { /* ignore */ }
      try { this.guestPc?.close(); } catch { /* ignore */ }
      this.guestDc = null;
      this.guestPc = null;
    } else if (this.role === 'host') {
      for (const slot of this.peers.values()) {
        try { slot.dc?.close(); } catch { /* ignore */ }
        try { slot.pc.close(); } catch { /* ignore */ }
      }
      this.peers.clear();
      this.room = null;
      this.pendingPeerId = null;
    }
    this.role = 'idle';
    this.cb.onRoleChange('idle');
    this.cb.onPendingInviteChange(null);
    this.cb.onGuestAnswerChange(null);
    this.cb.onConnectedPeersChange(0);
    this.cb.onRoomState(null);
    this.cb.onSnapshot(null);
    this.cb.onGameOver(null);
    this.cb.onStatusText('Не запущено');
  }
}
