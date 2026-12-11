import express from 'express';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_ROOM_ID = 'ARCHIVE-TABLE';
const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.join(DATA_DIR, 'rooms.json');

interface RoomRecord {
  revision: number;
  updatedAt: number;
  state: Record<string, unknown> | null;
}

interface GuestPresenceEntry {
  guestId: string;
  guestName?: string;
  activePage: string;
  online: boolean;
  updatedAt: number;
}

interface ConnectedSocketMeta {
  ws: WebSocket;
  roomId: string;
  clientId: string;
  guestId?: string;
  guestName?: string;
  activePage?: string;
  updatedAt?: number;
  isAlive: boolean;
  missedPongs: number;
}

interface HttpPresenceEntry extends GuestPresenceEntry {
  clientId: string;
}

const rooms = new Map<string, RoomRecord>();
const deletedRoomIds = new Set<string>();
const roomSockets = new Map<string, Set<ConnectedSocketMeta>>();
const roomHttpPresence = new Map<string, Map<string, HttpPresenceEntry>>();
const HTTP_PRESENCE_TTL_MS = 10 * 60 * 1000; // 10 min sticky presence so resting phones stay online during dinner

function getLanUrls(port: number): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  try {
    const nets = os.networkInterfaces();
    Object.values(nets).forEach((entries) => {
      if (!entries) return;
      entries.forEach((iface) => {
        if (iface && iface.family === 'IPv4' && !iface.internal && iface.address) {
          const url = `http://${iface.address}:${port}`;
          if (!seen.has(url)) {
            seen.add(url);
            urls.push(url);
          }
        }
      });
    });
  } catch {
    // Ignore OS interface inspection errors
  }
  return urls;
}

function sanitizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_ROOM_ID;
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || DEFAULT_ROOM_ID;
}

function loadRoomsFromDisk() {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    if (!raw.trim()) return;
    const parsed = JSON.parse(raw) as Record<string, RoomRecord>;
    Object.entries(parsed).forEach(([roomId, record]) => {
      if (record && typeof record.revision === 'number') {
        rooms.set(sanitizeRoomId(roomId), record);
      }
    });
  } catch (err) {
    console.warn('Could not load saved archive rooms:', err);
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let saveFirstQueuedAt = 0;
let asyncWriteChain: Promise<void> = Promise.resolve();

function buildSerializableRooms(): string {
  const serializable: Record<string, RoomRecord> = {};
  rooms.forEach((value, key) => {
    serializable[key] = value;
  });
  return JSON.stringify(serializable);
}

function saveRoomsToDiskSync() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  saveFirstQueuedAt = 0;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, buildSerializableRooms(), 'utf-8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.warn('Could not persist archive rooms:', err);
  }
}

function flushRoomsToDiskAsync() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  saveFirstQueuedAt = 0;
  const payload = buildSerializableRooms();
  asyncWriteChain = asyncWriteChain
    .then(async () => {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
      const tmpFile = `${DATA_FILE}.tmp`;
      await fs.promises.writeFile(tmpFile, payload, 'utf-8');
      await fs.promises.rename(tmpFile, DATA_FILE);
    })
    .catch((err) => {
      console.warn('Could not persist archive rooms asynchronously:', err);
    });
}

function scheduleSaveToDisk() {
  const now = Date.now();
  if (!saveFirstQueuedAt) saveFirstQueuedAt = now;
  const elapsed = now - saveFirstQueuedAt;
  if (elapsed >= 2500) {
    flushRoomsToDiskAsync();
    return;
  }
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    flushRoomsToDiskAsync();
  }, 1000);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function deepMergeState(
  base: Record<string, unknown>,
  patch: Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base };
  for (const [key, val] of Object.entries(patch)) {
    if (key === 'activePage' || key === 'soundEnabled') {
      continue;
    }
    const prevVal = result[key];
    if (isPlainObject(prevVal) && isPlainObject(val)) {
      result[key] = deepMergeState(prevVal, val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

function stripLocalOnlyFields(
  state: Record<string, unknown>
): Record<string, unknown> {
  const copy = { ...state };
  delete copy.activePage;
  delete copy.soundEnabled;
  return copy;
}

function isGuestRemovedFromState(
  state: Record<string, unknown> | null,
  guestId?: string
): boolean {
  if (!state || !guestId) return false;
  const removed = state.removedGuestIds;
  return Array.isArray(removed) && removed.includes(guestId);
}

function purgeGuestsFromRoomState(
  state: Record<string, unknown>,
  rawIds: unknown
): { removedIds: string[] } {
  if (!Array.isArray(rawIds) || rawIds.length === 0) return { removedIds: [] };
  const removeIds = Array.from(
    new Set(rawIds.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean))
  );
  if (removeIds.length === 0) return { removedIds: [] };

  const prevRemoved = Array.isArray(state.removedGuestIds)
    ? (state.removedGuestIds as unknown[]).filter((x): x is string => typeof x === 'string')
    : [];
  state.removedGuestIds = Array.from(new Set([...prevRemoved, ...removeIds])).slice(-50);

  const profiles = isPlainObject(state.guestProfiles)
    ? { ...(state.guestProfiles as Record<string, Record<string, unknown>>) }
    : {};
  const removedNames = new Set<string>();
  for (const gid of removeIds) {
    const p = profiles[gid];
    if (p && typeof p.name === 'string' && p.name.trim()) {
      removedNames.add(p.name.trim().toLowerCase());
    }
    delete profiles[gid];
  }
  state.guestProfiles = profiles;

  const deleteKeysFromMapField = (container: Record<string, unknown>, field: string) => {
    const mapObj = container[field];
    if (!isPlainObject(mapObj)) return;
    const copy = { ...mapObj };
    for (const gid of removeIds) {
      delete copy[gid];
    }
    container[field] = copy;
  };

  deleteKeysFromMapField(state, 'notebookByGuest');
  deleteKeysFromMapField(state, 'prologueUnfoldedByGuest');
  deleteKeysFromMapField(state, 'incidentConfirmedByGuest');
  deleteKeysFromMapField(state, 'chapter1StartedByGuest');
  deleteKeysFromMapField(state, 'chapter1SelectionsByGuest');
  deleteKeysFromMapField(state, 'chapter1NotesByGuest');
  deleteKeysFromMapField(state, 'chapter1ReviewStatusByGuest');
  deleteKeysFromMapField(state, 'chapter1VolumesUnwrappedByGuest');

  if (isPlainObject(state.chapter1EnvelopeOwners)) {
    const owners = { ...(state.chapter1EnvelopeOwners as Record<string, Record<string, unknown>>) };
    const freedEnvIds = new Set<string>();
    for (const [envId, owner] of Object.entries(owners)) {
      if (owner && typeof owner.guestId === 'string' && removeIds.includes(owner.guestId)) {
        delete owners[envId];
        freedEnvIds.add(envId);
      }
    }
    state.chapter1EnvelopeOwners = owners;
    if (freedEnvIds.size > 0 && Array.isArray(state.chapter1Envelopes)) {
      state.chapter1Envelopes = (state.chapter1Envelopes as Record<string, unknown>[]).map((env) =>
        freedEnvIds.has(String(env.id)) && env.status === 'opened'
          ? { ...env, status: 'not-opened' }
          : env
      );
    }
  }

  if (isPlainObject(state.chapter2)) {
    const ch2 = { ...(state.chapter2 as Record<string, unknown>) };
    deleteKeysFromMapField(ch2, 'enteredWitnessRoomByGuest');
    deleteKeysFromMapField(ch2, 'reviewedWitnessIdsByGuest');
    deleteKeysFromMapField(ch2, 'examinedEvidenceIdsByGuest');
    deleteKeysFromMapField(ch2, 'reportsByGuest');
    deleteKeysFromMapField(ch2, 'extraordinaryVotesByGuest');
    if (isPlainObject(ch2.interrogationVotesByGuest)) {
      const ivMap = { ...(ch2.interrogationVotesByGuest as Record<string, Record<string, unknown>>) };
      for (const [witId, votes] of Object.entries(ivMap)) {
        if (isPlainObject(votes)) {
          const vCopy = { ...votes };
          for (const gid of removeIds) delete vCopy[gid];
          ivMap[witId] = vCopy;
        }
      }
      ch2.interrogationVotesByGuest = ivMap;
    }
    state.chapter2 = ch2;
  }

  if (isPlainObject(state.chapter3)) {
    const ch3 = { ...(state.chapter3 as Record<string, unknown>) };
    deleteKeysFromMapField(ch3, 'readyToArrangeByGuest');
    deleteKeysFromMapField(ch3, 'arrangedTilesByGuest');
    deleteKeysFromMapField(ch3, 'submissionStatusByGuest');
    if (isPlainObject(ch3.envelopeOwners)) {
      const owners = { ...(ch3.envelopeOwners as Record<string, Record<string, unknown>>) };
      const freedIndices = new Set<number>();
      for (const [idxKey, owner] of Object.entries(owners)) {
        if (
          owner &&
          typeof owner.openedByGuestId === 'string' &&
          removeIds.includes(owner.openedByGuestId)
        ) {
          delete owners[idxKey];
          freedIndices.add(Number(idxKey));
        }
      }
      ch3.envelopeOwners = owners;
      if (
        freedIndices.size > 0 &&
        Array.isArray(ch3.openedEnvelopeIndices) &&
        ch3.stage !== 'arrange' &&
        ch3.stage !== 'restored' &&
        ch3.stage !== 'complete'
      ) {
        ch3.openedEnvelopeIndices = (ch3.openedEnvelopeIndices as number[]).filter(
          (idx) => !freedIndices.has(idx)
        );
      }
    }
    state.chapter3 = ch3;
  }

  if (isPlainObject(state.chapter4)) {
    const ch4 = { ...(state.chapter4 as Record<string, unknown>) };
    deleteKeysFromMapField(ch4, 'catalogueOpenedByGuest');
    deleteKeysFromMapField(ch4, 'catalogueSelectionsByGuest');
    deleteKeysFromMapField(ch4, 'catalogueStatusByGuest');
    deleteKeysFromMapField(ch4, 'enteredChronologyByGuest');
    deleteKeysFromMapField(ch4, 'chronologyOrderByGuest');
    deleteKeysFromMapField(ch4, 'chronologyStatusByGuest');
    deleteKeysFromMapField(ch4, 'enteredIndexByGuest');
    deleteKeysFromMapField(ch4, 'ruleOrderByGuest');
    deleteKeysFromMapField(ch4, 'ruleStatusByGuest');
    deleteKeysFromMapField(ch4, 'enteredFinalMessageByGuest');
    deleteKeysFromMapField(ch4, 'enteredSearchingClockByGuest');
    deleteKeysFromMapField(ch4, 'letterOpenedByGuest');
    deleteKeysFromMapField(ch4, 'timeSecretRequestsByGuest');
    if (typeof ch4.activeScribeGuestId === 'string' && removeIds.includes(ch4.activeScribeGuestId)) {
      ch4.activeScribeGuestId = null;
      ch4.activeScribeName = null;
    }
    state.chapter4 = ch4;
  }

  if (isPlainObject(state.courseSubmissions)) {
    const courses = { ...(state.courseSubmissions as Record<string, unknown>) };
    deleteKeysFromMapField(courses, 'starter');
    deleteKeysFromMapField(courses, 'risotto');
    deleteKeysFromMapField(courses, 'dessert');
    state.courseSubmissions = courses;
  }

  // Update investigatorNames to drop deleted guest names cleanly while keeping at least 3 slots
  if (Array.isArray(state.investigatorNames) && removedNames.size > 0) {
    const filtered = (state.investigatorNames as string[]).filter(
      (n) => !removedNames.has(String(n || '').trim().toLowerCase())
    );
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    while (filtered.length < 3) {
      filtered.push(`Investigator ${roman[filtered.length] || filtered.length + 1}`);
    }
    state.investigatorNames = filtered;
  }

  // Re-evaluate collective guest gates so removed offline/uninvited guests immediately unblock the table
  const remainingIds = Object.keys(profiles);
  if (remainingIds.length > 0 && isPlainObject(state.milestones)) {
    const milestones = { ...(state.milestones as Record<string, unknown>) };
    const incMap = isPlainObject(state.incidentConfirmedByGuest)
      ? (state.incidentConfirmedByGuest as Record<string, unknown>)
      : {};
    if (remainingIds.every((id) => Boolean(incMap[id]))) {
      milestones.disappearanceCompleted = true;
    }

    if (isPlainObject(state.courseSubmissions)) {
      const cs = state.courseSubmissions as Record<string, Record<string, Record<string, unknown>>>;
      const checkCourse = (key: string, mKey: string) => {
        const cmap = cs[key] || {};
        if (
          remainingIds.every((id) => Boolean(cmap[id]?.gradeWord && cmap[id]?.photoDataUrl))
        ) {
          milestones[mKey] = true;
        }
      };
      checkCourse('starter', 'starterServed');
      checkCourse('risotto', 'risottoServed');
      checkCourse('dessert', 'dessertServed');
    }
    state.milestones = milestones;
  }

  return { removedIds: removeIds };
}

function disconnectAndPruneRemovedGuests(roomId: string, removedIds: string[]) {
  if (removedIds.length === 0) return;
  const cleanId = sanitizeRoomId(roomId);
  const httpMap = roomHttpPresence.get(cleanId);
  if (httpMap) {
    removedIds.forEach((gid) => httpMap.delete(gid));
  }
  const set = roomSockets.get(cleanId);
  if (set) {
    set.forEach((meta) => {
      if (meta.guestId && removedIds.includes(meta.guestId)) {
        set.delete(meta);
        try {
          meta.ws.close(4001, 'Removed from table by Host');
        } catch {
          // ignore
        }
      }
    });
  }
}

function getOrCreateRoom(roomId: string): RoomRecord {
  const id = sanitizeRoomId(roomId);
  let room = rooms.get(id);
  if (!room) {
    room = {
      revision: 0,
      updatedAt: Date.now(),
      state: null,
    };
    rooms.set(id, room);
  }
  return room;
}

function pruneExpiredHttpPresence(roomId: string) {
  const cleanId = sanitizeRoomId(roomId);
  const map = roomHttpPresence.get(cleanId);
  if (!map) return;
  const cutoff = Date.now() - HTTP_PRESENCE_TTL_MS;
  map.forEach((entry, key) => {
    if (entry.updatedAt < cutoff) {
      map.delete(key);
    }
  });
}

function recordHttpPresence(
  roomId: string,
  payload: {
    clientId?: string;
    guestId?: string;
    guestName?: string;
    activePage?: string;
  }
) {
  const cleanId = sanitizeRoomId(roomId);
  const guestId = typeof payload.guestId === 'string' ? payload.guestId.trim() : '';
  if (!guestId) return;
  const room = rooms.get(cleanId);
  if (room && isGuestRemovedFromState(room.state, guestId)) return;

  let map = roomHttpPresence.get(cleanId);
  if (!map) {
    map = new Map();
    roomHttpPresence.set(cleanId, map);
  }
  const prev = map.get(guestId);
  map.set(guestId, {
    clientId: payload.clientId || prev?.clientId || guestId,
    guestId,
    guestName:
      typeof payload.guestName === 'string' && payload.guestName.trim()
        ? payload.guestName.trim()
        : prev?.guestName,
    activePage:
      typeof payload.activePage === 'string' && payload.activePage.trim()
        ? payload.activePage.trim()
        : prev?.activePage || 'prologue',
    online: true,
    updatedAt: Date.now(),
  });
}

function getConnectedCount(roomId: string): number {
  const cleanId = sanitizeRoomId(roomId);
  const clientIds = new Set<string>();
  const set = roomSockets.get(cleanId);
  if (set) {
    set.forEach((meta) => {
      if (meta.ws.readyState === WebSocket.OPEN) {
        clientIds.add(meta.clientId);
      }
    });
  }
  pruneExpiredHttpPresence(cleanId);
  const httpMap = roomHttpPresence.get(cleanId);
  if (httpMap) {
    httpMap.forEach((entry) => {
      clientIds.add(entry.clientId || entry.guestId);
    });
  }
  return clientIds.size;
}

function getRoomGuestPresence(roomId: string): Record<string, GuestPresenceEntry> {
  const cleanId = sanitizeRoomId(roomId);
  const result: Record<string, GuestPresenceEntry> = {};
  pruneExpiredHttpPresence(cleanId);
  const httpMap = roomHttpPresence.get(cleanId);
  if (httpMap) {
    httpMap.forEach((entry) => {
      result[entry.guestId] = {
        guestId: entry.guestId,
        guestName: entry.guestName,
        activePage: entry.activePage,
        online: true,
        updatedAt: entry.updatedAt,
      };
    });
  }
  const set = roomSockets.get(cleanId);
  if (!set) return result;
  set.forEach((meta) => {
    if (meta.ws.readyState !== WebSocket.OPEN) return;
    if (!meta.guestId) return;
    const prev = result[meta.guestId];
    const updatedAt = meta.updatedAt || Date.now();
    if (!prev || updatedAt >= prev.updatedAt) {
      result[meta.guestId] = {
        guestId: meta.guestId,
        guestName: meta.guestName,
        activePage: meta.activePage || 'prologue',
        online: true,
        updatedAt,
      };
    }
  });
  return result;
}

function broadcastToRoom(
  roomId: string,
  payload: unknown,
  excludeClientId?: string
) {
  const set = roomSockets.get(sanitizeRoomId(roomId));
  if (!set) return;
  const serialized = JSON.stringify(payload);
  set.forEach((meta) => {
    if (excludeClientId && meta.clientId === excludeClientId) return;
    if (meta.ws.readyState === WebSocket.OPEN) {
      meta.ws.send(serialized);
    }
  });
}

async function startServer() {
  loadRoomsFromDisk();

  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size, lanUrls: getLanUrls(PORT) });
  });

  app.get('/api/rooms', (_req, res) => {
    const list = Array.from(rooms.entries())
      .filter(([roomId, record]) => {
        const activeSockets = roomSockets.get(roomId)?.size ?? 0;
        return record.state !== null || activeSockets > 0;
      })
      .map(([roomId, record]) => {
        const profilesObj = isPlainObject(record.state?.guestProfiles)
          ? (record.state!.guestProfiles as Record<string, Record<string, unknown>>)
          : {};
        const playerNames = Object.values(profilesObj)
          .map((p) => (typeof p?.name === 'string' ? p.name.trim() : ''))
          .filter(Boolean);
        return {
          roomId,
          updatedAt: record.updatedAt,
          revision: record.revision,
          playerCount: playerNames.length,
          playerNames,
          connectedCount: getConnectedCount(roomId),
          playMode:
            record.state?.playMode === 'digital-hostless' ? 'digital-hostless' : 'host-analogue',
        };
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);

    res.json({ rooms: list });
  });

  const performRoomDeletion = (targetRoomId: string): boolean => {
    const roomId = sanitizeRoomId(targetRoomId);
    const existed = rooms.has(roomId) || roomSockets.has(roomId) || roomHttpPresence.has(roomId);

    const set = roomSockets.get(roomId);
    if (set) {
      set.forEach((meta) => {
        try {
          meta.ws.close(4002, 'Table deleted by Host');
        } catch {
          // ignore
        }
      });
      set.clear();
      roomSockets.delete(roomId);
    }

    roomHttpPresence.delete(roomId);
    rooms.delete(roomId);
    deletedRoomIds.add(roomId);
    return existed;
  };

  app.post('/api/rooms/delete-batch', (req, res) => {
    const body = req.body as { roomIds?: unknown };
    const rawIds = Array.isArray(body?.roomIds) ? body.roomIds : [];
    const deletedIds: string[] = [];
    rawIds.forEach((raw) => {
      if (typeof raw !== 'string' || !raw.trim()) return;
      const clean = sanitizeRoomId(raw);
      performRoomDeletion(clean);
      deletedIds.push(clean);
    });
    saveRoomsToDiskSync();
    res.json({ deleted: true, deletedIds: Array.from(new Set(deletedIds)) });
  });

  app.delete('/api/room/:roomId', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    const existed = performRoomDeletion(roomId);
    saveRoomsToDiskSync();

    res.json({ deleted: true, existed, roomId });
  });

  app.get('/api/room/:roomId', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    const sinceRevRaw = req.query.sinceRev;
    const sinceRev =
      typeof sinceRevRaw === 'string' && sinceRevRaw.trim() !== ''
        ? Number(sinceRevRaw)
        : NaN;

    if (
      deletedRoomIds.has(roomId) ||
      (!rooms.has(roomId) && req.query.createIfMissing === '0')
    ) {
      res.json({ deleted: true, roomId });
      return;
    }

    const room = getOrCreateRoom(roomId);

    const qGuestId = typeof req.query.guestId === 'string' ? req.query.guestId.trim() : '';
    if (qGuestId) {
      recordHttpPresence(roomId, {
        clientId: typeof req.query.clientId === 'string' ? req.query.clientId : undefined,
        guestId: qGuestId,
        guestName: typeof req.query.guestName === 'string' ? req.query.guestName : undefined,
        activePage: typeof req.query.activePage === 'string' ? req.query.activePage : undefined,
      });
    }

    if (!Number.isNaN(sinceRev) && sinceRev === room.revision) {
      res.json({
        upToDate: true,
        roomId,
        revision: room.revision,
        updatedAt: room.updatedAt,
        connectedCount: getConnectedCount(roomId),
        guestPresence: getRoomGuestPresence(roomId),
        lanUrls: getLanUrls(PORT),
      });
      return;
    }

    res.json({
      roomId,
      revision: room.revision,
      updatedAt: room.updatedAt,
      connectedCount: getConnectedCount(roomId),
      guestPresence: getRoomGuestPresence(roomId),
      lanUrls: getLanUrls(PORT),
      state: room.state,
    });
  });

  app.post('/api/room/:roomId/presence', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    if (deletedRoomIds.has(roomId)) {
      res.json({ deleted: true, roomId });
      return;
    }
    const room = getOrCreateRoom(roomId);
    const body = req.body as {
      clientId?: string;
      guestId?: string;
      guestName?: string;
      activePage?: string;
    };
    recordHttpPresence(roomId, body || {});
    const connectedCount = getConnectedCount(roomId);
    const guestPresence = getRoomGuestPresence(roomId);
    broadcastToRoom(
      roomId,
      {
        type: 'presence:update',
        roomId,
        connectedCount,
        guestPresence,
      },
      body?.clientId
    );
    res.json({
      roomId,
      revision: room.revision,
      connectedCount,
      guestPresence,
    });
  });

  app.post('/api/room/:roomId/state', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    const body = req.body as {
      clientId?: string;
      guestId?: string;
      guestName?: string;
      activePage?: string;
      patch?: Record<string, unknown>;
      state?: Record<string, unknown>;
      removeGuestIds?: string[];
      reset?: boolean;
    };

    if (body.reset) {
      deletedRoomIds.delete(roomId);
    } else if (deletedRoomIds.has(roomId) && !rooms.has(roomId)) {
      res.json({ deleted: true, roomId });
      return;
    }

    const room = getOrCreateRoom(roomId);

    if (body.guestId) {
      recordHttpPresence(roomId, body);
    }

    let sanitizedPatchForBroadcast: Record<string, unknown> | null = null;
    if (body.reset && isPlainObject(body.state)) {
      room.state = stripLocalOnlyFields(body.state);
    } else if (isPlainObject(body.patch)) {
      sanitizedPatchForBroadcast = stripLocalOnlyFields(body.patch);
      room.state = room.state
        ? deepMergeState(room.state, sanitizedPatchForBroadcast)
        : sanitizedPatchForBroadcast;
    } else if (isPlainObject(body.state)) {
      const sanitized = stripLocalOnlyFields(body.state);
      room.state = room.state ? deepMergeState(room.state, sanitized) : sanitized;
    } else if (!Array.isArray(body.removeGuestIds) || body.removeGuestIds.length === 0) {
      res.status(400).json({ error: 'Invalid state payload' });
      return;
    }

    let removedIds: string[] = [];
    if (room.state && Array.isArray(body.removeGuestIds) && body.removeGuestIds.length > 0) {
      removedIds = purgeGuestsFromRoomState(room.state, body.removeGuestIds).removedIds;
    }

    const baseRevision = room.revision;
    room.revision += 1;
    room.updatedAt = Date.now();
    scheduleSaveToDisk();

    if (removedIds.length > 0) {
      const httpMap = roomHttpPresence.get(roomId);
      if (httpMap) removedIds.forEach((gid) => httpMap.delete(gid));
    }

    const connectedCount = getConnectedCount(roomId);
    const guestPresence = getRoomGuestPresence(roomId);
    const sendDeltaOnly =
      !body.reset && sanitizedPatchForBroadcast !== null && removedIds.length === 0;
    broadcastToRoom(
      roomId,
      sendDeltaOnly
        ? {
            type: 'state:sync',
            roomId,
            revision: room.revision,
            baseRevision,
            patch: sanitizedPatchForBroadcast,
            connectedCount,
            guestPresence,
            sourceClientId: body.clientId || null,
          }
        : {
            type: 'state:sync',
            roomId,
            revision: room.revision,
            state: room.state,
            connectedCount,
            guestPresence,
            sourceClientId: body.clientId || null,
          },
      body.clientId
    );
    if (removedIds.length > 0) {
      disconnectAndPruneRemovedGuests(roomId, removedIds);
    }

    res.json({
      roomId,
      revision: room.revision,
      connectedCount,
      guestPresence,
      ...(body.reset || removedIds.length > 0 ? { state: room.state } : {}),
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/ws', `http://localhost:${PORT}`);
    const roomId = sanitizeRoomId(url.searchParams.get('room'));
    const clientSinceRevRaw = url.searchParams.get('sinceRev');
    const clientSinceRev =
      clientSinceRevRaw && clientSinceRevRaw.trim() !== '' ? Number(clientSinceRevRaw) : 0;

    if (deletedRoomIds.has(roomId) && !Number.isNaN(clientSinceRev) && clientSinceRev > 0) {
      try {
        ws.close(4002, 'Table deleted by Host');
      } catch {
        // ignore
      }
      return;
    }
    if (clientSinceRev === 0 && deletedRoomIds.has(roomId)) {
      // Fresh room entry via TableCodeGate re-opens the table code cleanly
      deletedRoomIds.delete(roomId);
    }

    const clientId =
      url.searchParams.get('clientId') || `client-${Math.random().toString(36).slice(2, 10)}`;
    const initialGuestId = url.searchParams.get('guestId') || undefined;
    const initialGuestName = url.searchParams.get('guestName') || undefined;
    const initialActivePage = url.searchParams.get('activePage') || 'prologue';

    const meta: ConnectedSocketMeta = {
      ws,
      roomId,
      clientId,
      guestId: initialGuestId,
      guestName: initialGuestName,
      activePage: initialActivePage,
      updatedAt: Date.now(),
      isAlive: true,
      missedPongs: 0,
    };

    if (initialGuestId) {
      recordHttpPresence(roomId, {
        clientId,
        guestId: initialGuestId,
        guestName: initialGuestName,
        activePage: initialActivePage,
      });
    }

    let set = roomSockets.get(roomId);
    if (!set) {
      set = new Set();
      roomSockets.set(roomId, set);
    }
    // Deduplicate stale sockets from the same clientId before adding new socket
    set.forEach((existing) => {
      if (existing.clientId === clientId && existing.ws !== ws) {
        set!.delete(existing);
        try {
          existing.ws.terminate();
        } catch {
          // ignore
        }
      }
    });
    set.add(meta);

    const room = getOrCreateRoom(roomId);
    const connectedCount = getConnectedCount(roomId);
    const guestPresence = getRoomGuestPresence(roomId);

    ws.send(
      JSON.stringify({
        type: 'state:sync',
        roomId,
        revision: room.revision,
        state: room.state,
        connectedCount,
        guestPresence,
        sourceClientId: null,
      })
    );

    broadcastToRoom(
      roomId,
      {
        type: 'presence:update',
        roomId,
        connectedCount,
        guestPresence,
      },
      clientId
    );

    ws.on('pong', () => {
      meta.isAlive = true;
      meta.missedPongs = 0;
      meta.updatedAt = Date.now();
      if (meta.guestId) {
        recordHttpPresence(roomId, {
          clientId: meta.clientId,
          guestId: meta.guestId,
          guestName: meta.guestName,
          activePage: meta.activePage,
        });
      }
    });

    ws.on('message', (rawData) => {
      try {
        const msg = JSON.parse(rawData.toString()) as {
          type?: string;
          patch?: Record<string, unknown>;
          state?: Record<string, unknown>;
          removeGuestIds?: string[];
          reset?: boolean;
          guestId?: string;
          guestName?: string;
          activePage?: string;
        };

        if (msg.type === 'presence:hello') {
          if (typeof msg.guestId === 'string' && msg.guestId.trim()) {
            meta.guestId = msg.guestId.trim();
          }
          if (typeof msg.guestName === 'string') {
            meta.guestName = msg.guestName.trim() || undefined;
          }
          if (typeof msg.activePage === 'string' && msg.activePage.trim()) {
            meta.activePage = msg.activePage.trim();
          }
          meta.isAlive = true;
          meta.missedPongs = 0;
          meta.updatedAt = Date.now();
          if (meta.guestId) {
            recordHttpPresence(roomId, {
              clientId: meta.clientId,
              guestId: meta.guestId,
              guestName: meta.guestName,
              activePage: meta.activePage,
            });
          }
          broadcastToRoom(roomId, {
            type: 'presence:update',
            roomId,
            connectedCount: getConnectedCount(roomId),
            guestPresence: getRoomGuestPresence(roomId),
          });
          return;
        }

        if (msg.type === 'state:request') {
          const current = getOrCreateRoom(roomId);
          ws.send(
            JSON.stringify({
              type: 'state:sync',
              roomId,
              revision: current.revision,
              state: current.state,
              connectedCount: getConnectedCount(roomId),
              guestPresence: getRoomGuestPresence(roomId),
              sourceClientId: null,
            })
          );
          return;
        }

        if (msg.type === 'state:init' && isPlainObject(msg.state)) {
          deletedRoomIds.delete(roomId);
          const current = getOrCreateRoom(roomId);
          if (!current.state) {
            current.state = stripLocalOnlyFields(msg.state);
            current.revision += 1;
            current.updatedAt = Date.now();
            scheduleSaveToDisk();
            const liveCount = getConnectedCount(roomId);
            const guestPresence = getRoomGuestPresence(roomId);
            ws.send(
              JSON.stringify({
                type: 'state:ack',
                roomId,
                revision: current.revision,
                connectedCount: liveCount,
                guestPresence,
              })
            );
            broadcastToRoom(
              roomId,
              {
                type: 'state:sync',
                roomId,
                revision: current.revision,
                state: current.state,
                connectedCount: liveCount,
                guestPresence,
                sourceClientId: clientId,
              },
              clientId
            );
          } else {
            ws.send(
              JSON.stringify({
                type: 'state:sync',
                roomId,
                revision: current.revision,
                state: current.state,
                connectedCount: getConnectedCount(roomId),
                guestPresence: getRoomGuestPresence(roomId),
                sourceClientId: null,
              })
            );
          }
          return;
        }

        if (msg.type === 'state:patch') {
          const current = getOrCreateRoom(roomId);
          if (meta.guestId) {
            recordHttpPresence(roomId, {
              clientId: meta.clientId,
              guestId: meta.guestId,
              guestName: meta.guestName,
              activePage: meta.activePage,
            });
          }

          let sanitizedPatchForBroadcast: Record<string, unknown> | null = null;
          if (msg.reset && isPlainObject(msg.state)) {
            current.state = stripLocalOnlyFields(msg.state);
          } else if (isPlainObject(msg.patch)) {
            sanitizedPatchForBroadcast = stripLocalOnlyFields(msg.patch);
            current.state = current.state
              ? deepMergeState(current.state, sanitizedPatchForBroadcast)
              : sanitizedPatchForBroadcast;
          } else if (isPlainObject(msg.state)) {
            const sanitized = stripLocalOnlyFields(msg.state);
            current.state = current.state
              ? deepMergeState(current.state, sanitized)
              : sanitized;
          } else if (!Array.isArray(msg.removeGuestIds) || msg.removeGuestIds.length === 0) {
            return;
          }

          let removedIds: string[] = [];
          if (current.state && Array.isArray(msg.removeGuestIds) && msg.removeGuestIds.length > 0) {
            removedIds = purgeGuestsFromRoomState(current.state, msg.removeGuestIds).removedIds;
          }

          const baseRevision = current.revision;
          current.revision += 1;
          current.updatedAt = Date.now();
          scheduleSaveToDisk();

          if (removedIds.length > 0) {
            const httpMap = roomHttpPresence.get(roomId);
            if (httpMap) removedIds.forEach((gid) => httpMap.delete(gid));
          }

          const liveCount = getConnectedCount(roomId);
          const guestPresence = getRoomGuestPresence(roomId);
          // Acknowledge sender with updated revision
          ws.send(
            JSON.stringify({
              type: 'state:ack',
              roomId,
              revision: current.revision,
              connectedCount: liveCount,
              guestPresence,
            })
          );

          // Broadcast compact delta patch when possible, reserving full state for init/reset/removals
          const sendDeltaOnly =
            !msg.reset && sanitizedPatchForBroadcast !== null && removedIds.length === 0;
          broadcastToRoom(
            roomId,
            sendDeltaOnly
              ? {
                  type: 'state:sync',
                  roomId,
                  revision: current.revision,
                  baseRevision,
                  patch: sanitizedPatchForBroadcast,
                  connectedCount: liveCount,
                  guestPresence,
                  sourceClientId: clientId,
                }
              : {
                  type: 'state:sync',
                  roomId,
                  revision: current.revision,
                  state: current.state,
                  connectedCount: liveCount,
                  guestPresence,
                  sourceClientId: clientId,
                },
            clientId
          );

          if (removedIds.length > 0) {
            disconnectAndPruneRemovedGuests(roomId, removedIds);
          }
        }
      } catch (err) {
        console.warn('Invalid WS message:', err);
      }
    });

    ws.on('close', () => {
      const roomSet = roomSockets.get(roomId);
      if (roomSet) {
        roomSet.delete(meta);
        const remainingCount = getConnectedCount(roomId);
        broadcastToRoom(roomId, {
          type: 'presence:update',
          roomId,
          connectedCount: remainingCount,
          guestPresence: getRoomGuestPresence(roomId),
        });
      }
    });
  });

  const heartbeatInterval = setInterval(() => {
    roomSockets.forEach((set, roomId) => {
      let changed = false;
      set.forEach((meta) => {
        if (!meta.isAlive) {
          meta.missedPongs += 1;
          if (meta.missedPongs >= 3) {
            changed = true;
            meta.ws.terminate();
            set.delete(meta);
            return;
          }
        } else {
          meta.missedPongs = 0;
        }
        meta.isAlive = false;
        if (meta.ws.readyState === WebSocket.OPEN) {
          meta.ws.ping();
        }
      });
      if (changed) {
        broadcastToRoom(roomId, {
          type: 'presence:update',
          roomId,
          connectedCount: getConnectedCount(roomId),
          guestPresence: getRoomGuestPresence(roomId),
        });
      }
    });
  }, 20000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Supper & Secrets server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
