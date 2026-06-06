import { create } from 'zustand';
import type { PdfTemplate, PdfElement, PdfPage } from '@pdf-designer/core';
import { createEmptyTemplate } from '@pdf-designer/core';

export interface EditorState {
  // Template data
  template: PdfTemplate;
  previewData: Record<string, unknown>;
  currentPageIndex: number;

  // Selection
  selectedIds: string[];
  hoveredId: string | null;

  // Canvas viewport
  zoom: number;
  panX: number;
  panY: number;

  // UI
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;

  // History (undo/redo)
  past: PdfTemplate[];
  future: PdfTemplate[];

  // Actions
  addElement: (element: PdfElement) => void;
  updateElement: (id: string, updates: Partial<PdfElement>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string, multi?: boolean) => void;
  clearSelection: () => void;
  setHoveredId: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  toggleGrid: () => void;
  toggleSnap: () => void;
  setGridSize: (size: number) => void;
  setTemplate: (template: PdfTemplate) => void;
  setPreviewData: (data: Record<string, unknown>) => void;
  undo: () => void;
  redo: () => void;
  getCurrentPage: () => PdfPage;
}

function pushHistory(state: EditorState): Partial<EditorState> {
  return {
    past: [...state.past, structuredClone(state.template)],
    future: [],
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial state
  template: createEmptyTemplate(),
  previewData: {},
  currentPageIndex: 0,
  selectedIds: [],
  hoveredId: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  showGrid: true,
  snapToGrid: true,
  gridSize: 10,
  past: [],
  future: [],

  // Actions
  addElement: (element) =>
    set((state) => {
      const template = structuredClone(state.template);
      template.pages[state.currentPageIndex].elements.push(element);
      return {
        ...pushHistory(state),
        template,
        selectedIds: [element.id],
      };
    }),

  updateElement: (id, updates) =>
    set((state) => {
      const template = structuredClone(state.template);
      const page = template.pages[state.currentPageIndex];
      const index = page.elements.findIndex((el) => el.id === id);
      if (index === -1) return state;
      page.elements[index] = { ...page.elements[index], ...updates } as PdfElement;
      return {
        ...pushHistory(state),
        template,
      };
    }),

  deleteElement: (id) =>
    set((state) => {
      const template = structuredClone(state.template);
      const page = template.pages[state.currentPageIndex];
      page.elements = page.elements.filter((el) => el.id !== id);
      return {
        ...pushHistory(state),
        template,
        selectedIds: state.selectedIds.filter((sid) => sid !== id),
      };
    }),

  selectElement: (id, multi = false) =>
    set((state) => ({
      selectedIds: multi
        ? state.selectedIds.includes(id)
          ? state.selectedIds.filter((sid) => sid !== id)
          : [...state.selectedIds, id]
        : [id],
    })),

  clearSelection: () => set({ selectedIds: [] }),

  setHoveredId: (id) => set({ hoveredId: id }),

  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),

  setPan: (x, y) => set({ panX: x, panY: y }),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  toggleSnap: () => set((state) => ({ snapToGrid: !state.snapToGrid })),

  setGridSize: (size) => set({ gridSize: Math.max(1, size) }),

  setTemplate: (template) => set({ template, past: [], future: [] }),

  setPreviewData: (data) => set({ previewData: data }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        template: previous,
        past: state.past.slice(0, -1),
        future: [structuredClone(state.template), ...state.future],
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        template: next,
        past: [...state.past, structuredClone(state.template)],
        future: state.future.slice(1),
      };
    }),

  getCurrentPage: () => {
    const state = get();
    return state.template.pages[state.currentPageIndex];
  },
}));
