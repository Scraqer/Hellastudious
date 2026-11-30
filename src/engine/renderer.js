import { gridToIso } from './isoMath.js';
import { RARITIES } from '../data/cats.js';

export class RoomRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  render(room, cats, camera, viewW, viewH, dpr) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, viewW, viewH);

    const roomCenterY = (room.gridSize * room.tileHeight) / 2;
    ctx.translate(viewW / 2 + camera.x, viewH / 2 + camera.y);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(0, -roomCenterY + 30);

    this.drawWalls(room);
    this.drawFloor(room);
    this.drawSortedObjects(room, cats);

    ctx.restore();
  }

  drawWalls(room) {
    const { gridSize: n, tileWidth: tw, tileHeight: th, colors } = room;
    const ctx = this.ctx;
    const hHigh = 120;
    const hLow = 72;

    const pBack = gridToIso(0, 0, tw, th);
    const pLeftBend = gridToIso(0, 4, tw, th);
    const pLeftSlope = gridToIso(0, 6.2, tw, th);
    const pLeftFront = gridToIso(0, n, tw, th);
    const pRightFront = gridToIso(n, 0, tw, th);

    ctx.beginPath();
    ctx.moveTo(pBack.x, pBack.y);
    ctx.lineTo(pLeftFront.x, pLeftFront.y);
    ctx.lineTo(pLeftFront.x, pLeftFront.y - hLow);
    ctx.lineTo(pLeftSlope.x, pLeftSlope.y - hLow);
    ctx.lineTo(pLeftBend.x, pLeftBend.y - hHigh);
    ctx.lineTo(pBack.x, pBack.y - hHigh);
    ctx.closePath();
    ctx.fillStyle = colors.wallLeft;
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pBack.x, pBack.y);
    ctx.lineTo(pRightFront.x, pRightFront.y);
    ctx.lineTo(pRightFront.x, pRightFront.y - hHigh);
    ctx.lineTo(pBack.x, pBack.y - hHigh);
    ctx.closePath();
    ctx.fillStyle = colors.wallRight;
    ctx.fill();
    ctx.stroke();

    this.drawWallStripe(pBack, pLeftFront, 38, colors.wallStripe);
    this.drawWallStripe(pBack, pRightFront, 38, colors.wallStripe);

    this.drawWindow(room, 1.4, 3.4, 38, 88);
    this.drawWindow(room, 4.1, 6.1, 38, 88);
  }

  drawWallStripe(pStart, pEnd, height, color) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(pStart.x, pStart.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.lineTo(pEnd.x, pEnd.y - height);
    ctx.lineTo(pStart.x, pStart.y - height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  drawWindow(room, gx1, gx2, bottomZ, topZ) {
    const { tileWidth: tw, tileHeight: th } = room;
    const ctx = this.ctx;
    const p1 = gridToIso(gx1, 0, tw, th);
    const p2 = gridToIso(gx2, 0, tw, th);

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y - bottomZ);
    ctx.lineTo(p2.x, p2.y - bottomZ);
    ctx.lineTo(p2.x, p2.y - topZ);
    ctx.lineTo(p1.x, p1.y - topZ);
    ctx.closePath();
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawFloor(room) {
    const { gridSize: n, tileWidth: tw, tileHeight: th, colors } = room;
    const ctx = this.ctx;

    for (let gx = 0; gx < n; gx++) {
      for (let gy = 0; gy < n; gy++) {
        const top = gridToIso(gx, gy, tw, th);
        const right = gridToIso(gx + 1, gy, tw, th);
        const bottom = gridToIso(gx + 1, gy + 1, tw, th);
        const left = gridToIso(gx, gy + 1, tw, th);

        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(right.x, right.y);
        ctx.lineTo(bottom.x, bottom.y);
        ctx.lineTo(left.x, left.y);
        ctx.closePath();

        ctx.fillStyle = (gx + gy) % 2 === 0 ? colors.floorLight : colors.floorDark;
        ctx.fill();
        ctx.strokeStyle = 'rgba(140, 105, 60, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    const pLeft = gridToIso(0, n, tw, th);
    const pFront = gridToIso(n, n, tw, th);
    const pRight = gridToIso(n, 0, tw, th);
    const slab = 12;

    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pFront.x, pFront.y);
    ctx.lineTo(pFront.x, pFront.y + slab);
    ctx.lineTo(pLeft.x, pLeft.y + slab);
    ctx.closePath();
    ctx.fillStyle = colors.floorEdgeLeft;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pFront.x, pFront.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pRight.x, pRight.y + slab);
    ctx.lineTo(pFront.x, pFront.y + slab);
    ctx.closePath();
    ctx.fillStyle = colors.floorEdgeRight;
    ctx.fill();
  }

  drawSortedObjects(room, cats) {
    const renderList = [
      ...room.furniture.map((item) => ({
        kind: 'furniture',
        depth: item.gx + item.w / 2 + (item.gy + item.d / 2),
        data: item,
      })),
      ...cats.map((cat) => ({
        kind: 'cat',
        depth: cat.gx + cat.size / 2 + (cat.gy + cat.size / 2),
        data: cat,
      })),
    ];

    renderList.sort((a, b) => a.depth - b.depth);

    for (const entry of renderList) {
      if (entry.kind === 'furniture') {
        this.drawIsoBox(room, entry.data);
      } else {
        this.drawCatPlaceholder(room, entry.data);
      }
    }
  }

  drawIsoBox(room, item) {
    const { tileWidth: tw, tileHeight: th } = room;
    const { gx, gy, w, d, h, top, left, right } = item;
    const ctx = this.ctx;

    const pTop = gridToIso(gx, gy, tw, th);
    const pRight = gridToIso(gx + w, gy, tw, th);
    const pBottom = gridToIso(gx + w, gy + d, tw, th);
    const pLeft = gridToIso(gx, gy + d, tw, th);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pBottom.x, pBottom.y);
    ctx.lineTo(pBottom.x, pBottom.y - h);
    ctx.lineTo(pLeft.x, pLeft.y - h);
    ctx.closePath();
    ctx.fillStyle = left;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pBottom.x, pBottom.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pRight.x, pRight.y - h);
    ctx.lineTo(pBottom.x, pBottom.y - h);
    ctx.closePath();
    ctx.fillStyle = right;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y - h);
    ctx.lineTo(pRight.x, pRight.y - h);
    ctx.lineTo(pBottom.x, pBottom.y - h);
    ctx.lineTo(pLeft.x, pLeft.y - h);
    ctx.closePath();
    ctx.fillStyle = top;
    ctx.fill();
    ctx.stroke();
  }

  drawCatPlaceholder(room, cat) {
    const { tileWidth: tw, tileHeight: th } = room;
    const { gx, gy, size, meta, accessory } = cat;
    const h = 22;
    const ctx = this.ctx;

    const center = gridToIso(gx + size / 2, gy + size / 2, tw, th);
    ctx.beginPath();
    ctx.ellipse(center.x, center.y + 2, 14, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fill();

    this.drawIsoBox(room, {
      gx,
      gy,
      w: size,
      d: size,
      h,
      top: meta.body,
      left: meta.body,
      right: meta.side,
    });

    const pLeftEar = gridToIso(gx + 0.1, gy + size - 0.1, tw, th);
    const pRightEar = gridToIso(gx + size - 0.1, gy + 0.1, tw, th);

    ctx.fillStyle = meta.side;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.2;

    for (const ear of [pLeftEar, pRightEar]) {
      ctx.beginPath();
      ctx.moveTo(ear.x - 4, ear.y - h + 2);
      ctx.lineTo(ear.x, ear.y - h - 7);
      ctx.lineTo(ear.x + 4, ear.y - h + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (accessory) {
      this.drawCatAccessory(center, h, accessory);
    }

    const rarityColor = RARITIES[meta.rarity].color;
    const dotY = accessory && (accessory.type === 'halo' || accessory.type === 'crown') ? center.y - h - 19 : center.y - h - 13;
    ctx.beginPath();
    ctx.arc(center.x, dotY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = rarityColor;
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  drawCatAccessory(center, h, acc) {
    const ctx = this.ctx;
    ctx.save();

    if (acc.type === 'crown') {
      ctx.fillStyle = acc.color;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(center.x - 6, center.y - h - 2);
      ctx.lineTo(center.x - 6, center.y - h - 9);
      ctx.lineTo(center.x - 2, center.y - h - 6);
      ctx.lineTo(center.x, center.y - h - 11);
      ctx.lineTo(center.x + 2, center.y - h - 6);
      ctx.lineTo(center.x + 6, center.y - h - 9);
      ctx.lineTo(center.x + 6, center.y - h - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc.type === 'halo') {
      ctx.strokeStyle = acc.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y - h - 11, 8, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (acc.type === 'cap') {
      ctx.fillStyle = acc.color;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y - h - 3, 7, 4, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(center.x - 2, center.y - h - 4, 10, 2.5);
    } else if (acc.type === 'flower') {
      ctx.fillStyle = acc.color;
      ctx.beginPath();
      ctx.arc(center.x + 7, center.y - h - 5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = acc.accent;
      ctx.beginPath();
      ctx.arc(center.x + 7, center.y - h - 5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (acc.type === 'glasses') {
      ctx.fillStyle = acc.color;
      ctx.fillRect(center.x - 7, center.y - h + 4, 6, 3.5);
      ctx.fillRect(center.x + 1, center.y - h + 4, 6, 3.5);
      ctx.fillRect(center.x - 1, center.y - h + 5, 2, 1.5);
    } else if (acc.type === 'bow') {
      ctx.fillStyle = acc.color;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y - 6);
      ctx.lineTo(center.x - 6, center.y - 10);
      ctx.lineTo(center.x - 6, center.y - 2);
      ctx.closePath();
      ctx.moveTo(center.x, center.y - 6);
      ctx.lineTo(center.x + 6, center.y - 10);
      ctx.lineTo(center.x + 6, center.y - 2);
      ctx.closePath();
      ctx.fill();
    } else if (acc.type === 'bell') {
      ctx.fillStyle = acc.color;
      ctx.strokeStyle = acc.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(center.x, center.y - 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (acc.type === 'scarf') {
      ctx.fillStyle = acc.color;
      ctx.fillRect(center.x - 9, center.y - 10, 18, 4);
      ctx.fillRect(center.x + 2, center.y - 10, 4, 9);
    }

    ctx.restore();
  }
}