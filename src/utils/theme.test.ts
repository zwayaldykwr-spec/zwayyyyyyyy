import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextTheme,
  getThemeMetaColor,
  resolveInitialTheme,
} from './theme';

test('resolveInitialTheme defaults to dark mode unless light is stored', () => {
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme('invalid'), 'dark');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
});

test('getNextTheme toggles cleanly between light and dark', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
});

test('getThemeMetaColor returns luxury light canvas or obsidian dark hex', () => {
  assert.equal(getThemeMetaColor('light'), '#FAFAFA');
  assert.equal(getThemeMetaColor('dark'), '#0B0B0D');
});
