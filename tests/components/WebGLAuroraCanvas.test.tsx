// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { WebGLAuroraCanvas } from '../../src/components/composites/WebGLAuroraCanvas/WebGLAuroraCanvas';
import { ThemeProvider } from '../../src/providers/ThemeProvider';

function createMockWebGLContext() {
  return {
    VERTEX_SHADER: 35633,
    FRAGMENT_SHADER: 35632,
    COMPILE_STATUS: 35713,
    LINK_STATUS: 35714,
    ARRAY_BUFFER: 34962,
    STATIC_DRAW: 35044,
    FLOAT: 5126,
    TRIANGLES: 4,
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    deleteProgram: vi.fn(),
    useProgram: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    getUniformLocation: vi.fn(() => ({})),
    viewport: vi.fn(),
    uniform2f: vi.fn(),
    uniform1f: vi.fn(),
    uniform3fv: vi.fn(),
    uniform1i: vi.fn(),
    drawArrays: vi.fn(),
  };
}

describe('WebGLAuroraCanvas Composite Component', () => {
  let mockGl: ReturnType<typeof createMockWebGLContext>;
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    window.localStorage.clear();
    mockGl = createMockWebGLContext();
    getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation((contextId: string) => {
        if (contextId === 'webgl') {
          return mockGl as unknown as RenderingContext;
        }
        return null;
      });
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('should render nothing when webglEnabled is false', () => {
    const { container } = render(
      <ThemeProvider initialPreferences={{ webglEnabled: false }}>
        <WebGLAuroraCanvas />
      </ThemeProvider>
    );

    expect(container.querySelector('.uxu-webgl-aurora-stage')).toBeNull();
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('should render canvas stage, compile shaders, draw initial frame, and clean up on unmount', () => {
    const { container, unmount } = render(
      <ThemeProvider
        initialPreferences={{
          mode: 'dark',
          webglEnabled: true,
          webglPreset: 'aurora-borealis',
          webglSpeed: 0,
        }}
      >
        <WebGLAuroraCanvas />
      </ThemeProvider>
    );

    const stage = container.querySelector('.uxu-webgl-aurora-stage');
    expect(stage).not.toBeNull();
    expect(stage?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('canvas.uxu-webgl-aurora-canvas')).not.toBeNull();
    expect(container.querySelector('.uxu-webgl-aurora-vignette')).not.toBeNull();

    // Verify WebGL initialization and draw call
    expect(mockGl.createShader).toHaveBeenCalledTimes(2);
    expect(mockGl.compileShader).toHaveBeenCalledTimes(2);
    expect(mockGl.linkProgram).toHaveBeenCalledTimes(1);
    expect(mockGl.useProgram).toHaveBeenCalledTimes(1);
    expect(mockGl.drawArrays).toHaveBeenCalledWith(mockGl.TRIANGLES, 0, 6);

    // Unmount should release GPU resources
    unmount();
    expect(mockGl.deleteBuffer).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteShader).toHaveBeenCalledTimes(2);
  });

  it('should gracefully handle environments without WebGL support', () => {
    getContextSpy.mockReturnValue(null);

    const { container } = render(
      <ThemeProvider initialPreferences={{ webglEnabled: true }}>
        <WebGLAuroraCanvas />
      </ThemeProvider>
    );

    expect(container.querySelector('canvas.uxu-webgl-aurora-canvas')).not.toBeNull();
    expect(mockGl.drawArrays).not.toHaveBeenCalled();
  });
});
