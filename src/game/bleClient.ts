import {
  type ClientNetMsg,
  type CoopGameOverPayload,
  type CoopSnapshot,
  type RoomDetail,
  type ServerNetMsg,
  sanitizeNickname,
} from './netTypes';
import { sanitizePlayerStyle } from './playerStyle';
import type { PlayerStyle, WeaponId } from './types';
import { DEFAULT_WEAPON_ID, isWeaponId } from './weapons';

/**
 * Standard Nordic UART Service (NUS) UUIDs used by BLE serial/game bridges
 * (ESP32, Arduino, Raspberry Pi, native companion apps acting as BLE GATT Server).
 */
export const BLE_UART_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const BLE_UART_TX_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e'; // Central -> Peripheral (write)
export const BLE_UART_RX_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e'; // Peripheral -> Central (notify)

export const BLE_CHUNK_SIZE = 20;
export const BLE_MAX_FRAME_BYTES = 32768;

export type BleUnavailableReason = 'ok' | 'unsupported' | 'file_protocol' | 'insecure_context';

export interface BleAvailability {
  available: boolean;
  reason: BleUnavailableReason;
  message: string;
}

interface BleEnvInput {
  hasNavigatorBluetooth?: boolean;
  isSecureContext?: boolean;
  protocol?: string;
}

/**
 * Pure check for Web Bluetooth availability so we give honest diagnostics
 * on file://, http://, Safari, and Firefox.
 */
export function checkBleAvailability(env?: BleEnvInput): BleAvailability {
  const protocol =
    env?.protocol ?? (typeof window !== 'undefined' ? window.location.protocol : '');
  const isSecureContext =
    env?.isSecureContext ?? (typeof window !== 'undefined' ? window.isSecureContext : false);
  const hasNavBt =
    env?.hasNavigatorBluetooth ??
    (typeof navigator !== 'undefined' &&
      Boolean((navigator as Navigator & { bluetooth?: unknown }).bluetooth));

  if (protocol === 'file:') {
    return {
      available: false,
      reason: 'file_protocol',
      message:
        'Браузер отключает Bluetooth при открытии локального файла (file://). Откройте игру через https:// или localhost в Chrome/Edge.',
    };
  }
  if (!isSecureContext) {
    return {
      available: false,
      reason: 'insecure_context',
      message:
        'Для Web Bluetooth нужен защищённый адрес (https:// или http://localhost). По обычному http:// Bluetooth заблокирован браузером.',
    };
  }
  if (!hasNavBt) {
    return {
      available: false,
      reason: 'unsupported',
      message:
        'Этот браузер не поддерживает Web Bluetooth (Safari и Firefox не поддерживают). Используйте Chrome, Edge или Opera.',
    };
  }
  return {
    available: true,
    reason: 'ok',
    message: 'Web Bluetooth доступен (режим клиента для подключения к BLE-хосту).',
  };
}

/**
 * Encodes a JSON line and splits it into BLE ATT-safe chunks (<= chunkSize bytes).
 */
export function splitBleFrames(text: string, chunkSize = BLE_CHUNK_SIZE): Uint8Array[] {
  const safeSize = Math.max(1, Math.min(512, Math.floor(chunkSize)));
  const encoded = new TextEncoder().encode(`${text}\n`);
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < encoded.length; i += safeSize) {
    chunks.push(encoded.slice(i, i + safeSize));
  }
  return chunks;
}

/**
 * Reassembles newline-delimited UTF-8 JSON frames arriving across BLE notifications.
 * Drops oversized frames safely to prevent unbounded memory growth.
 */
export class BleFrameReassembler {
  private buffer = '';
  private dropping = false;
  private maxBytes: number;

  constructor(maxBytes = BLE_MAX_FRAME_BYTES) {
    this.maxBytes = Math.max(64, maxBytes);
  }

  push(data: Uint8Array | ArrayBuffer | DataView): string[] {
    const bytes =
      data instanceof Uint8Array
        ? data
        : data instanceof ArrayBuffer
          ? new Uint8Array(data)
          : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);

    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const out: string[] = [];
    let start = 0;

    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) === 10) {
        const segment = text.slice(start, i);
        if (!this.dropping) {
          const line = (this.buffer + segment).trim();
          if (line && line.length <= this.maxBytes) out.push(line);
        }
        this.buffer = '';
        this.dropping = false;
        start = i + 1;
      }
    }

    const tail = text.slice(start);
    if (!this.dropping && tail) {
      if (this.buffer.length + tail.length > this.maxBytes) {
        this.buffer = '';
        this.dropping = true;
      } else {
        this.buffer += tail;
      }
    }

    return out;
  }

  reset(): void {
    this.buffer = '';
    this.dropping = false;
  }
}

interface MinimalBleCharacteristic {
  addEventListener: (type: string, listener: (ev: Event) => void) => void;
  removeEventListener: (type: string, listener: (ev: Event) => void) => void;
  startNotifications: () => Promise<MinimalBleCharacteristic>;
  stopNotifications?: () => Promise<MinimalBleCharacteristic>;
  writeValueWithoutResponse?: (value: BufferSource) => Promise<void>;
  writeValue: (value: BufferSource) => Promise<void>;
  value?: DataView;
}

interface MinimalBleService {
  getCharacteristic: (uuid: string) => Promise<MinimalBleCharacteristic>;
}

interface MinimalBleGatt {
  connected: boolean;
  connect: () => Promise<MinimalBleGatt>;
  disconnect: () => void;
  getPrimaryService: (uuid: string) => Promise<MinimalBleService>;
}

interface MinimalBleDevice {
  name?: string;
  gatt?: MinimalBleGatt;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

interface MinimalNavigatorBluetooth {
  requestDevice: (options: Record<string, unknown>) => Promise<MinimalBleDevice>;
}

export interface BleClientCallbacks {
  onStatusChange: (status: 'idle' | 'scanning' | 'connecting' | 'connected' | 'error') => void;
  onStatusText: (text: string) => void;
  onDeviceName: (name: string | null) => void;
  onError: (msg: string | null) => void;
  onPlayerId: (id: string) => void;
  onRoomState: (room: RoomDetail | null) => void;
  onSnapshot: (snap: CoopSnapshot | null) => void;
  onGameOver: (summary: CoopGameOverPayload | null) => void;
}

/**
 * Real Web Bluetooth GATT Central client.
 * Important browser limitation: browsers cannot act as BLE GATT Servers,
 * so this connects to an external BLE peripheral implementing Nordic UART Service.
 * Zero admin/console handlers exist.
 */
export class BleCoopClient {
  private cb: BleClientCallbacks;
  private device: MinimalBleDevice | null = null;
  private txChar: MinimalBleCharacteristic | null = null;
  private rxChar: MinimalBleCharacteristic | null = null;
  private reassembler = new BleFrameReassembler();
  private connected = false;
  private writing = false;
  private writeQueue: Uint8Array[] = [];
  private pendingInputJson: string | null = null;
  private myNick = 'Игрок';
  private myStyle: PlayerStyle = { color: '#2563EB', eyeStyle: 'classic' };
  private myWeapon: WeaponId = DEFAULT_WEAPON_ID;

  private readonly onDisconnectedBound = () => {
    this.cleanupSocketState();
    this.cb.onStatusChange('idle');
    this.cb.onStatusText('Bluetooth-устройство отключено');
    this.cb.onDeviceName(null);
    this.cb.onRoomState(null);
    this.cb.onSnapshot(null);
    this.cb.onGameOver(null);
  };

  private readonly onRxValueBound = (ev: Event) => {
    const target = ev.target as MinimalBleCharacteristic | null;
    if (!target?.value) return;
    const frames = this.reassembler.push(target.value);
    for (const line of frames) {
      this.handleIncomingLine(line);
    }
  };

  constructor(cb: BleClientCallbacks) {
    this.cb = cb;
  }

  setProfile(nick: string, style: PlayerStyle, weaponId: WeaponId): void {
    this.myNick = sanitizeNickname(nick, 'Игрок');
    this.myStyle = sanitizePlayerStyle(style);
    this.myWeapon = isWeaponId(weaponId) ? weaponId : DEFAULT_WEAPON_ID;
  }

  isConnected(): boolean {
    return this.connected;
  }

  async connect(showAllDevices = false): Promise<boolean> {
    const avail = checkBleAvailability();
    if (!avail.available) {
      this.cb.onStatusChange('error');
      this.cb.onError(avail.message);
      this.cb.onStatusText(avail.reason === 'file_protocol' ? 'Недоступно в file://' : 'BLE недоступен');
      return false;
    }

    const bt = (navigator as Navigator & { bluetooth?: MinimalNavigatorBluetooth }).bluetooth;
    if (!bt) {
      this.cb.onError('Web Bluetooth API недоступен в этом браузере.');
      return false;
    }

    this.disconnect();
    this.cb.onError(null);
    this.cb.onStatusChange('scanning');
    this.cb.onStatusText('Выбор Bluetooth-устройства...');

    try {
      const options: Record<string, unknown> = showAllDevices
        ? { acceptAllDevices: true, optionalServices: [BLE_UART_SERVICE_UUID] }
        : { filters: [{ services: [BLE_UART_SERVICE_UUID] }] };

      const device = await bt.requestDevice(options);
      if (!device.gatt) {
        throw new Error('no gatt');
      }
      this.device = device;
      device.addEventListener('gattserverdisconnected', this.onDisconnectedBound);
      this.cb.onStatusChange('connecting');
      this.cb.onStatusText(`Подключение к ${device.name || 'BLE-устройству'}...`);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(BLE_UART_SERVICE_UUID);
      const tx = await service.getCharacteristic(BLE_UART_TX_UUID);
      const rx = await service.getCharacteristic(BLE_UART_RX_UUID);

      this.txChar = tx;
      this.rxChar = rx;
      this.reassembler.reset();
      rx.addEventListener('characteristicvaluechanged', this.onRxValueBound);
      await rx.startNotifications();

      this.connected = true;
      const devLabel = device.name || 'BLE-хост';
      this.cb.onDeviceName(devLabel);
      this.cb.onStatusChange('connected');
      this.cb.onStatusText(`Подключено: ${devLabel}`);
      this.cb.onError(null);

      this.sendMsg({
        type: 'hello',
        nick: this.myNick,
        style: this.myStyle,
        weaponId: this.myWeapon,
      });
      return true;
    } catch (err) {
      const errName = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
      this.cleanupSocketState();
      if (errName === 'NotFoundError') {
        this.cb.onStatusChange('idle');
        this.cb.onStatusText('Устройство не выбрано');
        return false;
      }
      if (errName === 'SecurityError') {
        this.cb.onStatusChange('error');
        this.cb.onError('Браузер заблокировал доступ к Bluetooth (нужны https:// и разрешение пользователя).');
        this.cb.onStatusText('Доступ запрещён');
        return false;
      }
      this.cb.onStatusChange('error');
      this.cb.onError(
        'Не удалось подключиться к Nordic UART Service (6e400001-...). Убедитесь, что устройство работает как BLE-хост.'
      );
      this.cb.onStatusText('Ошибка подключения');
      return false;
    }
  }

  private handleIncomingLine(raw: string): void {
    let msg: ServerNetMsg;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.type !== 'string') return;
      msg = parsed as ServerNetMsg;
    } catch {
      return;
    }
    if (msg.type === 'welcome') {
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
    // Any unknown/admin/console messages are strictly ignored.
  }

  sendMsg(msg: ClientNetMsg): void {
    if (!this.connected || !this.txChar) return;
    if (msg.type === 'coop:input') {
      this.pendingInputJson = JSON.stringify(msg);
      void this.flushWrites();
      return;
    }
    const chunks = splitBleFrames(JSON.stringify(msg), BLE_CHUNK_SIZE);
    if (this.writeQueue.length < 120) {
      this.writeQueue.push(...chunks);
    }
    void this.flushWrites();
  }

  private async flushWrites(): Promise<void> {
    if (this.writing || !this.txChar || !this.connected) return;
    this.writing = true;
    try {
      while (this.connected && this.txChar) {
        if (this.writeQueue.length === 0) {
          if (!this.pendingInputJson) break;
          const inpJson = this.pendingInputJson;
          this.pendingInputJson = null;
          this.writeQueue.push(...splitBleFrames(inpJson, BLE_CHUNK_SIZE));
        }
        const chunk = this.writeQueue.shift();
        if (!chunk) continue;
        const buf = chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer;
        if (typeof this.txChar.writeValueWithoutResponse === 'function') {
          await this.txChar.writeValueWithoutResponse(buf);
        } else {
          await this.txChar.writeValue(buf);
        }
      }
    } catch {
      // Transient GATT write errors are dropped; disconnect event handles lost link.
    } finally {
      this.writing = false;
    }
  }

  setReady(ready: boolean): void {
    this.sendMsg({ type: 'coop:ready', ready });
  }

  sendInput(input: unknown): void {
    this.sendMsg({
      type: 'coop:input',
      input: input as ClientNetMsg extends { type: 'coop:input'; input: infer I } ? I : never,
    });
  }

  pickUpgrade(id: import('./types').UpgradeId): void {
    this.sendMsg({ type: 'coop:pickUpgrade', id });
  }

  private cleanupSocketState(): void {
    this.connected = false;
    this.writing = false;
    this.writeQueue = [];
    this.pendingInputJson = null;
    this.reassembler.reset();
    if (this.rxChar) {
      try {
        this.rxChar.removeEventListener('characteristicvaluechanged', this.onRxValueBound);
      } catch {
        // Ignore
      }
      this.rxChar = null;
    }
    this.txChar = null;
    if (this.device) {
      try {
        this.device.removeEventListener('gattserverdisconnected', this.onDisconnectedBound);
      } catch {
        // Ignore
      }
      this.device = null;
    }
  }

  disconnect(): void {
    if (this.connected && this.txChar) {
      try {
        const chunks = splitBleFrames(JSON.stringify({ type: 'room:leave' }), BLE_CHUNK_SIZE);
        const first = chunks[0];
        if (first && chunks.length === 1) {
          const buf = first.buffer.slice(first.byteOffset, first.byteOffset + first.byteLength) as ArrayBuffer;
          void this.txChar.writeValue(buf).catch(() => {});
        }
      } catch {
        // Ignore
      }
    }
    const dev = this.device;
    const rx = this.rxChar;
    this.cleanupSocketState();
    if (rx?.stopNotifications) {
      void rx.stopNotifications().catch(() => {});
    }
    if (dev?.gatt?.connected) {
      try {
        dev.gatt.disconnect();
      } catch {
        // Ignore
      }
    }
    this.cb.onStatusChange('idle');
    this.cb.onDeviceName(null);
    this.cb.onRoomState(null);
    this.cb.onSnapshot(null);
    this.cb.onGameOver(null);
    this.cb.onStatusText('Не подключено');
  }
}
