import { RARITIES, CAT_CATALOG, getCatById } from '../data/cats.js';
import { ACCESSORY_CATALOG, getAccessoryById } from '../data/accessories.js';
import { generateRollStrip } from '../core/gacha.js';

const CARD_STEP = 118;
const BOX_PRICE = 1;
const RARITY_RANK = {
  legendary: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1,
};

export class UIManager {
  constructor(timer, initialState, onSave, onShowRoom, onRoomStateChange) {
    this.timer = timer;
    this.pawCoins = initialState.pawCoins || 0;
    this.boxes = initialState.boxes || 0;
    this.accessoryBoxes = initialState.accessoryBoxes || 0;
    this.inventory = initialState.inventory || [];
    this.accessories = initialState.accessories || [];

    this.onSave = onSave;
    this.onShowRoom = onShowRoom;
    this.onRoomStateChange = onRoomStateChange;

    this.activeInvSubtab = 'cats';
    this.isRolling = false;
    this.lastRollType = 'cat';
    this.lastRolledUid = null;
    this.equippingAccessoryUid = null;

    this.roomView = document.getElementById('room-view');
    this.timerView = document.getElementById('timer-view');
    this.inventoryView = document.getElementById('inventory-view');

    this.navTimerBtn = document.getElementById('nav-timer-btn');
    this.navRoomBtn = document.getElementById('nav-room-btn');
    this.navInventoryBtn = document.getElementById('nav-inventory-btn');

    this.pawCoinsEl = document.getElementById('paw-coins-count');
    this.timerDisplay = document.getElementById('timer-display');
    this.nextCoinHint = document.getElementById('next-coin-hint');
    this.toggleTimerBtn = document.getElementById('toggle-timer-btn');
    this.resetTimerBtn = document.getElementById('reset-timer-btn');

    this.subtabCatsBtn = document.getElementById('subtab-cats-btn');
    this.subtabAccBtn = document.getElementById('subtab-acc-btn');
    this.boxPanelTitle = document.getElementById('box-panel-title');
    this.invPawCoinsEl = document.getElementById('inv-paw-coins');
    this.buyBoxBtn = document.getElementById('buy-box-btn');
    this.openBoxBtn = document.getElementById('open-box-btn');
    this.catsBtn = document.getElementById('cats-drawer-btn');
    this.inventoryTitle = document.getElementById('inventory-title');
    this.inventoryStats = document.getElementById('inventory-stats');
    this.inventoryGrid = document.getElementById('inventory-grid');

    this.caseModal = document.getElementById('case-modal');
    this.caseTitle = document.getElementById('case-title');
    this.caseViewport = document.getElementById('case-viewport');
    this.caseStrip = document.getElementById('case-strip');
    this.caseResult = document.getElementById('case-result');
    this.resultPreview = document.getElementById('result-preview');
    this.resultName = document.getElementById('result-name');
    this.resultRarity = document.getElementById('result-rarity');
    this.resultPrimaryBtn = document.getElementById('result-primary-btn');
    this.closeCaseBtn = document.getElementById('close-case-btn');

    this.equipModal = document.getElementById('equip-modal');
    this.equipAccName = document.getElementById('equip-acc-name');
    this.equipCatsList = document.getElementById('equip-cats-list');
    this.closeEquipBtn = document.getElementById('close-equip-btn');

    this.bindEvents();
    this.updateEconomyUI();
    this.updateCatsCountUI();
  }

  bindEvents() {
    this.navTimerBtn.addEventListener('click', () => this.switchTab('timer'));
    this.navRoomBtn.addEventListener('click', () => this.switchTab('room'));
    this.navInventoryBtn.addEventListener('click', () => this.switchTab('inventory'));
    this.catsBtn.addEventListener('click', () => this.switchTab('inventory'));

    this.subtabCatsBtn.addEventListener('click', () => this.switchInvSubtab('cats'));
    this.subtabAccBtn.addEventListener('click', () => this.switchInvSubtab('accessories'));

    this.toggleTimerBtn.addEventListener('click', () => {
      if (this.timer.isRunning()) this.timer.pause();
      else this.timer.start();
    });

    this.resetTimerBtn.addEventListener('click', () => this.timer.reset());
    this.buyBoxBtn.addEventListener('click', () => this.buyCurrentBox());
    this.openBoxBtn.addEventListener('click', () => this.startCaseOpen());

    this.resultPrimaryBtn.addEventListener('click', () => {
      if (!this.lastRolledUid) return;

      if (this.lastRollType === 'cat') {
        this.setCatInRoom(this.lastRolledUid, true);
        this.caseModal.classList.add('hidden');
        this.switchTab('room');
      } else {
        const accUid = this.lastRolledUid;
        this.caseModal.classList.add('hidden');
        this.openEquipModal(accUid);
      }
    });

    this.closeCaseBtn.addEventListener('click', () => {
      if (!this.isRolling) {
        this.caseModal.classList.add('hidden');
        this.renderInventory();
      }
    });

    this.closeEquipBtn.addEventListener('click', () => {
      this.equipModal.classList.add('hidden');
      this.equippingAccessoryUid = null;
    });
  }

  switchTab(tab) {
    this.timerView.classList.toggle('hidden', tab !== 'timer');
    this.roomView.classList.toggle('hidden', tab !== 'room');
    this.inventoryView.classList.toggle('hidden', tab !== 'inventory');

    this.navTimerBtn.classList.toggle('active', tab === 'timer');
    this.navRoomBtn.classList.toggle('active', tab === 'room');
    this.navInventoryBtn.classList.toggle('active', tab === 'inventory');

    if (tab === 'room' && this.onShowRoom) {
      this.onShowRoom();
    } else if (tab === 'inventory') {
      this.renderInventory();
    }
  }

  switchInvSubtab(subtab) {
    this.activeInvSubtab = subtab;
    this.subtabCatsBtn.classList.toggle('active', subtab === 'cats');
    this.subtabAccBtn.classList.toggle('active', subtab === 'accessories');
    this.renderInventory();
  }

  addPawCoins(amount) {
    this.pawCoins += amount;
    this.updateEconomyUI();
    this.persist();
  }

  buyCurrentBox() {
    if (this.pawCoins < BOX_PRICE) return;
    this.pawCoins -= BOX_PRICE;

    if (this.activeInvSubtab === 'cats') {
      this.boxes += 1;
    } else {
      this.accessoryBoxes += 1;
    }

    this.updateEconomyUI();
    this.persist();
  }

  updateEconomyUI() {
    this.pawCoinsEl.textContent = this.pawCoins;
    this.invPawCoinsEl.textContent = this.pawCoins;

    const isCats = this.activeInvSubtab === 'cats';
    const currentBoxes = isCats ? this.boxes : this.accessoryBoxes;
    const label = isCats ? 'Skrzynki z kotami' : 'Skrzynki z akcesoriami';

    this.boxPanelTitle.innerHTML = `${label}: <strong id="box-count">${currentBoxes}</strong>`;
    this.buyBoxBtn.disabled = this.pawCoins < BOX_PRICE;
    this.openBoxBtn.disabled = currentBoxes <= 0 || this.isRolling;
  }

  startCaseOpen() {
    if (this.isRolling) return;
    const isCats = this.activeInvSubtab === 'cats';
    const currentBoxes = isCats ? this.boxes : this.accessoryBoxes;
    if (currentBoxes <= 0) return;

    if (isCats) this.boxes -= 1;
    else this.accessoryBoxes -= 1;

    this.isRolling = true;
    this.lastRollType = isCats ? 'cat' : 'accessory';
    this.updateEconomyUI();
    this.persist();

    const catalog = isCats ? CAT_CATALOG : ACCESSORY_CATALOG;
    const { strip, winner, winIndex } = generateRollStrip(catalog, 50, 42);

    this.caseTitle.textContent = isCats ? 'Otwieranie skrzynki z kotem' : 'Otwieranie skrzynki z akcesorium';
    this.caseResult.classList.add('hidden');
    this.caseModal.classList.remove('hidden');

    this.caseStrip.style.transition = 'none';
    this.caseStrip.style.transform = 'translateX(0px)';
    this.caseStrip.innerHTML = strip
      .map((item) => {
        const r = RARITIES[item.rarity];
        const bg = isCats ? item.body : item.color;
        const border = isCats ? item.side : item.accent;
        const radius = isCats ? '8px' : '50%';
        return `
          <div class="roll-card" style="border-bottom: 4px solid ${r.color}">
            <div class="roll-cat-icon" style="background: ${bg}; border-color: ${border}; border-radius: ${radius}"></div>
            <span class="roll-cat-name">${item.name}</span>
            <span class="roll-cat-rarity" style="color: ${r.color}">${r.label}</span>
          </div>
        `;
      })
      .join('');

    void this.caseStrip.offsetWidth;

    const viewportCenter = this.caseViewport.offsetWidth / 2;
    const cardCenter = winIndex * CARD_STEP + 55;
    const randomOffset = (Math.random() - 0.5) * 76;
    const targetX = viewportCenter - (cardCenter + randomOffset);

    this.caseStrip.style.transition = 'transform 4.4s cubic-bezier(0.1, 0.88, 0.2, 1)';
    this.caseStrip.style.transform = `translateX(${targetX}px)`;

    setTimeout(() => {
      this.finishCaseOpen(winner);
    }, 4500);
  }

  finishCaseOpen(winner) {
    this.isRolling = false;
    this.updateEconomyUI();

    const isCat = this.lastRollType === 'cat';
    const uid = `${isCat ? 'cat' : 'acc'}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    this.lastRolledUid = uid;

    if (isCat) {
      this.inventory.push({ uid, catId: winner.id, inRoom: false });
      this.resultPrimaryBtn.textContent = 'Dodaj do pokoju';
      this.resultPrimaryBtn.disabled = false;
      this.resultPreview.style.borderRadius = '12px';
      this.resultPreview.style.background = winner.body;
      this.resultPreview.style.borderColor = winner.side;
    } else {
      this.accessories.push({ uid, accessoryId: winner.id, equippedCatUid: null });
      this.resultPrimaryBtn.textContent = this.inventory.length > 0 ? 'Załóż kotu' : 'Brak kotów';
      this.resultPrimaryBtn.disabled = this.inventory.length === 0;
      this.resultPreview.style.borderRadius = '50%';
      this.resultPreview.style.background = winner.color;
      this.resultPreview.style.borderColor = winner.accent;
    }

    this.persist();
    this.updateCatsCountUI();

    const r = RARITIES[winner.rarity];
    this.resultName.textContent = winner.name;
    this.resultRarity.textContent = r.label;
    this.resultRarity.style.color = r.color;
    this.caseResult.classList.remove('hidden');
  }

  setCatInRoom(uid, inRoom) {
    const item = this.inventory.find((c) => c.uid === uid);
    if (!item) return;
    item.inRoom = inRoom;
    this.persist();
    this.updateCatsCountUI();
    this.onRoomStateChange(this.inventory, this.accessories);
  }

  equipAccessoryToCat(accUid, catUid) {
    const acc = this.accessories.find((a) => a.uid === accUid);
    if (!acc) return;

    if (catUid) {
      for (const other of this.accessories) {
        if (other.equippedCatUid === catUid) {
          other.equippedCatUid = null;
        }
      }
    }

    acc.equippedCatUid = catUid;
    this.persist();
    this.onRoomStateChange(this.inventory, this.accessories);
    this.renderInventory();
  }

  openEquipModal(accUid) {
    const accItem = this.accessories.find((a) => a.uid === accUid);
    if (!accItem) return;

    if (this.inventory.length === 0) {
      this.switchInvSubtab('cats');
      return;
    }

    this.equippingAccessoryUid = accUid;
    const accMeta = getAccessoryById(accItem.accessoryId);
    this.equipAccName.textContent = accMeta.name;

    this.equipCatsList.innerHTML = this.inventory
      .map((catItem) => {
        const catMeta = getCatById(catItem.catId);
        const r = RARITIES[catMeta.rarity];
        const currentAcc = this.accessories.find((a) => a.equippedCatUid === catItem.uid);
        const currentAccLabel = currentAcc ? `Nosi: ${getAccessoryById(currentAcc.accessoryId).name}` : r.label;

        return `
          <div class="equip-cat-row">
            <div class="equip-cat-info">
              <span class="equip-cat-dot" style="background: ${catMeta.body}; border-color: ${catMeta.side}"></span>
              <div>
                <div class="cat-row-name">${catMeta.name} ${catItem.inRoom ? '(w pokoju)' : ''}</div>
                <div class="cat-row-rarity" style="color: ${r.color}">${currentAccLabel}</div>
              </div>
            </div>
            <button class="btn small primary" data-cat-uid="${catItem.uid}">Wybierz</button>
          </div>
        `;
      })
      .join('');

    this.equipCatsList.querySelectorAll('button[data-cat-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catUid = btn.getAttribute('data-cat-uid');
        if (this.equippingAccessoryUid && catUid) {
          this.equipAccessoryToCat(this.equippingAccessoryUid, catUid);
        }
        this.equipModal.classList.add('hidden');
        this.equippingAccessoryUid = null;
      });
    });

    this.equipModal.classList.remove('hidden');
  }

  updateCatsCountUI() {
    const inRoomCount = this.inventory.filter((c) => c.inRoom).length;
    const total = this.inventory.length;
    this.catsBtn.textContent = `W pokoju: ${inRoomCount}/${total}`;
  }

  pluralize(n, one, few, many) {
    if (n === 1) return one;
    const lastDigit = n % 10;
    const lastTwoDigits = n % 100;
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
      return few;
    }
    return many;
  }

  renderInventory() {
    this.updateEconomyUI();
    this.updateCatsCountUI();

    if (this.activeInvSubtab === 'cats') {
      this.renderCatsGrid();
    } else {
      this.renderAccessoriesGrid();
    }
  }

  renderCatsGrid() {
    const inRoomCount = this.inventory.filter((c) => c.inRoom).length;
    const total = this.inventory.length;
    this.inventoryTitle.textContent = 'Ekwipunek kotów';
    this.inventoryStats.textContent = `${total} ${this.pluralize(total, 'kot', 'koty', 'kotów')} (${inRoomCount} w pokoju)`;

    if (total === 0) {
      this.inventoryGrid.innerHTML = `
        <div class="empty-state">
          <p>Nie masz jeszcze żadnych kotów w kolekcji.</p>
          <button id="go-timer-empty-btn" class="btn primary small">Przejdź do Nauki, aby zdobyć Paw Coiny</button>
        </div>
      `;
      document.getElementById('go-timer-empty-btn')?.addEventListener('click', () => {
        this.switchTab('timer');
      });
      return;
    }

    const sorted = [...this.inventory].sort((a, b) => {
      const catA = getCatById(a.catId);
      const catB = getCatById(b.catId);
      return (RARITY_RANK[catB.rarity] || 0) - (RARITY_RANK[catA.rarity] || 0);
    });

    this.inventoryGrid.innerHTML = sorted
      .map((item) => {
        const cat = getCatById(item.catId);
        const r = RARITIES[cat.rarity];
        const equipped = this.accessories.find((a) => a.equippedCatUid === item.uid);
        const accBadge = equipped ? `<span class="inv-sub-tag">${getAccessoryById(equipped.accessoryId).name}</span>` : '';

        return `
          <div class="inv-card ${item.inRoom ? 'in-room' : ''}" style="border-bottom: 4px solid ${r.color}">
            ${item.inRoom ? '<span class="inv-room-badge">W pokoju</span>' : ''}
            <div class="inv-cat-avatar" style="background: ${cat.body}; border-color: ${cat.side}; --ear-color: ${cat.side}"></div>
            <div class="inv-cat-name">${cat.name}</div>
            <div class="inv-cat-rarity" style="color: ${r.color}">${r.label}</div>
            ${accBadge}
            <button class="btn ${item.inRoom ? 'secondary' : 'primary'}" data-uid="${item.uid}">
              ${item.inRoom ? 'Schowaj z pokoju' : 'Dodaj do pokoju'}
            </button>
          </div>
        `;
      })
      .join('');

    this.inventoryGrid.querySelectorAll('button[data-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-uid');
        const target = this.inventory.find((c) => c.uid === uid);
        if (target) {
          this.setCatInRoom(uid, !target.inRoom);
          this.renderInventory();
        }
      });
    });
  }

  renderAccessoriesGrid() {
    const equippedCount = this.accessories.filter((a) => a.equippedCatUid !== null).length;
    const total = this.accessories.length;
    this.inventoryTitle.textContent = 'Ekwipunek akcesoriów';
    this.inventoryStats.textContent = `${total} ${this.pluralize(total, 'akcesorium', 'akcesoria', 'akcesoriów')} (${equippedCount} założonych)`;

    if (total === 0) {
      this.inventoryGrid.innerHTML = `
        <div class="empty-state">
          <p>Nie masz jeszcze żadnych akcesoriów. Kup skrzynkę powyżej za 1 PC!</p>
        </div>
      `;
      return;
    }

    const sorted = [...this.accessories].sort((a, b) => {
      const accA = getAccessoryById(a.accessoryId);
      const accB = getAccessoryById(b.accessoryId);
      return (RARITY_RANK[accB.rarity] || 0) - (RARITY_RANK[accA.rarity] || 0);
    });

    this.inventoryGrid.innerHTML = sorted
      .map((item) => {
        const acc = getAccessoryById(item.accessoryId);
        const r = RARITIES[acc.rarity];
        const wearer = item.equippedCatUid ? this.inventory.find((c) => c.uid === item.equippedCatUid) : null;
        const wearerName = wearer ? getCatById(wearer.catId).name : null;

        return `
          <div class="inv-card ${wearer ? 'in-room' : ''}" style="border-bottom: 4px solid ${r.color}">
            ${wearer ? '<span class="inv-room-badge">Założone</span>' : ''}
            <div class="inv-acc-avatar" style="background: ${acc.color}; border-color: ${acc.accent}"></div>
            <div class="inv-cat-name">${acc.name}</div>
            <div class="inv-cat-rarity" style="color: ${r.color}">${r.label}</div>
            ${wearerName ? `<span class="inv-sub-tag">Nosi: ${wearerName}</span>` : ''}
            <button class="btn ${wearer ? 'secondary' : 'primary'}" data-acc-uid="${item.uid}" data-equipped="${wearer ? '1' : '0'}">
              ${wearer ? 'Zdejmij' : 'Załóż kotu'}
            </button>
          </div>
        `;
      })
      .join('');

    this.inventoryGrid.querySelectorAll('button[data-acc-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const accUid = btn.getAttribute('data-acc-uid');
        const isEquipped = btn.getAttribute('data-equipped') === '1';

        if (isEquipped) {
          this.equipAccessoryToCat(accUid, null);
        } else {
          this.openEquipModal(accUid);
        }
      });
    });
  }

  updateTimerUI(timerData) {
    this.timerDisplay.textContent = timerData.formatted;
    this.toggleTimerBtn.textContent = timerData.running ? 'Pauza' : 'Start';
    this.nextCoinHint.textContent = timerData.running
      ? `Następny Paw Coin za: ${timerData.secondsToNextCoin}s`
      : `Do kolejnego Paw Coina: ${timerData.secondsToNextCoin}s`;

    this.persist({
      pausedSessionMs: timerData.pausedSessionMs,
      remainderMs: timerData.remainderMs,
      startTime: timerData.startTime,
    });
  }

  persist(extra = {}) {
    this.onSave({
      pawCoins: this.pawCoins,
      boxes: this.boxes,
      accessoryBoxes: this.accessoryBoxes,
      inventory: this.inventory,
      accessories: this.accessories,
      ...extra,
    });
  }
}