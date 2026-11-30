export class Camera {
  constructor(canvas, onReset) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.zoom = 1;

    // Ograniczenia kamery
    this.minZoom = 0.65;
    this.maxZoom = 2.3;
    this.baseMaxPanX = 240;
    this.baseMaxPanY = 190;

    // Stan myszy i dotyku
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.lastPinchDist = null;

    this.bindEvents(onReset);
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
  }

  clamp() {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom));
    // Im większy zoom, tym dalej można przesunąć widok, by obejrzeć rogi pokoju
    const limitX = this.baseMaxPanX * this.zoom;
    const limitY = this.baseMaxPanY * this.zoom;
    this.x = Math.max(-limitX, Math.min(limitX, this.x));
    this.y = Math.max(-limitY, Math.min(limitY, this.y));
  }

  zoomAt(factor, clientX, clientY) {
    const oldZoom = this.zoom;
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, oldZoom * factor));
    if (newZoom === oldZoom) return;

    const rect = this.canvas.getBoundingClientRect();
    const offsetX = clientX - rect.left - rect.width / 2;
    const offsetY = clientY - rect.top - rect.height / 2;

    this.x = offsetX - (offsetX - this.x) * (newZoom / oldZoom);
    this.y = offsetY - (offsetY - this.y) * (newZoom / oldZoom);
    this.zoom = newZoom;
    this.clamp();
  }

  bindEvents(onReset) {
    // Mysz: przesuwanie
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.x += e.clientX - this.lastX;
      this.y += e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.clamp();
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // Mysz: kółko (zoom)
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      this.zoomAt(factor, e.clientX, e.clientY);
    }, { passive: false });

    // Dotyk (telefon): 1 palec = przesuwanie, 2 palce = zoom
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastX = e.touches[0].clientX;
        this.lastY = e.touches[0].clientY;
        this.lastPinchDist = null;
      } else if (e.touches.length === 2) {
        this.isDragging = false;
        this.lastPinchDist = this.getTouchDist(e.touches);
      }
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length === 1 && this.isDragging) {
        this.x += e.touches[0].clientX - this.lastX;
        this.y += e.touches[0].clientY - this.lastY;
        this.lastX = e.touches[0].clientX;
        this.lastY = e.touches[0].clientY;
        this.clamp();
      } else if (e.touches.length === 2 && this.lastPinchDist) {
        const dist = this.getTouchDist(e.touches);
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        this.zoomAt(dist / this.lastPinchDist, midX, midY);
        this.lastPinchDist = dist;
      }
    }, { passive: false });

    this.canvas.addEventListener('touchend', () => {
      this.isDragging = false;
      this.lastPinchDist = null;
    });

    if (onReset) onReset(() => this.reset());
  }

  getTouchDist(touches) {
    return Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY
    );
  }
}