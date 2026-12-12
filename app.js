/* ============================================================
   دفتر عملائي — تطبيق ويب مستقل (PWA)
   كل البيانات بتتحفظ على الموبايل نفسه في localStorage.
   ============================================================ */
'use strict';

const STORE_KEY = 'clients.v1';
const SHEET_KEY = 'sheet.v1';
const INSTALL_KEY = 'install.hidden.v1';
const TASKS_KEY = 'tasks.v1';
const TASKS_LOG_KEY = 'tasklog.v1';

const STATUS_ORDER = ['new', 'contacted', 'offer', 'booked', 'lost'];
const STATUS_LABEL = {
  new: 'جديد',
  contacted: 'كلمته',
  offer: 'بعتله عرض',
  booked: 'حجز',
  lost: 'خسرته'
};
const SOURCES = ['فيسبوك', 'واتساب', 'صاحب', 'معرض', 'إعلان'];

/* ---------- أيقونات ---------- */

const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICON = {
  plus: SVG_OPEN + '<path d="M12 5v14M5 12h14"/></svg>',
  phone: SVG_OPEN + '<path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 6.1 6.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/></svg>',
  chat: SVG_OPEN + '<path d="M20.5 12.2c0 3.9-3.8 7-8.5 7a9.9 9.9 0 0 1-2.8-.4L4.5 20.5l1.3-3.6A6.6 6.6 0 0 1 3.5 12.2c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7Z"/></svg>',
  pencil: SVG_OPEN + '<path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/></svg>',
  calendar: SVG_OPEN + '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  check: SVG_OPEN + '<path d="M5 12.5 10 17.5 19.5 7"/></svg>',
  xmark: SVG_OPEN + '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  alert: SVG_OPEN + '<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
  back: SVG_OPEN + '<path d="M9 5l7 7-7 7"/></svg>',
  download: SVG_OPEN + '<path d="M12 4v10M8 10.5l4 4 4-4M5 19.5h14"/></svg>',
  users: SVG_OPEN + '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.4a3.5 3.5 0 0 1 0 6.7M17.5 14.9c2.1.7 3.5 2.4 3.5 5.1"/></svg>',
  install: SVG_OPEN + '<path d="M12 4v9M8.5 9.5 12 13l3.5-3.5"/><path d="M5 15.5v2.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2.5"/></svg>'
};

/* ---------- تواريخ ---------- */

const pad2 = (n) => (n < 10 ? '0' + n : String(n));

function dateStr(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function today() {
  return dateStr(new Date());
}

function afterDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateStr(d);
}

function daysFromToday(iso) {
  if (!iso) return 0;
  const base = new Date(today() + 'T00:00:00').getTime();
  const value = new Date(iso + 'T00:00:00').getTime();
  if (Number.isNaN(value)) return 0;
  return Math.round((value - base) / 86400000);
}

function shortDate(iso) {
  const parts = String(iso).split('-');
  return parts.length === 3 ? parts[2] + '/' + parts[1] : iso;
}

function weekdayOf(iso) {
  const value = new Date(iso + 'T00:00:00');
  if (Number.isNaN(value.getTime())) return shortDate(iso);
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' }).format(value);
}

function dueLabel(client) {
  if (!client.next) return '';
  const diff = daysFromToday(client.next);
  if (diff === 0) return 'متابعة النهاردة';
  if (diff === 1) return 'متابعة بكرة';
  if (diff < 0) {
    const n = -diff;
    if (n === 1) return 'فاتت يوم';
    if (n === 2) return 'فاتت يومين';
    if (n <= 10) return 'فاتت ' + n + ' أيام';
    return 'فاتت ' + n + ' يوم';
  }
  if (diff <= 6) return 'متابعة ' + weekdayOf(client.next);
  return 'متابعة ' + shortDate(client.next);
}

function isOpen(client) {
  return client.status !== 'booked' && client.status !== 'lost';
}

function isDue(client) {
  return Boolean(client.next) && isOpen(client) && daysFromToday(client.next) <= 0;
}

function countLabel(n) {
  if (n === 0) return 'مفيش عملاء';
  if (n === 1) return 'عميل واحد';
  if (n === 2) return 'عميلين';
  if (n <= 10) return n + ' عملاء';
  return n + ' عميل';
}

/* ---------- لينكات ---------- */

function waHref(phone) {
  let digits = String(phone).replace(/[^\d]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = '20' + digits.slice(1);
  return digits ? 'https://wa.me/' + digits : '';
}

function telHref(phone) {
  const digits = String(phone).replace(/[^\d+]/g, '');
  return digits ? 'tel:' + digits : '';
}

function csvUrl(value) {
  const url = String(value).trim();
  if (!url) return '';
  const published = url.match(/\/spreadsheets\/d\/e\/([A-Za-z0-9_-]+)/);
  const gid = url.match(/[?&#]gid=(\d+)/);
  if (published) return 'https://docs.google.com/spreadsheets/d/e/' + published[1] + '/pub?output=csv' + (gid ? '&gid=' + gid[1] : '');
  const normal = url.match(/\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
  if (normal) return 'https://docs.google.com/spreadsheets/d/' + normal[1] + '/gviz/tq?tqx=out:csv' + (gid ? '&gid=' + gid[1] : '');
  return url;
}

function clockLabel(iso) {
  const value = new Date(iso);
  if (Number.isNaN(value.getTime())) return '';
  const time = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' }).format(value);
  return dateStr(value) === today() ? 'النهاردة ' + time : shortDate(dateStr(value)) + ' ' + time;
}

/* ---------- أدوات ---------- */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function text(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function newClient() {
  return { id: '', name: '', phone: '', source: '', want: '', budget: '', status: 'new', next: '', last: today(), notes: '' };
}

function cleanClient(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  const status = STATUS_ORDER.indexOf(row.status) !== -1 ? row.status : 'new';
  return {
    id: text(row.id, 60) || 'c-restored-' + Date.now().toString(36) + '-' + index,
    name: text(row.name, 80),
    phone: text(row.phone, 40),
    source: text(row.source, 40),
    want: text(row.want, 200),
    budget: text(row.budget, 40),
    status: status,
    next: text(row.next, 10),
    last: text(row.last, 10),
    notes: text(row.notes, 600)
  };
}

/* ---------- استيراد الليدز ---------- */

function phoneKey(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

function normalizeHeader(value) {
  return String(value)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[_\-\u2013\u2014]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const FIELD_KEYS = {
  name: ['full name', 'fullname', 'lead name', 'name', 'first name', 'client name', 'customer name', 'اسم', 'الاسم', 'اسم العميل', 'الاسم بالكامل', 'الاسم الكامل', 'العميل'],
  phone: ['phone number', 'phone', 'mobile number', 'mobile', 'whatsapp number', 'whatsapp', 'telephone', 'tel', 'number', 'رقم الموبايل', 'رقم الهاتف', 'رقم التليفون', 'الموبايل', 'موبايل', 'الهاتف', 'هاتف', 'التليفون', 'تليفون', 'رقم', 'الجوال', 'جوال'],
  budget: ['budget', 'price range', 'ميزانية', 'الميزانية', 'حد الميزانية'],
  want: ['interest', 'product', 'service', 'package', 'offer', 'what are you interested in', 'المنتج', 'الخدمة', 'الباكدج', 'الباقة', 'العرض', 'مهتم بايه', 'مهتم بإيه', 'الطلب'],
  source: ['campaign name', 'campaign', 'ad name', 'platform', 'source', 'form name', 'الحملة', 'اسم الحملة', 'المصدر', 'المنصة', 'المنصه'],
  notes: ['notes', 'note', 'message', 'comment', 'comments', 'ملاحظات', 'ملاحظة', 'رسالة', 'الرسالة', 'تعليق'],
  email: ['email', 'e mail', 'ايميل', 'الايميل', 'البريد الالكتروني', 'بريد الكتروني'],
  date: ['created time', 'created_time', 'date', 'submitted at', 'التاريخ', 'وقت الانشاء', 'تاريخ الانشاء', 'وقت الإنشاء', 'تاريخ الإنشاء']
};

function pickDelimiter(sample) {
  const options = [',', '\t', ';', '|'];
  let best = ',';
  let bestCount = 0;
  options.forEach((option) => {
    let count = 0;
    let quoted = false;
    for (let i = 0; i < sample.length; i += 1) {
      const ch = sample[i];
      if (ch === '"') quoted = !quoted;
      else if (!quoted && ch === option) count += 1;
    }
    if (count > bestCount) {
      best = option;
      bestCount = count;
    }
  });
  return best;
}

function tokenize(block, delimiter) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < block.length; i += 1) {
    const ch = block[i];
    if (quoted) {
      if (ch === '"') {
        if (block[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((cells) => cells.some((value) => value.trim() !== ''));
}

function isIdentifierHeader(header) {
  const normalized = normalizeHeader(header);
  if (!normalized) return true;
  if (/(^|\s)id$/.test(normalized)) return true;
  if (normalized.indexOf('organic') !== -1) return true;
  if (/رقم (الحملة|الاعلان|الإعلان|الاستمارة)/.test(normalized)) return true;
  return false;
}

function isNoiseHeader(header) {
  const normalized = normalizeHeader(header);
  return isIdentifierHeader(header) || normalized.indexOf('platform') !== -1 || normalized.indexOf('form name') !== -1 || normalized === 'form';
}

function mapColumns(headers) {
  const normalized = headers.map(normalizeHeader);
  const map = {};
  const taken = new Set();
  Object.keys(FIELD_KEYS).forEach((field) => { map[field] = -1; });

  Object.keys(FIELD_KEYS).forEach((field) => {
    const keys = FIELD_KEYS[field];
    for (let k = 0; k < keys.length; k += 1) {
      const found = normalized.findIndex((header, index) => header === keys[k] && !taken.has(index));
      if (found !== -1) {
        map[field] = found;
        taken.add(found);
        return;
      }
    }
  });

  Object.keys(FIELD_KEYS).forEach((field) => {
    if (map[field] !== -1) return;
    const keys = FIELD_KEYS[field];
    for (let k = 0; k < keys.length; k += 1) {
      const found = normalized.findIndex((header, index) => !taken.has(index)
        && header.length > 2
        && !isIdentifierHeader(header)
        && (header.indexOf(keys[k]) !== -1 || keys[k].indexOf(header) !== -1));
      if (found !== -1) {
        map[field] = found;
        taken.add(found);
        return;
      }
    }
  });

  return { map: map, taken: taken };
}

function parseDateCell(value) {
  const raw = String(value).trim();
  if (!raw) return '';
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[1] + '-' + iso[2] + '-' + iso[3];
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? '' : dateStr(parsed);
}

function looksLikePhone(value) {
  const digits = String(value).replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 && /^[\d+\s\-()]+$/.test(String(value).trim());
}

function digitsOnly(value) {
  return String(value).replace(/\D/g, '');
}

function readLeads(block) {
  const clean = String(block).replace(/\r\n?/g, '\n').trim();
  if (!clean) return [];
  const delimiter = pickDelimiter(clean.split('\n').slice(0, 5).join('\n'));
  const rows = tokenize(clean, delimiter);
  if (rows.length === 0) return [];

  const header = rows[0];
  const mapped = mapColumns(header);
  const map = mapped.map;
  const used = mapped.taken;
  const hasHeader = map.name !== -1 || map.phone !== -1;
  const body = hasHeader ? rows.slice(1) : rows;

  const leads = [];
  body.forEach((cells) => {
    const at = (index) => (index >= 0 && index < cells.length ? cells[index].trim() : '');
    let name = at(map.name);
    let phone = at(map.phone);
    const want = at(map.want);
    const budget = at(map.budget);
    const source = at(map.source);
    const note = at(map.notes);
    const email = at(map.email);
    const created = parseDateCell(at(map.date));

    const spare = [];
    cells.forEach((cell, index) => {
      const value = cell.trim();
      if (!value) return;
      if (hasHeader) {
        if (used.has(index)) return;
        if (isNoiseHeader(header[index] || '')) return;
        if (/^\d{6,}$/.test(value)) return;
      }
      spare.push(value);
    });

    if (!hasHeader) {
      const phoneCell = cells.map((cell) => cell.trim()).find((cell) => looksLikePhone(cell));
      phone = phoneCell || '';
      const rest = cells.map((cell) => cell.trim()).filter((cell) => cell && cell !== phoneCell);
      const longest = rest.slice().sort((a, b) => b.length - a.length)[0] || '';
      name = longest;
      spare.length = 0;
      rest.forEach((value) => { if (value !== longest) spare.push(value); });
    }

    if (!name && !phone) return;
    if (!name && phone) name = 'عميل ' + phone.slice(-4);
    if (!phone) {
      const maybe = spare.find((value) => looksLikePhone(value));
      if (maybe) {
        phone = maybe;
        const index = spare.indexOf(maybe);
        if (index !== -1) spare.splice(index, 1);
      }
    }

    const notes = [];
    if (note) notes.push(note);
    if (email) notes.push('إيميل: ' + email);
    if (spare.length) notes.push(spare.slice(0, 4).join(' · '));

    leads.push({
      name: name.slice(0, 80),
      phone: digitsOnly(phone).length >= 8 ? phone.replace(/\s+/g, ' ').slice(0, 40) : '',
      want: want.slice(0, 200),
      budget: budget.slice(0, 40),
      source: source.slice(0, 40),
      notes: notes.join(' · ').slice(0, 600),
      last: created || today()
    });
  });
  return leads;
}

/* ---------- التخزين على الجهاز ---------- */

let storageOk = true;

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (error) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    storageOk = true;
    return true;
  } catch (error) {
    storageOk = false;
    return false;
  }
}

function loadClients() {
  const raw = readStore(STORE_KEY, []);
  return Array.isArray(raw) ? raw.map(cleanClient) : [];
}

const EMPTY_SHEET = { url: '', lastPull: '', lastAdded: 0, error: '' };

function loadSheet() {
  const raw = readStore(SHEET_KEY, null);
  return raw && typeof raw === 'object' ? Object.assign({}, EMPTY_SHEET, raw) : Object.assign({}, EMPTY_SHEET);
}

/* ---------- المهام اليومية ---------- */

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
const DAY_NAME = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const DAY_SHORT = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
const DEFAULT_TASKS = ['أذكار الصباح', 'أذكار المساء', 'قراءة سورة البقرة'];

function newTask() {
  return { id: '', name: '', days: ALL_DAYS.slice(), created: today() };
}

function cleanTask(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  const days = Array.isArray(row.days)
    ? Array.from(new Set(row.days.map((day) => Number(day)).filter((day) => day >= 0 && day <= 6)))
    : [];
  return {
    id: text(row.id, 60) || 't-restored-' + Date.now().toString(36) + '-' + index,
    name: text(row.name, 80),
    days: days.length ? days.sort() : ALL_DAYS.slice(),
    created: text(row.created, 10) || today()
  };
}

function loadTasks() {
  let raw = null;
  try { raw = localStorage.getItem(TASKS_KEY); } catch (error) { raw = null; }
  if (raw == null) {
    const seeded = DEFAULT_TASKS.map((name, index) => ({ id: 't-seed-' + index, name: name, days: ALL_DAYS.slice(), created: today() }));
    writeStore(TASKS_KEY, seeded);
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(cleanTask).filter((task) => task.name) : [];
  } catch (error) {
    return [];
  }
}

function loadTaskLog() {
  const raw = readStore(TASKS_LOG_KEY, null);
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function dayOf(iso) {
  const value = new Date(iso + 'T00:00:00');
  return Number.isNaN(value.getTime()) ? -1 : value.getDay();
}

function isScheduled(task, iso) {
  return task.days.indexOf(dayOf(iso)) !== -1;
}

function markOf(taskId, iso) {
  const day = log[iso];
  if (!day) return '';
  return day[taskId] === 'done' ? 'done' : day[taskId] === 'missed' ? 'missed' : '';
}

function setMark(taskId, iso, value) {
  const day = Object.assign({}, log[iso] || {});
  if (value) day[taskId] = value; else delete day[taskId];
  const next = Object.assign({}, log);
  if (Object.keys(day).length) next[iso] = day; else delete next[iso];
  log = next;
  writeStore(TASKS_LOG_KEY, log);
}

function startOfWeek() {
  const base = new Date(today() + 'T00:00:00');
  base.setDate(base.getDate() - ((base.getDay() + 1) % 7));
  return base;
}

function weekDates() {
  const base = startOfWeek();
  const list = [];
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(base);
    day.setDate(base.getDate() + i);
    list.push(dateStr(day));
  }
  return list;
}

function streakOf(task) {
  const todayIso = today();
  let count = 0;
  if (isScheduled(task, todayIso) && todayIso >= task.created) {
    const now = markOf(task.id, todayIso);
    if (now === 'missed') return 0;
    if (now === 'done') count += 1;
  }
  const cursor = new Date(todayIso + 'T00:00:00');
  for (let i = 1; i < 400; i += 1) {
    const day = new Date(cursor);
    day.setDate(cursor.getDate() - i);
    const iso = dateStr(day);
    if (iso < task.created) break;
    if (!isScheduled(task, iso)) continue;
    if (markOf(task.id, iso) === 'done') count += 1;
    else break;
  }
  return count;
}

function streakLabel(n) {
  if (n === 0) return 'لسه مفيش سلسلة';
  if (n === 1) return 'يوم ورا بعض';
  if (n === 2) return 'يومين ورا بعض';
  if (n <= 10) return n + ' أيام ورا بعض';
  return n + ' يوم ورا بعض';
}

function todayTasks() {
  const iso = today();
  return tasks.filter((task) => isScheduled(task, iso) && iso >= task.created);
}

function tasksDoneToday() {
  const iso = today();
  return todayTasks().filter((task) => markOf(task.id, iso) === 'done').length;
}

/* ---------- الحالة ---------- */

let clients = loadClients();
let sheet = loadSheet();
let tab = clients.some(isDue) ? 'today' : 'all';
let draft = null;
let draftIsNew = true;
let dirty = false;
let cancelAsk = false;
let confirmDelete = false;
let errorText = '';
let toast = '';
let showBackup = false;
let restoreText = '';
let restoreStep = 0;
let restoreNote = '';
let importText = '';
let importNote = '';
let importResult = null;
let lastImportIds = [];
let sheetInput = sheet.url || '';
let pulling = false;
let installEvent = null;
let installDismissed = readStore(INSTALL_KEY, false) === true;

let tasks = loadTasks();
let log = loadTaskLog();
let taskDraft = null;
let taskDraftIsNew = true;
let taskError = '';
let taskConfirmDelete = false;
let dayStamp = today();
let updateReady = false;

const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

/* ---------- قطع الواجهة ---------- */

function statusChip(status) {
  return '<span class="nb-chip s-' + status + '"><i class="nb-dot"></i>' + STATUS_LABEL[status] + '</span>';
}

function followUpHTML(client) {
  if (!client.next) {
    return '<span class="nb-when is-none">' + ICON.calendar + 'مفيش ميعاد متابعة</span>';
  }
  const diff = daysFromToday(client.next);
  const tone = !isOpen(client) ? 'is-off' : diff < 0 ? 'is-late' : diff === 0 ? 'is-today' : '';
  return '<span class="nb-when ' + tone + '">' + ICON.calendar + esc(dueLabel(client)) + '</span>';
}

function clientCard(client) {
  const diff = client.next ? daysFromToday(client.next) : 1;
  const late = isOpen(client) && Boolean(client.next) && diff < 0;
  const dueToday = isOpen(client) && Boolean(client.next) && diff === 0;
  const tel = telHref(client.phone);
  const wa = waHref(client.phone);
  const meta = [
    client.budget ? 'ميزانية ' + client.budget : '',
    client.last ? 'آخر تواصل ' + shortDate(client.last) : ''
  ].filter(Boolean);

  const metaHTML = meta.length
    ? '<p class="nb-meta">' + meta.map((item, index) => '<span>' + (index ? '<i class="nb-sep" aria-hidden="true"></i>' : '') + esc(item) + '</span>').join('') + '</p>'
    : '';

  return '<article class="nb-card' + (late ? ' is-late' : '') + (dueToday ? ' is-today' : '') + '">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="edit" data-id="' + esc(client.id) + '" title="تعديل بيانات العميل">' + esc(client.name || 'من غير اسم') + '</button>'
    + statusChip(client.status)
    + '</div>'
    + (client.phone ? '<p class="nb-phone"><bdi dir="ltr">' + esc(client.phone) + '</bdi></p>' : '')
    + (client.want ? '<p class="nb-want">' + esc(client.want) + '</p>' : '')
    + metaHTML
    + '<div class="nb-statusline">' + followUpHTML(client)
    + (client.source ? '<span class="nb-source">جاي من ' + esc(client.source) + '</span>' : '')
    + '</div>'
    + '<div class="nb-actions">'
    + (tel ? '<a class="nb-act" href="' + esc(tel) + '">' + ICON.phone + 'اتصال</a>' : '')
    + (wa ? '<a class="nb-act is-wa" href="' + esc(wa) + '" target="_blank" rel="noreferrer">' + ICON.chat + 'واتساب</a>' : '')
    + '<button type="button" class="nb-act" data-action="edit" data-id="' + esc(client.id) + '">' + ICON.pencil + 'تعديل</button>'
    + '</div>'
    + '</article>';
}

function emptyHTML(title, line, action) {
  return '<div class="nb-empty">'
    + '<span class="nb-empty-icon">' + ICON.users + '</span>'
    + '<b>' + esc(title) + '</b>'
    + '<p>' + esc(line) + '</p>'
    + (action || '')
    + '</div>';
}

function fieldHTML(label, inner, htmlFor) {
  const tag = htmlFor ? '<label class="nb-label" for="' + htmlFor + '">' + esc(label) + '</label>' : '<span class="nb-label">' + esc(label) + '</span>';
  return '<div class="nb-field">' + tag + inner + '</div>';
}

/* ---------- الفورم ---------- */

function formHTML() {
  const d = draft;
  const dateChips = [
    { label: 'النهاردة', value: today() },
    { label: 'بكرة', value: afterDays(1) },
    { label: 'بعد ٣ أيام', value: afterDays(3) },
    { label: 'بعد أسبوع', value: afterDays(7) }
  ];

  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (draftIsNew ? 'عميل جديد' : 'تعديل عميل') + '</h2>'
    + '<p class="nb-form-sub">' + esc(draftIsNew ? 'اكتب اللي تعرفه دلوقتي، وتقدر تكمله بعدين' : (d.name || 'بيانات العميل')) + '</p>'
    + '</div></div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('الاسم', '<input id="nb-name" class="nb-input" data-field="name" value="' + esc(d.name) + '" placeholder="اسم العميل" autocomplete="off">', 'nb-name')
    + fieldHTML('الموبايل', '<input id="nb-phone" class="nb-input nb-ltr" data-field="phone" type="tel" inputmode="tel" dir="ltr" value="' + esc(d.phone) + '" placeholder="01012345678" autocomplete="off">', 'nb-phone')
    + fieldHTML('جاي منين',
      '<input class="nb-input" data-field="source" value="' + esc(d.source) + '" placeholder="فيسبوك، صاحب، إعلان" autocomplete="off">'
      + '<div class="nb-chips">' + SOURCES.map((source) => '<button type="button" class="nb-chipbtn" data-action="source" data-value="' + esc(source) + '" aria-pressed="' + (d.source === source ? 'true' : 'false') + '">' + esc(source) + '</button>').join('') + '</div>')
    + '</div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('اللي بيطلبه', '<input id="nb-want" class="nb-input" data-field="want" value="' + esc(d.want) + '" placeholder="باكدج عمرة ٧ أيام، شقة ١٢٠ متر" autocomplete="off">', 'nb-want')
    + fieldHTML('الميزانية', '<input id="nb-budget" class="nb-input" data-field="budget" inputmode="numeric" value="' + esc(d.budget) + '" placeholder="60000" autocomplete="off">', 'nb-budget')
    + '</div>'

    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">المتابعة</p>'
    + fieldHTML('الحالة',
      '<div class="nb-chips nb-chips-status">' + STATUS_ORDER.map((status) => '<button type="button" class="nb-chipbtn s-' + status + '" data-action="status" data-value="' + status + '" aria-pressed="' + (d.status === status ? 'true' : 'false') + '">' + STATUS_LABEL[status] + '</button>').join('') + '</div>')
    + fieldHTML('متابعة يوم',
      '<input id="nb-next" class="nb-input nb-ltr" data-field="next" type="date" dir="ltr" value="' + esc(d.next) + '">'
      + '<div class="nb-chips">'
      + dateChips.map((chip) => '<button type="button" class="nb-chipbtn" data-action="next" data-value="' + chip.value + '" aria-pressed="' + (d.next === chip.value ? 'true' : 'false') + '">' + chip.label + '</button>').join('')
      + (d.next ? '<button type="button" class="nb-chipbtn" data-action="next" data-value="">امسح الميعاد</button>' : '')
      + '</div>', 'nb-next')
    + fieldHTML('آخر تواصل',
      '<input id="nb-last" class="nb-input nb-ltr" data-field="last" type="date" dir="ltr" value="' + esc(d.last) + '">'
      + '<div class="nb-chips"><button type="button" class="nb-chipbtn" data-action="last" data-value="' + today() + '" aria-pressed="' + (d.last === today() ? 'true' : 'false') + '">النهاردة</button></div>', 'nb-last')
    + '</div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('ملاحظات', '<textarea id="nb-notes" class="nb-input nb-area" data-field="notes" rows="3" placeholder="قال إيه، وخايف من إيه">' + esc(d.notes) + '</textarea>', 'nb-notes')
    + '</div>'

    + (errorText ? '<p class="nb-error">' + ICON.alert + esc(errorText) + '</p>' : '')

    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="save">' + (draftIsNew ? 'حفظ العميل' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="cancel">' + (cancelAsk ? 'متأكد؟' : 'إلغاء') + '</button>'
    + '</div>'
    + (draftIsNew ? '' : '<button type="button" class="nb-danger" data-action="delete">' + (confirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح العميل') + '</button>')
    + '</div>';
}

/* ---------- الشاشة الرئيسية ---------- */

function headerHTML() {
  const dateLabel = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return '<header class="nb-head">'
    + '<div><h1 class="nb-title">دفتر عملائي</h1><p class="nb-date">' + esc(dateLabel) + '</p></div>'
    + '<button type="button" class="nb-add" data-action="' + (tab === 'tasks' ? 'task-add' : 'add') + '" aria-label="' + (tab === 'tasks' ? 'مهمة جديدة' : 'عميل جديد') + '" title="' + (tab === 'tasks' ? 'مهمة جديدة' : 'عميل جديد') + '">' + ICON.plus + '</button>'
    + '</header>';
}

function updateHTML() {
  if (!updateReady) return '';
  return '<div class="nb-update" role="status">'
    + '<div><b>فيه تحديث جديد للدفتر</b><p>افتحه تاني عشان تلاقي تاب «يومي» جواه.</p></div>'
    + '<button type="button" class="nb-update-btn" data-action="reload">حدّث</button>'
    + '</div>';
}

function installHTML() {
  if (standalone || installDismissed || !installEvent) return '';
  return '<div class="nb-install">'
    + '<div><b>ثبّت الدفتر على شاشتك</b><p>يفتح زي التطبيق من غير شريط المتصفح، ويشتغل من غير نت.</p></div>'
    + '<button type="button" class="nb-install-btn" data-action="install">تثبيت</button>'
    + '<button type="button" class="nb-install-x" data-action="install-hide" aria-label="مش دلوقتي">&times;</button>'
    + '</div>';
}

function statsHTML() {
  const late = clients.filter((client) => isOpen(client) && client.next && daysFromToday(client.next) < 0).length;
  const todayCount = clients.filter((client) => isOpen(client) && client.next && daysFromToday(client.next) === 0).length;
  return '<section class="nb-stats">'
    + '<div class="nb-stat"><span class="nb-stat-n">' + clients.length + '</span><span class="nb-stat-l">كل العملاء</span></div>'
    + '<div class="nb-stat' + (late ? ' is-late' : '') + '"><span class="nb-stat-n">' + late + '</span><span class="nb-stat-l">متابعة فاتت</span></div>'
    + '<div class="nb-stat' + (todayCount ? ' is-today' : '') + '"><span class="nb-stat-n">' + todayCount + '</span><span class="nb-stat-l">متابعة النهاردة</span></div>'
    + '</section>';
}

function tabsHTML() {
  const dueCount = clients.filter(isDue).length;
  const tasksLeft = Math.max(0, todayTasks().length - tasksDoneToday());
  const tabs = [
    { id: 'today', label: 'النهاردة', badge: dueCount },
    { id: 'tasks', label: 'يومي', badge: tasksLeft },
    { id: 'all', label: 'العملاء', badge: 0 },
    { id: 'import', label: 'استيراد', badge: 0 },
    { id: 'backup', label: 'النسخة', badge: 0 }
  ];
  return '<nav class="nb-tabs" role="tablist" aria-label="أقسام الدفتر">'
    + tabs.map((item) => '<button type="button" class="nb-tab" role="tab" data-action="tab" data-tab="' + item.id + '" aria-selected="' + (tab === item.id ? 'true' : 'false') + '">'
      + item.label + (item.badge ? '<span class="nb-count' + (item.id === 'tasks' ? ' is-soft' : '') + '">' + item.badge + '</span>' : '') + '</button>').join('')
    + '</nav>';
}

function todayViewHTML() {
  const due = clients.filter(isDue).sort((a, b) => a.next.localeCompare(b.next));
  if (due.length === 0) {
    return '<section class="nb-view">' + emptyHTML(
      clients.length ? 'مفيش متابعات النهاردة' : 'لسه مفيش عملاء',
      clients.length ? 'كل متابعاتك جاية في أيام جاية. افتح تاب العملاء لو عايز تبص على حد.' : 'ابدأ بأول عميل، أو استورد كل الليدز اللي جاية من إعلاناتك مرة واحدة.',
      clients.length ? '' : '<button type="button" class="nb-primary nb-inline" data-action="add">' + ICON.plus + 'أضف أول عميل</button>'
    ) + '</section>';
  }
  return '<section class="nb-view"><div class="nb-list">' + due.map(clientCard).join('') + '</div></section>';
}

function allViewHTML() {
  if (clients.length === 0) {
    return '<section class="nb-view">' + emptyHTML(
      'دفترك فاضي',
      'ابدأ بعميل واحد من علامة +، أو استورد كل الليدز اللي جاية من الإعلانات مرة واحدة.',
      '<button type="button" class="nb-primary nb-inline" data-action="add">' + ICON.plus + 'عميل جديد</button>'
    ) + '</section>';
  }
  const rest = clients.filter((client) => !isDue(client)).sort((a, b) => {
    const an = a.next || '9999-99-99';
    const bn = b.next || '9999-99-99';
    return an === bn ? a.name.localeCompare(b.name, 'ar') : an.localeCompare(bn);
  });
  return '<section class="nb-view">'
    + '<div class="nb-list">' + rest.map(clientCard).join('') + '</div>'
    + (rest.length === 0 ? '<p class="nb-hint">كل عملائك معادهم مستحق، هتلاقيهم في تاب النهاردة.</p>' : '')
    + '<button type="button" class="nb-addrow" data-action="add">' + ICON.plus + 'أضف عميل جديد</button>'
    + '</section>';
}

function importViewHTML() {
  const sheetState = sheet;
  const sheetBlock = sheetState.url
    ? '<div class="nb-block">'
      + '<div class="nb-blockhead"><p class="nb-blocktitle">لينك شيت بيتحدّث لوحده</p><a class="nb-link" href="' + esc(sheetState.url) + '" target="_blank" rel="noreferrer">افتح الشيت</a></div>'
      + '<div class="nb-sheet ' + (pulling ? 'is-pulling' : sheetState.error ? 'is-error' : 'is-ok') + '">'
      + (pulling ? '<span class="nb-spin" aria-hidden="true"></span>بيسحب من الشيت…'
        : sheetState.error === 'fetch' ? 'اللينك ده مش مسموح للتطبيق يقرا منه. استخدم الاستيراد من فوق، أو خلّي اللينك منشور على الويب كـ CSV.'
        : sheetState.error === 'status' ? 'اللينك مش راضي يفتح. اتأكد إن الشيت منشور على الويب أو مشارك لأي حد معاه اللينك.'
        : sheetState.error === 'empty' ? 'الشيت فتح بس مفيش فيه صفوف فيها اسم ورقم. اتأكد إن أول صف فيه عناوين الأعمدة.'
        : (sheetState.lastAdded ? 'اتضاف ' + sheetState.lastAdded + ' عميل' : 'مفيش جديد') + (sheetState.lastPull ? ' · آخر سحب ' + esc(clockLabel(sheetState.lastPull)) : ''))
      + '</div>'
      + '<div class="nb-form-actions">'
      + '<button type="button" class="nb-secondary" data-action="sheet-pull"' + (pulling ? ' disabled' : '') + '>اسحب دلوقتي</button>'
      + '<button type="button" class="nb-secondary" data-action="sheet-unlink">افصل اللينك</button>'
      + '</div></div>'
    : '<div class="nb-block">'
      + '<p class="nb-blocktitle">لينك شيت بيتحدّث لوحده</p>'
      + '<p class="nb-note">لو عندك لينك بيرجّع الشيت كـ CSV، حطه هنا. كل مرة تفتح الدفتر هيحاول يجيب الجديد لوحده، وأي رقم موجود عندك مش هيتكرر. لينك جوجل العادي غالباً مش هيتقرا من هنا، فاستخدم الاستيراد من فوق.</p>'
      + '<input class="nb-input nb-ltr" data-field="sheet" value="' + esc(sheetInput) + '" placeholder="https://docs.google.com/spreadsheets/d/..." autocomplete="off">'
      + '<div class="nb-form-actions"><button type="button" class="nb-primary" data-action="sheet-save">اربط الشيت</button></div>'
      + '</div>';

  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">استيراد ليدز</h2><span class="nb-viewmeta">من إعلاناتك</span></div>'

    + '<div class="nb-block">'
    + '<p class="nb-blocktitle">من ملف أو نسخ ولصق</p>'
    + '<p class="nb-note">من Ads Manager: Leads ← Download ← CSV. أو افتح الشيت وانسخ الصفوف كلها والصقها هنا.</p>'
    + '<label class="nb-file"><input type="file" data-file="import" accept=".csv,.txt,text/csv,text/plain"><span>' + ICON.download + 'اختار ملف CSV من الموبايل</span></label>'
    + '<textarea class="nb-input nb-area nb-paste" data-field="import" rows="5" dir="ltr" placeholder="name,phone_number&#10;Ahmed Ali,01012345678&#10;Sara,01234567890">' + esc(importText) + '</textarea>'
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="import-run">استورد</button>'
    + (lastImportIds.length ? '<button type="button" class="nb-secondary" data-action="import-undo">تراجع</button>' : '')
    + '</div>'
    + (importNote ? '<p class="nb-note is-warn">' + esc(importNote) + '</p>' : '')
    + (importResult ? '<div class="nb-result" role="status"><b>' + (importResult.added ? 'اتضاف ' + importResult.added + ' عميل' : 'مفيش جديد') + '</b><p>'
      + (importResult.known ? 'و' + importResult.known + ' كانوا موجودين عندك.' : '')
      + (importResult.skipped ? ' و' + importResult.skipped + ' صف مش فيه اسم ولا رقم.' : '')
      + (importResult.added ? ' هتلاقيهم في تاب العملاء.' : '') + '</p></div>' : '')
    + '</div>'

    + sheetBlock
    + '</section>';
}

function backupViewHTML() {
  const backupText = backupJSON();
  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">نسخة احتياطية</h2><span class="nb-viewmeta">' + countLabel(clients.length) + ' · ' + tasks.length + ' مهمة</span></div>'
    + '<p class="nb-note">خد نسخة من وقت للتاني، وابعت النص لنفسك على واتساب. لو غيّرت الموبايل ارجعها من هنا.</p>'
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-secondary" data-action="backup-toggle">' + (showBackup ? 'اقفل النسخة' : 'اعمل نسخة احتياطية') + '</button>'
    + '</div>'

    + (showBackup ? '<div class="nb-backup">'
      + '<p class="nb-label">انسخ النص ده كله</p>'
      + '<pre class="nb-pre" dir="ltr">' + esc(backupText) + '</pre>'
      + '<div class="nb-form-actions">'
      + '<button type="button" class="nb-secondary" data-action="backup-copy">انسخ النسخة</button>'
      + '<button type="button" class="nb-secondary" data-action="backup-download">نزّل ملف</button>'
      + '<button type="button" class="nb-secondary" data-action="backup-share">ابعت النسخة</button>'
      + '</div>'
      + '<p class="nb-label">استرجاع من نسخة</p>'
      + '<label class="nb-file"><input type="file" data-file="restore" accept=".json,.txt,application/json,text/plain"><span>' + ICON.download + 'اختار ملف النسخة</span></label>'
      + '<textarea class="nb-input nb-area nb-paste" data-field="restore" rows="4" dir="ltr" placeholder="الصق هنا النسخة اللي نسختها">' + esc(restoreText) + '</textarea>'
      + '<div class="nb-form-actions"><button type="button" class="nb-secondary" data-action="restore">' + (restoreStep === 1 ? 'متأكد؟ دوس تاني' : 'استرجع') + '</button></div>'
      + (restoreNote ? '<p class="nb-note is-warn">' + esc(restoreNote) + '</p>' : '')
      + '</div>' : '')

    + '<div class="nb-block">'
    + '<p class="nb-blocktitle">إزاي تثبت التطبيق على الشاشة</p>'
    + '<p class="nb-note">من كروم على الأندرويد: التلات نقط اللي فوق ← «التثبيت وإنشاء اختصار» ← «تثبيت الصفحة كتطبيق». الأيقونة هتظهر على الشاشة، والدفتر هيفتح لوحده من غير شريط المتصفح.</p>'
    + '<p class="nb-note">بعد أول فتحة، التطبيق يشتغل من غير نت، وكل حاجة بتتحفظ على الموبايل ده.</p>'
    + '</div>'

    + '<div class="nb-steps">'
    + '<p class="nb-fieldset-title">إزاي تستخدمه</p>'
    + [
      'دوس + واكتب الاسم والموبايل واللي بيطلبه.',
      'بعد كل مكالمة غيّر الحالة، وحدد ميعاد المتابعة الجاي.',
      'اللي فات ميعاده بيطلع في تاب النهاردة بالأحمر.',
      'لليدز الإعلانات: من تاب استيراد انسخ صفوف الشيت والصقها، أو استورد ملف CSV.',
      'خد نسخة احتياطية كل فترة، وابعتها لنفسك على واتساب.'
    ].map((step, index) => '<div class="nb-step"><span class="nb-step-n">' + (index + 1) + '</span><span class="nb-step-text">' + esc(step) + '</span></div>').join('')
    + '</div>'
    + '</section>';
}

/* ---------- تاب يومي ---------- */

function weekHTML(task) {
  const iso = today();
  return '<div class="nb-week">' + weekDates().map((date) => {
    const scheduled = isScheduled(task, date) && date >= task.created;
    const mark = markOf(task.id, date);
    const now = date === iso;
    const state = mark === 'done' ? 'done'
      : mark === 'missed' ? 'missed'
        : !scheduled ? 'off'
          : now ? 'open'
            : date > iso ? 'next' : 'void';
    const glyph = state === 'done' ? ICON.check : state === 'missed' ? ICON.xmark : state === 'void' ? '·' : '';
    return '<span class="nb-day is-' + state + (now ? ' is-now' : '') + '">'
      + '<i class="nb-day-w">' + DAY_SHORT[dayOf(date)] + '</i>'
      + '<i class="nb-day-m">' + glyph + '</i></span>';
  }).join('') + '</div>';
}

function taskCard(task) {
  const iso = today();
  const mark = markOf(task.id, iso);
  const streak = streakOf(task);
  const scheduledToday = isScheduled(task, iso) && iso >= task.created;
  return '<article class="nb-card nb-task">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="task-edit" data-id="' + esc(task.id) + '" title="تعديل المهمة">' + esc(task.name) + '</button>'
    + '<span class="nb-streak' + (streak ? '' : ' is-zero') + '">' + esc(streakLabel(streak)) + '</span>'
    + '</div>'
    + weekHTML(task)
    + (scheduledToday ? '' : '<p class="nb-task-note">مش من ضمن مهام النهاردة</p>')
    + '<div class="nb-task-actions">'
    + '<button type="button" class="nb-mark is-done" data-action="task-mark" data-id="' + esc(task.id) + '" data-value="done" aria-pressed="' + (mark === 'done' ? 'true' : 'false') + '">' + ICON.check + 'عملتها</button>'
    + '<button type="button" class="nb-mark is-miss" data-action="task-mark" data-id="' + esc(task.id) + '" data-value="missed" aria-pressed="' + (mark === 'missed' ? 'true' : 'false') + '">' + ICON.xmark + 'فاتت</button>'
    + '</div>'
    + '</article>';
}

function tasksViewHTML() {
  if (tasks.length === 0) {
    return '<section class="nb-view">' + emptyHTML(
      'مفيش مهام لسه',
      'ضيف المهام اللي عايز تعملها كل يوم، وأشّر عليها كل يوم تعملها.',
      '<button type="button" class="nb-primary nb-inline" data-action="task-add">' + ICON.plus + 'أضف مهمة</button>'
    ) + '</section>';
  }
  const due = todayTasks().length;
  const done = tasksDoneToday();
  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">مهام النهاردة</h2><span class="nb-viewmeta">' + done + ' من ' + due + '</span></div>'
    + '<div class="nb-list">' + tasks.map(taskCard).join('') + '</div>'
    + '<button type="button" class="nb-addrow" data-action="task-add">' + ICON.plus + 'مهمة جديدة</button>'
    + '<p class="nb-hint">اليوم بيبدأ من جديد بعد نص الليل، وعلامات الأيام اللي فاتت بتفضل محفوظة.</p>'
    + '</section>';
}

function taskStatsHTML() {
  const due = todayTasks().length;
  const done = tasksDoneToday();
  const left = Math.max(0, due - done);
  const best = tasks.reduce((max, task) => Math.max(max, streakOf(task)), 0);
  return '<section class="nb-stats">'
    + '<div class="nb-stat' + (done ? ' is-today' : '') + '"><span class="nb-stat-n">' + done + '</span><span class="nb-stat-l">خلصتوا النهاردة</span></div>'
    + '<div class="nb-stat' + (left ? ' is-late' : '') + '"><span class="nb-stat-n">' + left + '</span><span class="nb-stat-l">فاضل النهاردة</span></div>'
    + '<div class="nb-stat"><span class="nb-stat-n">' + best + '</span><span class="nb-stat-l">أطول سلسلة</span></div>'
    + '</section>';
}

function taskFormHTML() {
  const d = taskDraft;
  const all = d.days.length === ALL_DAYS.length;
  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="task-cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (taskDraftIsNew ? 'مهمة جديدة' : 'تعديل مهمة') + '</h2>'
    + '<p class="nb-form-sub">' + esc(taskDraftIsNew ? 'اكتب اسمها، واختار الأيام اللي بتتكرر فيها' : (d.name || 'اسم المهمة')) + '</p>'
    + '</div></div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('اسم المهمة', '<input id="nb-task-name" class="nb-input" data-field="task-name" value="' + esc(d.name) + '" placeholder="أذكار الصباح، رياضة، مراجعة إنجليزي" autocomplete="off">', 'nb-task-name')
    + '</div>'

    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">بتتكرر إمتى</p>'
    + fieldHTML('الأيام',
      '<div class="nb-chips">'
      + WEEK_ORDER.map((day) => '<button type="button" class="nb-chipbtn" data-action="task-day" data-value="' + day + '" aria-pressed="' + (d.days.indexOf(day) !== -1 ? 'true' : 'false') + '">' + DAY_NAME[day] + '</button>').join('')
      + '<button type="button" class="nb-chipbtn" data-action="task-alldays" aria-pressed="' + (all ? 'true' : 'false') + '">كل يوم</button>'
      + '</div>')
    + '</div>'

    + (taskError ? '<p class="nb-error">' + ICON.alert + esc(taskError) + '</p>' : '')

    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="task-save">' + (taskDraftIsNew ? 'حفظ المهمة' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="task-cancel">إلغاء</button>'
    + '</div>'
    + (taskDraftIsNew ? '' : '<button type="button" class="nb-danger" data-action="task-delete">' + (taskConfirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح المهمة') + '</button>')
    + '</div>';
}

function mainHTML() {
  const warning = storageOk ? '' : '<div class="nb-warn">' + ICON.alert
    + '<div><b>البيانات مش بتتحفظ على الموبايل</b><p>مفيش مساحة للتخزين. اعمل نسخة احتياطية من تاب النسخة بعد أي إضافة، وامسح مساحة على الموبايل.</p></div></div>';

  const view = tab === 'today' ? todayViewHTML()
    : tab === 'tasks' ? tasksViewHTML()
      : tab === 'all' ? allViewHTML()
        : tab === 'import' ? importViewHTML()
          : backupViewHTML();

  return headerHTML() + updateHTML() + installHTML() + warning + (tab === 'tasks' ? taskStatsHTML() : statsHTML()) + tabsHTML() + view
    + '<p class="nb-foot">محفوظ على الموبايل ده. البيانات على الجهاز، مش على حساب. لو غيّرت الموبايل استرجعها من النسخة الاحتياطية.</p>';
}

/* ---------- الرسم ---------- */

const app = document.getElementById('app');

function render() {
  app.innerHTML = '<div class="nb">'
    + (toast ? '<div class="nb-toast" role="status">' + ICON.check + esc(toast) + '</div>' : '')
    + (draft ? formHTML() : taskDraft ? taskFormHTML() : mainHTML())
    + '</div>';
}

function say(message) {
  toast = message;
  render();
  window.setTimeout(() => {
    if (toast !== message) return;
    toast = '';
    const node = document.querySelector('.nb-toast');
    if (node) node.remove();
  }, 2400);
}

/* ---------- الفورم ---------- */

function openForm(client, isNew) {
  draft = client;
  draftIsNew = isNew;
  errorText = '';
  dirty = false;
  cancelAsk = false;
  confirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function patch(values) {
  if (!draft) return;
  dirty = true;
  Object.keys(values).forEach((key) => { draft[key] = values[key]; });
  render();
}

function closeForm() {
  draft = null;
  dirty = false;
  cancelAsk = false;
  confirmDelete = false;
  errorText = '';
  render();
}

function cancelForm() {
  if (dirty && !cancelAsk) {
    cancelAsk = true;
    render();
    return;
  }
  closeForm();
}

function saveDraft() {
  if (!draft) return;
  const name = draft.name.trim();
  if (!name) {
    errorText = 'اكتب اسم العميل الأول';
    render();
    return;
  }
  const record = Object.assign({}, draft, {
    name: name,
    phone: draft.phone.trim(),
    want: draft.want.trim(),
    budget: draft.budget.trim(),
    source: draft.source.trim(),
    notes: draft.notes.trim()
  });
  if (draftIsNew) {
    record.id = 'c-' + Date.now().toString(36);
    clients = [record].concat(clients);
  } else {
    clients = clients.map((client) => (client.id === record.id ? record : client));
  }
  writeStore(STORE_KEY, clients);
  const message = draftIsNew ? 'العميل اتضاف' : 'التعديلات اتحفظت';
  draft = null;
  dirty = false;
  cancelAsk = false;
  confirmDelete = false;
  errorText = '';
  say(message);
}

function deleteDraft() {
  if (!draft) return;
  if (!confirmDelete) {
    confirmDelete = true;
    render();
    return;
  }
  clients = clients.filter((client) => client.id !== draft.id);
  writeStore(STORE_KEY, clients);
  draft = null;
  confirmDelete = false;
  say('العميل اتمسح');
}

/* ---------- فورم المهمة ---------- */

function openTaskForm(task, isNew) {
  taskDraft = task;
  taskDraftIsNew = isNew;
  taskError = '';
  taskConfirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function closeTaskForm() {
  taskDraft = null;
  taskError = '';
  taskConfirmDelete = false;
  render();
}

function saveTaskDraft() {
  if (!taskDraft) return;
  const name = taskDraft.name.trim();
  if (!name) {
    taskError = 'اكتب اسم المهمة الأول';
    render();
    return;
  }
  if (!taskDraft.days.length) {
    taskError = 'اختار يوم واحد على الأقل';
    render();
    return;
  }
  const record = {
    id: taskDraft.id,
    name: name,
    days: taskDraft.days.slice().sort(),
    created: taskDraft.created || today()
  };
  if (taskDraftIsNew) {
    record.id = 't-' + Date.now().toString(36);
    tasks = tasks.concat([record]);
  } else {
    tasks = tasks.map((task) => (task.id === record.id ? record : task));
  }
  writeStore(TASKS_KEY, tasks);
  const message = taskDraftIsNew ? 'المهمة اتضافت' : 'التعديلات اتحفظت';
  taskDraft = null;
  taskError = '';
  taskConfirmDelete = false;
  say(message);
}

function deleteTaskDraft() {
  if (!taskDraft) return;
  if (!taskConfirmDelete) {
    taskConfirmDelete = true;
    render();
    return;
  }
  const id = taskDraft.id;
  tasks = tasks.filter((task) => task.id !== id);
  writeStore(TASKS_KEY, tasks);
  const nextLog = {};
  Object.keys(log).forEach((date) => {
    const day = Object.assign({}, log[date]);
    delete day[id];
    if (Object.keys(day).length) nextLog[date] = day;
  });
  log = nextLog;
  writeStore(TASKS_LOG_KEY, log);
  taskDraft = null;
  taskConfirmDelete = false;
  say('المهمة اتمسحت');
}

function toggleTaskMark(id, value) {
  const iso = today();
  const current = markOf(id, iso);
  setMark(id, iso, current === value ? '' : value);
  render();
}

/* ---------- استيراد ---------- */

function runImport() {
  const leads = readLeads(importText);
  if (leads.length === 0) {
    importResult = null;
    importNote = 'مفيش صفوف فيها اسم أو رقم. اتأكد إنك لصقت الجدول كله مع صف العناوين.';
    render();
    return;
  }
  const known = new Set(clients.map((client) => phoneKey(client.phone)).filter(Boolean));
  const added = [];
  let duplicates = 0;
  let skipped = 0;
  leads.forEach((lead, index) => {
    const key = phoneKey(lead.phone);
    if (key && known.has(key)) {
      duplicates += 1;
      return;
    }
    if (!lead.name && !lead.phone) {
      skipped += 1;
      return;
    }
    if (key) known.add(key);
    added.push({
      id: 'c-' + Date.now().toString(36) + '-' + index,
      name: lead.name,
      phone: lead.phone,
      source: lead.source,
      want: lead.want,
      budget: lead.budget,
      status: 'new',
      next: '',
      last: lead.last,
      notes: lead.notes
    });
  });
  if (added.length === 0) {
    importResult = { added: 0, known: duplicates, skipped: skipped, ids: [] };
    importNote = 'كل الأرقام دي موجودة عندك بالفعل، مفيش حاجة جديدة.';
    render();
    return;
  }
  clients = added.concat(clients);
  writeStore(STORE_KEY, clients);
  importResult = { added: added.length, known: duplicates, skipped: skipped, ids: added.map((client) => client.id) };
  lastImportIds = added.map((client) => client.id);
  importNote = '';
  importText = '';
  say(added.length + ' عميل اتضاف');
}

function undoImport() {
  if (!lastImportIds.length) return;
  clients = clients.filter((client) => lastImportIds.indexOf(client.id) === -1);
  writeStore(STORE_KEY, clients);
  lastImportIds = [];
  importResult = null;
  say('الاستيراد اترجع');
}

/* ---------- الشيت ---------- */

async function pullSheet(url) {
  if (!url) return;
  pulling = true;
  render();
  try {
    const response = await fetch(csvUrl(url), { headers: { accept: 'text/csv,text/plain,*/*' } });
    if (!response.ok) {
      sheet = Object.assign({}, sheet, { url: url, error: 'status' });
      writeStore(SHEET_KEY, sheet);
      return;
    }
    const body = await response.text();
    const leads = readLeads(body).filter((lead) => phoneKey(lead.phone));
    if (leads.length === 0) {
      sheet = Object.assign({}, sheet, { url: url, lastPull: new Date().toISOString(), lastAdded: 0, error: body.trim() ? 'empty' : 'status' });
      writeStore(SHEET_KEY, sheet);
      return;
    }
    const known = new Set(clients.map((client) => phoneKey(client.phone)).filter(Boolean));
    const fresh = [];
    leads.forEach((lead, index) => {
      const key = phoneKey(lead.phone);
      if (known.has(key)) return;
      known.add(key);
      fresh.push({
        id: 'c-' + Date.now().toString(36) + '-s' + index,
        name: lead.name,
        phone: lead.phone,
        source: lead.source,
        want: lead.want,
        budget: lead.budget,
        status: 'new',
        next: '',
        last: lead.last,
        notes: lead.notes
      });
    });
    if (fresh.length) {
      clients = fresh.concat(clients);
      writeStore(STORE_KEY, clients);
    }
    sheet = { url: url, lastPull: new Date().toISOString(), lastAdded: fresh.length, error: '' };
    writeStore(SHEET_KEY, sheet);
    if (fresh.length) say(fresh.length + ' عميل جديد من الشيت');
  } catch (problem) {
    sheet = Object.assign({}, sheet, { url: url, error: 'fetch' });
    writeStore(SHEET_KEY, sheet);
  } finally {
    pulling = false;
    render();
  }
}

function saveSheet() {
  const url = sheetInput.trim();
  if (!url) return;
  sheet = { url: url, lastPull: '', lastAdded: 0, error: '' };
  writeStore(SHEET_KEY, sheet);
  pullSheet(url);
}

function unlinkSheet() {
  sheet = Object.assign({}, EMPTY_SHEET);
  writeStore(SHEET_KEY, sheet);
  sheetInput = '';
  say('اللينك اتفصل');
}

/* ---------- النسخة الاحتياطية ---------- */

async function copyBackup() {
  const textValue = backupJSON();
  try {
    await navigator.clipboard.writeText(textValue);
    say('النسخة اتنسخت');
  } catch (problem) {
    const pre = document.querySelector('.nb-pre');
    if (pre) {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    say('حدد النص وانسخه بإيدك');
  }
}

function backupJSON() {
  return JSON.stringify({ app: 'dafr', v: 2, clients: clients, tasks: tasks, log: log });
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify({ app: 'dafr', v: 2, clients: clients, tasks: tasks, log: log }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dafr-backup-' + today() + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  say('الملف اتنزل');
}

async function shareBackup() {
  const payload = { title: 'نسخة دفتر عملائي', text: backupJSON() };
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (problem) {
      if (problem && problem.name === 'AbortError') return;
    }
  }
  copyBackup();
}

function restoreBackup() {
  if (restoreStep === 0) {
    if (!restoreText.trim()) {
      restoreNote = 'الصق النص الأول';
      render();
      return;
    }
    restoreStep = 1;
    restoreNote = 'دوس تاني عشان يتم الاسترجاع. البيانات الحالية هتتغير.';
    render();
    return;
  }
  try {
    const parsed = JSON.parse(restoreText);
    const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.clients) ? parsed.clients : null;
    if (!list) throw new Error('not a list');
    clients = list.map(cleanClient);
    writeStore(STORE_KEY, clients);
    if (!Array.isArray(parsed)) {
      if (Array.isArray(parsed.tasks)) {
        tasks = parsed.tasks.map(cleanTask).filter((task) => task.name);
        writeStore(TASKS_KEY, tasks);
      }
      if (parsed.log && typeof parsed.log === 'object' && !Array.isArray(parsed.log)) {
        log = parsed.log;
        writeStore(TASKS_LOG_KEY, log);
      }
    }
    restoreStep = 0;
    restoreText = '';
    restoreNote = 'تم الاسترجاع';
    say('البيانات رجعت');
  } catch (problem) {
    restoreStep = 0;
    restoreNote = 'النص مش مفهوم. اتأكد إنك نسخت النسخة الاحتياطية كلها.';
    render();
  }
}

/* ---------- التثبيت ---------- */

async function installApp() {
  if (!installEvent) return;
  installEvent.prompt();
  try {
    await installEvent.userChoice;
  } catch (problem) {
    /* المستخدم قفل النافذة */
  }
  installEvent = null;
  render();
}

/* ---------- الأحداث ---------- */

document.addEventListener('click', (event) => {
  const target = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;
  const value = target.dataset.value;

  if (action === 'tab') { tab = target.dataset.tab; render(); return; }
  if (action === 'add') { openForm(newClient(), true); return; }
  if (action === 'edit') {
    const found = clients.filter((client) => client.id === target.dataset.id)[0];
    if (found) openForm(Object.assign({}, found), false);
    return;
  }
  if (action === 'cancel') { cancelForm(); return; }
  if (action === 'save') { saveDraft(); return; }
  if (action === 'delete') { deleteDraft(); return; }
  if (action === 'source') { patch({ source: draft && draft.source === value ? '' : value }); return; }
  if (action === 'status') { patch({ status: value }); return; }
  if (action === 'next') { patch({ next: value }); return; }
  if (action === 'last') { patch({ last: value }); return; }
  if (action === 'import-run') { runImport(); return; }
  if (action === 'import-undo') { undoImport(); return; }
  if (action === 'sheet-save') { saveSheet(); return; }
  if (action === 'sheet-pull') { pullSheet(sheet.url); return; }
  if (action === 'sheet-unlink') { unlinkSheet(); return; }
  if (action === 'backup-toggle') { showBackup = !showBackup; render(); return; }
  if (action === 'backup-copy') { copyBackup(); return; }
  if (action === 'backup-download') { downloadBackup(); return; }
  if (action === 'backup-share') { shareBackup(); return; }
  if (action === 'restore') { restoreBackup(); return; }
  if (action === 'install') { installApp(); return; }
  if (action === 'install-hide') {
    installDismissed = true;
    writeStore(INSTALL_KEY, true);
    render();
    return;
  }
  if (action === 'task-add') { openTaskForm(newTask(), true); return; }
  if (action === 'task-edit') {
    const found = tasks.filter((task) => task.id === target.dataset.id)[0];
    if (found) openTaskForm({ id: found.id, name: found.name, days: found.days.slice(), created: found.created }, false);
    return;
  }
  if (action === 'task-day') {
    if (!taskDraft) return;
    const day = Number(value);
    const has = taskDraft.days.indexOf(day) !== -1;
    taskDraft.days = has ? taskDraft.days.filter((item) => item !== day) : taskDraft.days.concat([day]).sort();
    taskError = '';
    render();
    return;
  }
  if (action === 'task-alldays') {
    if (!taskDraft) return;
    taskDraft.days = taskDraft.days.length === ALL_DAYS.length ? [] : ALL_DAYS.slice();
    taskError = '';
    render();
    return;
  }
  if (action === 'task-save') { saveTaskDraft(); return; }
  if (action === 'task-cancel') { closeTaskForm(); return; }
  if (action === 'task-delete') { deleteTaskDraft(); return; }
  if (action === 'task-mark') { toggleTaskMark(target.dataset.id, value); return; }
  if (action === 'reload') { window.location.reload(); return; }
});

document.addEventListener('input', (event) => {
  const field = event.target.dataset ? event.target.dataset.field : '';
  if (!field) return;
  const value = event.target.value;
  if (field === 'task-name') {
    if (taskDraft) { taskDraft.name = value; taskError = ''; }
    return;
  }
  if (field === 'import') { importText = value; importResult = null; importNote = ''; return; }
  if (field === 'restore') { restoreText = value; restoreStep = 0; restoreNote = ''; return; }
  if (field === 'sheet') { sheetInput = value; return; }
  if (!draft) return;
  draft[field] = value;
  dirty = true;
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (!target.dataset || !target.dataset.file) return;
  const file = target.files && target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const content = String(reader.result || '').slice(0, 400000);
    if (target.dataset.file === 'import') {
      importText = content;
      importNote = 'الملف اتقرا. دوس استورد.';
      importResult = null;
    } else {
      restoreText = content;
      restoreStep = 0;
      restoreNote = 'الملف اتقرا. دوس استرجع.';
    }
    render();
  };
  reader.onerror = () => {
    if (target.dataset.file === 'import') importNote = 'مش عارف أقرا الملف ده. افتحه وانسخ الصفوف والصقها هنا.';
    else restoreNote = 'مش عارف أقرا الملف ده.';
    render();
  };
  reader.readAsText(file);
  target.value = '';
});

window.addEventListener('storage', (event) => {
  if (event.key === TASKS_KEY) { tasks = loadTasks(); render(); return; }
  if (event.key === TASKS_LOG_KEY) { log = loadTaskLog(); render(); return; }
  if (event.key !== STORE_KEY) return;
  clients = loadClients();
  render();
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installEvent = event;
  render();
});

window.addEventListener('appinstalled', () => {
  installEvent = null;
  installDismissed = true;
  writeStore(INSTALL_KEY, true);
  say('التطبيق اتثبت');
});

/* ---------- البداية ---------- */

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

if (sheet.url) {
  window.setTimeout(() => { pullSheet(sheet.url); }, 400);
}

/* اليوم بيبدأ جديد بعد نص الليل: نرسم تاني لو التاريخ اتغير */
window.setInterval(() => {
  const now = today();
  if (now === dayStamp) return;
  dayStamp = now;
  if (!draft && !taskDraft) render();
}, 30000);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const now = today();
  if (now === dayStamp) return;
  dayStamp = now;
  if (!draft && !taskDraft) render();
});

render();

if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    updateReady = true;
    render();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then((registration) => registration.update())
      .catch(() => {});
  });
     }
