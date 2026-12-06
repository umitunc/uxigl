// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { UXILogo } from '../../src/components/brand/UXILogo';
import { GithubIcon } from '../../src/components/brand/GithubIcon';

describe('Brand Components (UXILogo & GithubIcon)', () => {
  describe('UXILogo', () => {
    it('should render image variant by default with alt text and computed dimensions', () => {
      render(<UXILogo size={48} alt="uxiGL Marka" glow />);

      const img = screen.getByRole('img', { name: /uxiGL Marka/i });
      expect(img).toBeDefined();
      expect(img.getAttribute('width')).toBe('48');
      expect(img.getAttribute('height')).toBe('48');

      const wrapper = img.parentElement as HTMLElement;
      expect(wrapper.classList.contains('uxu-logo')).toBe(true);
      expect(wrapper.style.filter).toContain('drop-shadow');
    });

    it('should preserve aspect ratio when preserveRatio is true', () => {
      render(<UXILogo size={58} preserveRatio />);

      const img = screen.getByRole('img');
      expect(Number(img.getAttribute('width'))).toBe(58);
      expect(img.getAttribute('height')).toBe('58');
    });

    it('should render vector SVG monogram when variant="svg"', () => {
      const { container } = render(<UXILogo variant="svg" size={64} glow />);

      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('width')).toBe('64');
      expect(svg?.getAttribute('height')).toBe('64');
      expect(svg?.getAttribute('viewBox')).toBe('0 0 128 128');
      expect(container.querySelectorAll('clipPath').length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GithubIcon', () => {
    it('should render decorative SVG icon with custom size and className', () => {
      const { container } = render(<GithubIcon size={24} className="custom-gh" />);

      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('width')).toBe('24');
      expect(svg?.getAttribute('height')).toBe('24');
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.classList.contains('custom-gh')).toBe(true);
    });
  });
});
