import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransition } from '../src/utils/transitions.js';

const expected = {
  investigating: ['investigating', 'identified', 'monitoring', 'resolved'],
  identified: ['identified', 'monitoring', 'resolved'],
  monitoring: ['monitoring', 'identified', 'resolved'],
  resolved: [],
};

const statuses = ['investigating', 'identified', 'monitoring', 'resolved'];

for (const from of statuses) {
  for (const to of statuses) {
    test(`canTransition(${from}, ${to})`, () => {
      assert.equal(canTransition(from, to), expected[from].includes(to));
    });
  }
}
