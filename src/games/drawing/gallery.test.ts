import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { blankSheet, currentSheet, keepSheet, sheetIds } from './gallery';
import type { SketchOp } from './model';
import { deleteProfile, saveProfile } from '../../storage/profiles';
import { listSketchIds, putSketch } from '../../storage/sketches';
import { resetStorageForTests } from '../../storage/test-helpers';

beforeEach(resetStorageForTests);

const star: SketchOp = { k: 'stamp', stamp: 'star', x: 500, y: 500 };
const sketch = (id: string, profileId: string, updatedAt: number) => ({ id, profileId, createdAt: 1, updatedAt, height: 1400, ops: [star] });

it('la galerie d’un enfant, du plus récent au plus ancien ; supprimer l’enfant efface la sienne seulement', async () => {
  const { id } = await saveProfile({ name: 'A', avatar: '🦊', trackId: 'ms', limits: { sessionMinutes: null, dailyMinutes: null } });
  await putSketch(sketch('ancien', id, 10));
  await putSketch(sketch('recent', id, 20));
  await putSketch(sketch('autre', 'p2', 30));
  expect(await listSketchIds(id)).toEqual(['recent', 'ancien']);
  await deleteProfile(id);
  expect(await listSketchIds(id)).toEqual([]);
  expect(await listSketchIds('p2')).toEqual(['autre']);
});

it('une feuille vierge n’entre pas dans la galerie, et en sort si tout est annulé', async () => {
  const sheet = blankSheet();
  await keepSheet('p1', sheet);
  expect(await currentSheet('p1')).toBeNull();
  await keepSheet('p1', { ...sheet, height: 1400, ops: [star] });
  expect((await currentSheet('p1'))?.ops).toEqual([star]);
  await keepSheet('p1', sheet);
  expect(await sheetIds('p1')).toEqual([]);
});
