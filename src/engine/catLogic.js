import { getCatById } from '../data/cats.js';
import { getAccessoryById } from '../data/accessories.js';

export class CatSimulation {
  constructor() {
    this.activeCats = [];
  }

  syncWithInventory(inventory, accessories, room) {
    const desired = inventory.filter((item) => item.inRoom);
    const currentMap = new Map(this.activeCats.map((c) => [c.uid, c]));

    this.activeCats = desired.map((item) => {
      const equipped = accessories.find((a) => a.equippedCatUid === item.uid);
      const accessoryMeta = equipped ? getAccessoryById(equipped.accessoryId) : null;

      if (currentMap.has(item.uid)) {
        const existing = currentMap.get(item.uid);
        existing.accessory = accessoryMeta;
        return existing;
      }

      const entity = this.createCatEntity(item, room);
      entity.accessory = accessoryMeta;
      return entity;
    });
  }

  createCatEntity(invItem, room) {
    const size = 0.55;
    const pos = this.findFreePosition(room, size);
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.6 + Math.random() * 0.7;

    return {
      uid: invItem.uid,
      catId: invItem.catId,
      meta: getCatById(invItem.catId),
      accessory: null,
      gx: pos.gx,
      gy: pos.gy,
      size,
      speed,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    };
  }

  findFreePosition(room, size) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const gx = 0.4 + Math.random() * (room.gridSize - 0.8 - size);
      const gy = 0.4 + Math.random() * (room.gridSize - 0.8 - size);
      if (!this.collidesWithFurniture(gx, gy, size, room.furniture)) {
        return { gx, gy };
      }
    }
    return { gx: 3.2, gy: 3.2 };
  }

  collidesWithFurniture(gx, gy, size, furniture) {
    const pad = 0.08;
    for (const f of furniture) {
      const overlapX = gx + size > f.gx - pad && gx < f.gx + f.w + pad;
      const overlapY = gy + size > f.gy - pad && gy < f.gy + f.d + pad;
      if (overlapX && overlapY) return true;
    }
    return false;
  }

  update(dt, room) {
    const minBound = 0.15;
    const maxBound = room.gridSize - 0.15;

    for (const cat of this.activeCats) {
      const nextX = cat.gx + cat.vx * dt;
      if (
        nextX < minBound ||
        nextX + cat.size > maxBound ||
        this.collidesWithFurniture(nextX, cat.gy, cat.size, room.furniture)
      ) {
        cat.vx = -cat.vx;
        this.jitterDirection(cat);
      } else {
        cat.gx = nextX;
      }

      const nextY = cat.gy + cat.vy * dt;
      if (
        nextY < minBound ||
        nextY + cat.size > maxBound ||
        this.collidesWithFurniture(cat.gx, nextY, cat.size, room.furniture)
      ) {
        cat.vy = -cat.vy;
        this.jitterDirection(cat);
      } else {
        cat.gy = nextY;
      }
    }
  }

  jitterDirection(cat) {
    const currentAngle = Math.atan2(cat.vy, cat.vx);
    const delta = (Math.random() - 0.5) * 0.35;
    const newAngle = currentAngle + delta;
    cat.vx = Math.cos(newAngle) * cat.speed;
    cat.vy = Math.sin(newAngle) * cat.speed;
  }
}