import type { IsoFacility, IsoGridCoord, IsoToolMode } from '../domain/types';
import { hitTestFacility, screenToGrid, screenToWorld } from './isoMath';
import type { IsoCamera } from './IsoCamera';

export interface IsoInputCallbacks {
  getFacilities: () => readonly IsoFacility[];
  getToolMode: () => IsoToolMode;
  getViewport: () => { width: number; height: number };
  onCameraChange: () => void;
  onHoverChange: (facilityId: string | null, tile: IsoGridCoord | null) => void;
  onFacilityClick: (facility: IsoFacility) => void;
  onFacilityDragStart: (facility: IsoFacility) => void;
  onFacilityDragMove: (facility: IsoFacility, grid: IsoGridCoord) => void;
  onFacilityDragEnd: (facility: IsoFacility, grid: IsoGridCoord) => void;
  onBuildTileClick: (grid: IsoGridCoord) => void;
  onConnectTileClick?: (grid: IsoGridCoord) => void;
  onContextMenu?: (payload: {
    clientX: number;
    clientY: number;
    facility: IsoFacility | null;
    tile: IsoGridCoord;
  }) => void;
}

const DRAG_THRESHOLD_PX = 7;

/**
 * ============================================================================
 * IsoGL — UNIFIED MOUSE & MULTI-TOUCH INPUT CONTROLLER
 * ============================================================================
 * Supports desktop pan/wheel-zoom/drag-drop and mobile swipe/pinch-to-zoom.
 */
export class IsoInputController {
  private el: HTMLElement;
  private camera: IsoCamera;
  private cb: IsoInputCallbacks;
  private pointers = new Map<number, { x: number; y: number }>();
  private lastPinchDist = 0;
  private activePointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private lastX = 0;
  private lastY = 0;
  private movedPx = 0;
  private pressedFacility: IsoFacility | null = null;
  private draggingFacility: IsoFacility | null = null;

  constructor(el: HTMLElement, camera: IsoCamera, cb: IsoInputCallbacks) {
    this.el = el;
    this.camera = camera;
    this.cb = cb;

    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('pointerleave', this.onPointerLeave);
    el.addEventListener('wheel', this.onWheel, { passive: false });
    el.addEventListener('contextmenu', this.onContextMenu);
  }

  private localCoords(e: PointerEvent | WheelEvent): { sx: number; sy: number } {
    const rect = this.el.getBoundingClientRect();
    return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.el.setPointerCapture?.(e.pointerId);
    const { sx, sy } = this.localCoords(e);
    this.pointers.set(e.pointerId, { x: sx, y: sy });
    this.camera.stopInertia();

    if (this.pointers.size === 2) {
      const [p1, p2] = Array.from(this.pointers.values());
      this.lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      this.draggingFacility = null;
      this.pressedFacility = null;
      return;
    }

    if (this.pointers.size === 1) {
      this.activePointerId = e.pointerId;
      this.startX = sx;
      this.startY = sy;
      this.lastX = sx;
      this.lastY = sy;
      this.movedPx = 0;

      const vp = this.cb.getViewport();
      const { wx, wy } = screenToWorld(
        sx,
        sy,
        this.camera.getState(),
        vp.width,
        vp.height,
      );
      this.pressedFacility = hitTestFacility(wx, wy, this.cb.getFacilities());
      this.draggingFacility = null;
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const { sx, sy } = this.localCoords(e);
    const vp = this.cb.getViewport();

    if (this.pointers.has(e.pointerId)) {
      this.pointers.set(e.pointerId, { x: sx, y: sy });
    }

    // Two-finger pinch-to-zoom + midpoint pan
    if (this.pointers.size === 2) {
      const [p1, p2] = Array.from(this.pointers.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (this.lastPinchDist > 8 && dist > 8) {
        const midX = (p1.x + p2.x) * 0.5;
        const midY = (p1.y + p2.y) * 0.5;
        this.camera.zoomAtScreenPoint(
          dist / this.lastPinchDist,
          midX,
          midY,
          vp.width,
          vp.height,
        );
        this.cb.onCameraChange();
      }
      this.lastPinchDist = dist;
      return;
    }

    if (this.activePointerId === e.pointerId) {
      const dx = sx - this.lastX;
      const dy = sy - this.lastY;
      this.lastX = sx;
      this.lastY = sy;
      this.movedPx += Math.hypot(dx, dy);

      const mode = this.cb.getToolMode();
      const canDragBuilding =
        this.pressedFacility &&
        (mode === 'move' || (mode === 'select' && e.pointerType === 'mouse'));

      if (canDragBuilding && this.movedPx >= DRAG_THRESHOLD_PX) {
        const isFirstDragFrame = !this.draggingFacility;
        if (isFirstDragFrame) {
          this.draggingFacility = this.pressedFacility;
        }
        const activeFacility = this.draggingFacility;
        if (!activeFacility) return;
        if (isFirstDragFrame) {
          this.cb.onFacilityDragStart(activeFacility);
        }
        const grid = screenToGrid(
          sx,
          sy,
          this.camera.getState(),
          vp.width,
          vp.height,
        );
        this.cb.onFacilityDragMove(activeFacility, grid);
        return;
      }

      if (!this.draggingFacility && this.movedPx >= DRAG_THRESHOLD_PX) {
        this.camera.panByScreen(dx, dy);
        this.cb.onCameraChange();
      }
      return;
    }

    // Hover feedback (desktop mouse)
    const { wx, wy } = screenToWorld(
      sx,
      sy,
      this.camera.getState(),
      vp.width,
      vp.height,
    );
    const hit = hitTestFacility(wx, wy, this.cb.getFacilities());
    const tile = screenToGrid(sx, sy, this.camera.getState(), vp.width, vp.height);
    this.cb.onHoverChange(hit?.id ?? null, tile);
  };

  private onPointerUp = (e: PointerEvent): void => {
    const { sx, sy } = this.localCoords(e);
    const vp = this.cb.getViewport();

    if (this.draggingFacility && this.activePointerId === e.pointerId) {
      const grid = screenToGrid(sx, sy, this.camera.getState(), vp.width, vp.height);
      this.cb.onFacilityDragEnd(this.draggingFacility, grid);
    } else if (
      this.activePointerId === e.pointerId &&
      this.movedPx < DRAG_THRESHOLD_PX
    ) {
      const mode = this.cb.getToolMode();
      if (mode === 'build') {
        const grid = screenToGrid(sx, sy, this.camera.getState(), vp.width, vp.height);
        this.cb.onBuildTileClick(grid);
      } else if (this.pressedFacility) {
        this.cb.onFacilityClick(this.pressedFacility);
      } else if (mode === 'connect') {
        const grid = screenToGrid(sx, sy, this.camera.getState(), vp.width, vp.height);
        this.cb.onConnectTileClick?.(grid);
      }
    }

    this.pointers.delete(e.pointerId);
    if (this.activePointerId === e.pointerId) {
      this.activePointerId = null;
      this.pressedFacility = null;
      this.draggingFacility = null;
    }
    if (this.pointers.size < 2) {
      this.lastPinchDist = 0;
    }
  };

  private onPointerLeave = (e: PointerEvent): void => {
    if (this.activePointerId !== null) return;
    const related = e.relatedTarget;
    if (related instanceof Element && related.closest('.iso-facility-tag')) {
      return;
    }
    this.cb.onHoverChange(null, null);
  };

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    const { sx, sy } = this.localCoords(e);
    const vp = this.cb.getViewport();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    this.camera.zoomAtScreenPoint(factor, sx, sy, vp.width, vp.height);
    this.cb.onCameraChange();
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
    const rect = this.el.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const vp = this.cb.getViewport();
    const { wx, wy } = screenToWorld(
      sx,
      sy,
      this.camera.getState(),
      vp.width,
      vp.height,
    );
    const facility = hitTestFacility(wx, wy, this.cb.getFacilities());
    const tile = screenToGrid(sx, sy, this.camera.getState(), vp.width, vp.height);
    this.cb.onContextMenu?.({
      clientX: e.clientX,
      clientY: e.clientY,
      facility,
      tile,
    });
  };

  dispose(): void {
    this.el.removeEventListener('pointerdown', this.onPointerDown);
    this.el.removeEventListener('pointermove', this.onPointerMove);
    this.el.removeEventListener('pointerup', this.onPointerUp);
    this.el.removeEventListener('pointercancel', this.onPointerUp);
    this.el.removeEventListener('pointerleave', this.onPointerLeave);
    this.el.removeEventListener('wheel', this.onWheel);
    this.el.removeEventListener('contextmenu', this.onContextMenu);
  }
}
