import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'mh_sell_draft_id';

/** In-memory + AsyncStorage draft id for the sell wizard. */
let draftId: string | null = null;
let hydrated = false;

export function getSellDraftId() {
  return draftId;
}

export async function hydrateSellDraftId(): Promise<string | null> {
  if (hydrated) return draftId;
  try {
    draftId = await AsyncStorage.getItem(KEY);
  } catch {
    draftId = null;
  }
  hydrated = true;
  return draftId;
}

export async function setSellDraftId(id: string | null): Promise<void> {
  draftId = id;
  hydrated = true;
  try {
    if (id) await AsyncStorage.setItem(KEY, id);
    else await AsyncStorage.removeItem(KEY);
  } catch {
    // Ignore persistence failures — in-memory id still works for the session.
  }
}
