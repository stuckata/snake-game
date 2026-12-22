import { describe, expect, it } from 'vitest';
import page from '../index.html?raw';

describe('application entry page', () => {
  it('declares the project title, heading, and TypeScript module', () => {
    expect(page).toContain('<title>Snake Game</title>');
    expect(page).toContain('<h1>Snake Game</h1>');
    expect(page).toContain('type="module" src="/src/main.ts"');
  });
});
