/** Simple in-memory + session draft id for the sell wizard. */
let draftId: string | null = null;

export function getSellDraftId() {
  return draftId;
}

export function setSellDraftId(id: string | null) {
  draftId = id;
}
