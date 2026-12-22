import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const css = readFileSync(new URL('../src/design.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([a-z]+):\s*(#[0-9a-f]{6})/gi)].map(match => [match[1], match[2]]));
function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
for (const [foreground, background] of [['green', 'ivory'], ['ink', 'ivory'], ['muted', 'ivory'], ['muted', 'surface'], ['gold', 'green'], ['ink', 'gold'], ['blue', 'ivory'], ['orange', 'ivory']]) {
  test(`${foreground} text on ${background} meets 4.5:1`, () => {
    const values = [luminance(tokens[foreground]), luminance(tokens[background])].sort((a, b) => b - a);
    const contrast = (values[0] + 0.05) / (values[1] + 0.05);
    assert.ok(contrast >= 4.5, `${contrast.toFixed(2)}:1 is below 4.5:1`);
  });
}
