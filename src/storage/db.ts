// Connexion IndexedDB : schéma typé (base "petits-malins", version 6), ouverture paresseuse,
// connexion mise en cache. `__resetForTests` ferme et oublie cette connexion (utilisé par les tests).
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ColoringRecord } from './colorings';
import type { DictationRecord } from './dictations';
import type { HangmanRecord } from './hangmans';
import type { PuzzleRecord } from './puzzles';
import type { ReadingRecord } from './readings';
import type { SketchRecord } from './sketches';
import type { TicTacToeRecord } from './tictactoes';
import type { AppSettings, LevelOverride, Profile, Run, UsageDay } from './types';

export const DB_NAME = 'petits-malins';
/** v2 : parties des jeux hors parcours (stores "dictations" et "colorings", docs/specs/HUB.md §5.1).
 * v3 : morpion et pendu (stores "tictactoes" et "hangmans", docs/specs/MORPION-PENDU.md §4).
 * v4 : jeux libres de logique (store "puzzles", docs/specs/JEUX-LOGIQUE.md §4).
 * v5 : « J'apprends à lire » (store "readings", docs/specs/LECTURE.md §7).
 * v6 : galerie du dessin libre (store "sketches", docs/specs/DESSIN.md §4). */
export const DB_VERSION = 6;

export interface StorageSchema extends DBSchema {
  profiles: {
    key: string; // Profile['id']
    value: Profile;
  };
  runs: {
    key: string; // Run['id']
    value: Run;
    indexes: {
      profileId: string;
      profileLevel: [string, string]; // [profileId, levelId]
    };
  };
  overrides: {
    key: [string, string]; // [profileId, levelId]
    value: LevelOverride;
    indexes: {
      profileId: string;
    };
  };
  usage: {
    key: [string, string]; // [profileId, day]
    value: UsageDay;
    indexes: {
      profileId: string;
    };
  };
  settings: {
    key: string; // toujours "app" : un seul enregistrement, clé hors-ligne (pas de keyPath)
    value: AppSettings;
  };
  dictations: {
    key: string; // DictationRecord['id']
    value: DictationRecord;
    indexes: {
      profileId: string;
    };
  };
  colorings: {
    key: string; // ColoringRecord['id']
    value: ColoringRecord;
    indexes: {
      profileId: string;
    };
  };
  tictactoes: {
    key: string; // TicTacToeRecord['id']
    value: TicTacToeRecord;
    indexes: {
      profileId: string;
    };
  };
  hangmans: {
    key: string; // HangmanRecord['id']
    value: HangmanRecord;
    indexes: {
      profileId: string;
    };
  };
  puzzles: {
    key: string; // PuzzleRecord['id']
    value: PuzzleRecord;
    indexes: {
      profileId: string;
    };
  };
  readings: {
    key: string; // ReadingRecord['id']
    value: ReadingRecord;
    indexes: {
      profileId: string;
    };
  };
  sketches: {
    key: string; // SketchRecord['id']
    value: SketchRecord;
    indexes: {
      profileId: string;
      byDate: [string, number]; // [profileId, updatedAt]
    };
  };
}

let dbPromise: Promise<IDBPDatabase<StorageSchema>> | null = null;

/** Connexion mise en cache : ouverte à la première utilisation, réutilisée ensuite. */
export function getDB(): Promise<IDBPDatabase<StorageSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<StorageSchema>(DB_NAME, DB_VERSION, {
      // F5 : `oldVersion < N` en cascade (jamais `=== N`), pour qu'un téléphone qui saute plusieurs
      // versions d'un coup rejoue bien toutes les étapes intermédiaires. Prêt pour un futur `if
      // (oldVersion < 2) { ... }` : les nouveaux stores/index se rajoutent sans toucher au bloc v1.
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('profiles', { keyPath: 'id' });

          const runs = db.createObjectStore('runs', { keyPath: 'id' });
          runs.createIndex('profileId', 'profileId');
          runs.createIndex('profileLevel', ['profileId', 'levelId']);

          const overrides = db.createObjectStore('overrides', { keyPath: ['profileId', 'levelId'] });
          overrides.createIndex('profileId', 'profileId');

          const usage = db.createObjectStore('usage', { keyPath: ['profileId', 'day'] });
          usage.createIndex('profileId', 'profileId');

          db.createObjectStore('settings');
        }
        if (oldVersion < 2) {
          // Nouveaux stores, nés vides : aucune donnée existante n'est migrée.
          db.createObjectStore('dictations', { keyPath: 'id' }).createIndex('profileId', 'profileId');
          db.createObjectStore('colorings', { keyPath: 'id' }).createIndex('profileId', 'profileId');
        }
        if (oldVersion < 3) {
          db.createObjectStore('tictactoes', { keyPath: 'id' }).createIndex('profileId', 'profileId');
          db.createObjectStore('hangmans', { keyPath: 'id' }).createIndex('profileId', 'profileId');
        }
        if (oldVersion < 4) {
          db.createObjectStore('puzzles', { keyPath: 'id' }).createIndex('profileId', 'profileId');
        }
        if (oldVersion < 5) {
          db.createObjectStore('readings', { keyPath: 'id' }).createIndex('profileId', 'profileId');
        }
        if (oldVersion < 6) {
          const sketches = db.createObjectStore('sketches', { keyPath: 'id' });
          sketches.createIndex('profileId', 'profileId');
          sketches.createIndex('byDate', ['profileId', 'updatedAt']);
        }
      },
      // F5 : cette connexion (plus ancienne) bloque la mise à niveau demandée par une autre fenêtre
      // — on la ferme pour la laisser passer, puis on recharge pour repartir avec le nouveau schéma
      // plutôt que de continuer à tourner contre une connexion fermée.
      blocking() {
        void dbPromise?.then((db) => db.close());
        dbPromise = null;
        if (typeof location !== 'undefined') location.reload();
      },
    }).catch((err) => {
      // F5 : ne jamais laisser une promesse rejetée en cache — sinon aucun nouvel essai n'est
      // jamais possible (tout appel suivant échouerait immédiatement sur la même erreur figée).
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

/** Ferme et oublie la connexion en cache. Utilisé par les tests pour repartir d'une base vierge. */
export async function __resetForTests(): Promise<void> {
  if (dbPromise) {
    const db = await dbPromise;
    db.close();
    dbPromise = null;
  }
}
