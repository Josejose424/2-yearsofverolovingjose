// =========================================================================
// EDIT ME: packing checklist items. Add more objects the same way any time.
// =========================================================================
const CHECKLIST_ITEMS = [
  { id: 'clothes', emoji: '👕', label: 'Clothes' },
  { id: 'dress', emoji: '👗', label: 'A dress' },
  { id: 'toothpaste', emoji: '🪥', label: 'Toothpaste' },
  { id: 'sunglasses', emoji: '🕶️', label: 'Sunglasses' },
  { id: 'good-vibes', emoji: '✨', label: 'Good vibes hehe' },
  { id: 'drinks', emoji: '🍹', label: 'Drinks' },
  { id: 'appetite', emoji: '😋', label: 'An appetite' },
  { id: 'cameras', emoji: '📸', label: 'Cameras' },
  { id: 'walking-shoes', emoji: '👟', label: 'Walking shoes' },
  { id: 'smile', emoji: '😊', label: 'A pretty smile' },
  { id: 'love', emoji: '💕', label: 'Lots of love' },
];

// =========================================================================
// EDIT ME: the weekend itinerary. Add/change stops here — they render in
// order, grouped under a day flag whenever "day" changes from the row above.
// =========================================================================
const ITINERARY = [
  { day: 'Friday', time: '6:00 PM', icon: '🚗', title: 'Pickup', description: 'Pick her up and hit the road to Chicago!' },
  { day: 'Friday', time: '7:00 PM', icon: '🏨', title: 'Check-In', description: 'Check in to the hotel and get settled.' },
  { day: 'Friday', time: '9:00 PM', icon: '🍝', title: 'Dinner Reservations', description: 'Dinner reservations downtown.' },
  { day: 'Friday', time: '10:30 PM', icon: '📖', title: 'Celebrate & Anniversary Book', description: 'Back to the hotel to celebrate and start our anniversary book together, with wine 🍷.' },

  { day: 'Saturday', time: '9:00 AM', icon: '🥯', title: 'Breakfast — Bagels', description: 'Bagels at a local coffee shop in Lincoln Park.' },
  { day: 'Saturday', time: '11:00 AM', icon: '🛍️', title: 'Shopping', description: 'Shopping at Shop 260.' },
  { day: 'Saturday', time: '1:00 PM', icon: '🍽️', title: 'Lunch (TBD)', description: 'Idea: wine & pasta — or Greek fries? Still deciding!' },
  { day: 'Saturday', time: '3:00 PM', icon: '🎨', title: 'WNDR Museum', description: 'Explore the WNDR Museum.' },
  { day: 'Saturday', time: '7:00 PM', icon: '🍸', title: 'Dinner + West Town', description: 'Dinner, then check out West Town bars and photo booths!' },

  { day: 'Sunday', time: '9:00 AM', icon: '🧇', title: 'Breakfast', description: 'Breakfast before we head out for the day.' },
  { day: 'Sunday', time: '10:30 AM', icon: '🕸️', title: 'Spider-Man Museum', description: 'Check out the Spider-Man museum!' },
  { day: 'Sunday', time: '12:30 PM', icon: '🌳', title: 'Park', description: 'Relax and walk around the park.' },
  { day: 'Sunday', time: '2:00 PM', icon: '🏠', title: 'Head Home', description: 'Pack up and head home.' },
];

const STORAGE_KEY_CHECKED = 'annivApp.checkedItems';
const STORAGE_KEY_REACHED_MAP = 'annivApp.reachedMap';

// ---------- Screen navigation ----------
function showScreen(id) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ---------- Floating hearts background ----------
function spawnFloatingHearts() {
  const bg = document.getElementById('hearts-bg');
  const symbols = ['💗', '💕', '💖', '💓'];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.fontSize = 16 + Math.random() * 20 + 'px';
    const duration = 8 + Math.random() * 10;
    heart.style.animationDuration = duration + 's';
    heart.style.animationDelay = -(Math.random() * duration) + 's';
    bg.appendChild(heart);
  }
}

// ---------- Checklist ----------
function loadCheckedItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_CHECKED)) || {};
  } catch {
    return {};
  }
}

function saveCheckedItems(checked) {
  localStorage.setItem(STORAGE_KEY_CHECKED, JSON.stringify(checked));
}

function renderChecklist() {
  const list = document.getElementById('checklist-items');
  const checked = loadCheckedItems();
  list.innerHTML = '';

  CHECKLIST_ITEMS.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'checklist-item' + (checked[item.id] ? ' checked' : '');
    li.innerHTML = `
      <input type="checkbox" ${checked[item.id] ? 'checked' : ''} />
      <span class="item-emoji">${item.emoji}</span>
      <span>${item.label}</span>
    `;
    li.addEventListener('click', (e) => {
      e.preventDefault();
      const isChecked = !checked[item.id];
      checked[item.id] = isChecked;
      saveCheckedItems(checked);
      renderChecklist();
    });
    list.appendChild(li);
  });

  const doneCount = CHECKLIST_ITEMS.filter((i) => checked[i.id]).length;
  document.getElementById('checklist-progress').textContent =
    `${doneCount} / ${CHECKLIST_ITEMS.length} packed`;
}

// ---------- Road map ----------
function renderMap() {
  const container = document.getElementById('stops-container');
  container.innerHTML = '';

  let lastDay = null;
  ITINERARY.forEach((stop, index) => {
    if (stop.day !== lastDay) {
      const flag = document.createElement('div');
      flag.className = 'stop-day-flag';
      flag.textContent = stop.day;
      container.appendChild(flag);
      lastDay = stop.day;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'stop-wrapper ' + (index % 2 === 0 ? 'side-left' : 'side-right');

    const tile = document.createElement('div');
    tile.className = 'stop-tile';
    tile.innerHTML = `
      <span class="stop-icon">${stop.icon}</span>
      <span class="stop-time">${stop.time}</span>
      <p class="stop-title">${stop.title}</p>
    `;
    tile.addEventListener('click', () => openStopModal(stop));

    wrapper.appendChild(tile);
    container.appendChild(wrapper);
  });
}

function openStopModal(stop) {
  document.getElementById('modal-icon').textContent = stop.icon;
  document.getElementById('modal-day').textContent = `${stop.day} · ${stop.time}`;
  document.getElementById('modal-title').textContent = stop.title;
  document.getElementById('modal-desc').textContent = stop.description;
  document.getElementById('modal-overlay').classList.add('active');
}

function closeStopModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

// ---------- Wire up ----------
document.addEventListener('DOMContentLoaded', () => {
  spawnFloatingHearts();
  renderChecklist();
  renderMap();

  document.getElementById('btn-yes').addEventListener('click', () => {
    showScreen('screen-checklist');
  });

  document.getElementById('btn-exit-checklist').addEventListener('click', () => {
    showScreen('screen-letter');
  });

  document.getElementById('envelope').addEventListener('click', () => {
    document.getElementById('letter-card').classList.add('opened');
  });

  document.getElementById('btn-continue-to-map').addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEY_REACHED_MAP, 'true');
    showScreen('screen-map');
  });

  document.getElementById('btn-open-checklist').addEventListener('click', () => {
    showScreen('screen-checklist');
  });

  document.getElementById('btn-open-letter').addEventListener('click', () => {
    showScreen('screen-letter');
  });

  document.getElementById('btn-close-modal').addEventListener('click', closeStopModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') closeStopModal();
  });

  // Skip straight to the map on repeat visits so she isn't re-proposed to
  // every time she just wants to check the plan.
  if (localStorage.getItem(STORAGE_KEY_REACHED_MAP) === 'true') {
    showScreen('screen-map');
  } else {
    showScreen('screen-proposal');
  }
});
