const STORAGE_KEY = 'koci_pokoj_state_v1';

const defaultState = {
  pawCoins: 0,
  boxes: 0,
  accessoryBoxes: 0,
  pausedSessionMs: 0,
  remainderMs: 0,
  startTime: null,
  inventory: [], // { uid, catId, inRoom }
  accessories: [], // { uid, accessoryId, equippedCatUid }
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return { ...defaultState };
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}