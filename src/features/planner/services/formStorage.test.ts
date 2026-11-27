import { createMemoryStorage } from '@/services/mock/store';

import {
  clearFormDraft,
  FORM_STORAGE_KEY,
  readFormDraft,
  readFormDraftWithStatus,
  writeFormDraft,
} from './formStorage';

describe('formStorage', () => {
  it('writes and reads back a valid configuration draft', () => {
    const storage = createMemoryStorage();
    const draft = {
      examDate: '2026-12-14',
      dailyMinutes: '90',
      subjects: ['Mathematics', 'Science'] as const,
      adjustWhenBehind: false,
    };

    writeFormDraft(draft, storage);
    expect(readFormDraft(storage)).toEqual(draft);
    expect(readFormDraftWithStatus(storage)).toEqual({ status: 'ok', draft });
  });

  it('returns empty when storage has no entry or is unavailable', () => {
    const storage = createMemoryStorage();
    expect(readFormDraftWithStatus(storage)).toEqual({ status: 'empty' });
    expect(readFormDraftWithStatus(null)).toEqual({ status: 'empty' });
    expect(readFormDraft(null)).toBeNull();
  });

  it('detects and clears malformed JSON without throwing', () => {
    const storage = createMemoryStorage();
    storage.setItem(FORM_STORAGE_KEY, '{not valid json');

    expect(readFormDraftWithStatus(storage)).toEqual({ status: 'corrupt' });
    expect(storage.getItem(FORM_STORAGE_KEY)).toBeNull();
  });

  it('detects and clears schema-invalid or version-mismatched data', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      FORM_STORAGE_KEY,
      JSON.stringify({
        version: 99,
        examDate: '2026-12-14',
        dailyMinutes: '90',
        subjects: ['Mathematics'],
        adjustWhenBehind: true,
      }),
    );

    expect(readFormDraftWithStatus(storage)).toEqual({ status: 'corrupt' });
    expect(storage.getItem(FORM_STORAGE_KEY)).toBeNull();
  });

  it('clears the draft explicitly', () => {
    const storage = createMemoryStorage();
    writeFormDraft(
      {
        examDate: '2026-12-14',
        dailyMinutes: '120',
        subjects: ['English'],
        adjustWhenBehind: true,
      },
      storage,
    );
    clearFormDraft(storage);
    expect(readFormDraftWithStatus(storage)).toEqual({ status: 'empty' });
  });
});
