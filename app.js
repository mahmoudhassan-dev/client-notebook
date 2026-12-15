/* ============================================================
   دفتر عملائي — تطبيق ويب مستقل (PWA)
   كل البيانات بتتحفظ على الموبايل نفسه في localStorage.
   ============================================================ */
'use strict';

const STORE_KEY = 'clients.v1';
const JOBS_KEY = 'jobs.v1';
const SHEET_KEY = 'sheet.v1';
const INSTALL_KEY = 'install.hidden.v1';

const STATUS_ORDER = ['new', 'contacted', 'offer', 'booked', 'lost'];
const STATUS_LABEL = {
  new: 'جديد',
  contacted: 'كلمته',
  offer: 'بعتله عرض',
  booked: 'حجز',
  lost: 'خسرته'
};
const SOURCES = ['فيسبوك', 'واتساب', 'صاحب', 'معرض', 'إعلان'];

const JOB_STATUS_ORDER = ['new', 'working', 'delivered', 'paid'];
const JOB_STATUS_LABEL = { new: 'جديد', working: 'شغال فيه', delivered: 'اتسلم', paid: 'اتدفع' };
const JOB_FILTERS = [
  { id: 'unpaid', label: 'لسه مدفعش' },
  { id: 'all', label: 'الكل' },
  { id: 'late', label: 'متأخر' },
  { id: 'paid', label: 'اتدفع' }
];

/* ---------- أيقونات ---------- */

const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICON = {
  plus: SVG_OPEN + '<path d="M12 5v14M5 12h14"/></svg>',
  phone: SVG_OPEN + '<path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 6.1 6.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/></svg>',
  chat: SVG_OPEN + '<path d="M20.5 12.2c0 3.9-3.8 7-8.5 7a9.9 9.9 0 0 1-2.8-.4L4.5 20.5l1.3-3.6A6.6 6.6 0 0 1 3.5 12.2c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7Z"/></svg>',
  pencil: SVG_OPEN + '<path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z"/></svg>',
  calendar: SVG_OPEN + '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  check: SVG_OPEN + '<path d="M5 12.5 10 17.5 19.5 7"/></svg>',
  alert: SVG_OPEN + '<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
  back: SVG_OPEN + '<path d="M9 5l7 7-7 7"/></svg>',
  download: SVG_OPEN + '<path d="M12 4v10M8 10.5l4 4 4-4M5 19.5h14"/></svg>',
  users: SVG_OPEN + '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.4a3.5 3.5 0 0 1 0 6.7M17.5 14.9c2.1.7 3.5 2.4 3.5 5.1"/></svg>',
  install: SVG_OPEN + '<path d="M12 4v9M8.5 9.5 12 13l3.5-3.5"/><path d="M5 15.5v2.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2.5"/></svg>',
  wallet: SVG_OPEN + '<path d="M4 8.2A2.7 2.7 0 0 1 6.7 5.5H19A1.5 1.5 0 0 1 20.5 7v10A1.5 1.5 0 0 1 19 18.5H6.7A2.7 2.7 0 0 1 4 15.8V8.2Z"/><path d="M4 9h12.5"/><circle cx="16.4" cy="12" r="1.15"/></svg>',
  brief: SVG_OPEN + '<rect x="3.2" y="7.4" width="17.6" height="12.2" rx="2.6"/><path d="M9 7.4V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2v1.2"/><path d="M3.2 12.4h17.6"/></svg>'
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

/* ---------- الشغل والفلوس ---------- */

function money(value) {
  const n = Math.round(Number(value) || 0);
  return n.toLocaleString('en-US');
}

function parsePrice(value) {
  const raw = String(value == null ? '' : value).replace(/[^\d.]/g, '');
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function isUnpaid(job) {
  return job.status !== 'paid';
}

function isLateJob(job) {
  if (job.status !== 'new' && job.status !== 'working') return false;
  return Boolean(job.due) && daysFromToday(job.due) < 0;
}

function unpaidTotal(list) {
  return list.filter(isUnpaid).reduce((sum, job) => sum + parsePrice(job.price), 0);
}

function jobCountLabel(n) {
  if (n === 0) return 'مفيش شغل';
  if (n === 1) return 'شغلانة واحدة';
  if (n === 2) return 'شغلانتين';
  if (n <= 10) return n + ' شغلانات';
  return n + ' شغلانة';
}

function dueChip(job) {
  if (job.status === 'paid') {
    return '<span class="nb-when is-off">' + ICON.check + esc(job.paidAt ? 'اتقبض ' + shortDate(job.paidAt) : 'اتقبض') + '</span>';
  }
  if (job.status === 'delivered') {
    return '<span class="nb-when is-today">' + ICON.wallet + 'مستني الفلوس</span>';
  }
  if (!job.due) return '<span class="nb-when is-none">' + ICON.calendar + 'مفيش ميعاد تسليم</span>';
  const diff = daysFromToday(job.due);
  const tone = isLateJob(job) ? 'is-late' : diff === 0 ? 'is-today' : '';
  let label;
  if (diff === 0) label = 'تسليم النهاردة';
  else if (diff === 1) label = 'تسليم بكرة';
  else if (diff === -1) label = 'فات التسليم يوم';
  else if (diff === -2) label = 'فات التسليم يومين';
  else if (diff < 0) label = 'فات التسليم ' + (-diff) + ' أيام';
  else label = 'تسليم ' + shortDate(job.due);
  return '<span class="nb-when ' + tone + '">' + ICON.calendar + esc(label) + '</span>';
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

function newJob() {
  return { id: '', client: '', title: '', price: '', agreed: today(), due: '', status: 'new', paidAt: '' };
}

function cleanJob(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  const status = JOB_STATUS_ORDER.indexOf(row.status) !== -1 ? row.status : 'new';
  return {
    id: text(row.id, 60) || 'j-restored-' + Date.now().toString(36) + '-' + index,
    client: text(row.client, 80),
    title: text(row.title, 200),
    price: text(String(row.price == null ? '' : row.price), 20),
    agreed: text(row.agreed, 10),
    due: text(row.due, 10),
    status: status,
    paidAt: text(row.paidAt, 10)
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

function loadJobs() {
  const raw = readStore(JOBS_KEY, []);
  return Array.isArray(raw) ? raw.map(cleanJob) : [];
}

const EMPTY_SHEET = { url: '', lastPull: '', lastAdded: 0, error: '' };

function loadSheet() {
  const raw = readStore(SHEET_KEY, null);
  return raw && typeof raw === 'object' ? Object.assign({}, EMPTY_SHEET, raw) : Object.assign({}, EMPTY_SHEET);
}

/* ---------- الحالة ---------- */

let clients = loadClients();
let sheet = loadSheet();
let jobs = loadJobs();
let tab = clients.some(isDue) ? 'today' : 'all';
let jobFilter = jobs.some(isUnpaid) ? 'unpaid' : 'all';
let jobGroup = 'job';
let jobDraft = null;
let jobDraftIsNew = true;
let jobDirty = false;
let jobError = '';
let jobCancelAsk = false;
let jobConfirmDelete = false;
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

/* ---------- الشغل ---------- */

function jobChip(status) {
  return '<span class="nb-chip j-' + status + '"><i class="nb-dot"></i>' + JOB_STATUS_LABEL[status] + '</span>';
}

function jobCardHTML(job) {
  const late = isLateJob(job);
  const paid = job.status === 'paid';
  return '<article class="nb-card' + (late ? ' is-late' : '') + (job.status === 'delivered' ? ' is-today' : '') + '">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="job-edit" data-id="' + esc(job.id) + '" title="تعديل الشغلانة">' + esc(job.client || 'من غير اسم') + '</button>'
    + jobChip(job.status)
    + '</div>'
    + (job.title ? '<p class="nb-want">' + esc(job.title) + '</p>' : '')
    + '<div class="nb-jline">'
    + '<span class="nb-jprice">' + money(parsePrice(job.price)) + '<span class="nb-jcur">جنيه</span></span>'
    + dueChip(job)
    + '</div>'
    + '<div class="nb-actions is-2">'
    + (paid
      ? '<button type="button" class="nb-act" data-action="job-unpay" data-id="' + esc(job.id) + '">' + ICON.back + 'لسه مدفعش</button>'
      : '<button type="button" class="nb-act is-pay" data-action="job-paid" data-id="' + esc(job.id) + '">' + ICON.check + 'اتدفع</button>')
    + '<button type="button" class="nb-act" data-action="job-edit" data-id="' + esc(job.id) + '">' + ICON.pencil + 'تعديل</button>'
    + '</div>'
    + '</article>';
}

function jobMatches(job) {
  if (jobFilter === 'unpaid') return isUnpaid(job);
  if (jobFilter === 'late') return isLateJob(job);
  if (jobFilter === 'paid') return job.status === 'paid';
  return true;
}

function jobSort(a, b) {
  const ap = a.status === 'paid' ? 1 : 0;
  const bp = b.status === 'paid' ? 1 : 0;
  if (ap !== bp) return ap - bp;
  const ad = a.due || '9999-99-99';
  const bd = b.due || '9999-99-99';
  if (ad !== bd) return ad.localeCompare(bd);
  return (b.agreed || '').localeCompare(a.agreed || '');
}

function jobsByClientHTML(list) {
  const groups = [];
  const index = {};
  list.forEach((job) => {
    const key = (job.client || 'من غير اسم').trim();
    if (!index[key]) {
      index[key] = { name: key, jobs: [], owed: 0 };
      groups.push(index[key]);
    }
    index[key].jobs.push(job);
    if (isUnpaid(job)) index[key].owed += parsePrice(job.price);
  });
  groups.sort((a, b) => (b.owed - a.owed) || a.name.localeCompare(b.name, 'ar'));
  return groups.map((group) => '<div class="nb-group">'
    + '<div class="nb-grouphead"><span>' + esc(group.name) + '</span><span>' + (group.owed ? money(group.owed) + ' جنيه' : 'مفيش عليه') + '</span></div>'
    + '<div class="nb-list">' + group.jobs.map(jobCardHTML).join('') + '</div>'
    + '</div>').join('');
}

function jobsViewHTML() {
  const head = '<div class="nb-viewhead"><h2 class="nb-viewtitle">الشغل والفلوس</h2>'
    + '<span class="nb-viewmeta">' + esc(jobCountLabel(jobs.length)) + '</span></div>';

  if (jobs.length === 0) {
    return '<section class="nb-view">' + head
      + emptyHTML('لسه مفيش شغل مسجل', 'كل شغلانة بتاخدها سجلها هنا: اسم العميل، السعر، وميعاد التسليم. وتعرف على طول مين لسه مدفعش.',
        '<button type="button" class="nb-primary nb-inline" data-action="add-job">' + ICON.plus + 'أضف أول شغلانة</button>')
      + '</section>';
  }

  const seg = '<div class="nb-seg" role="group" aria-label="طريقة العرض">'
    + '<button type="button" class="nb-seg-btn" data-action="job-group" data-value="job" aria-pressed="' + (jobGroup === 'job' ? 'true' : 'false') + '">بالشغلانة</button>'
    + '<button type="button" class="nb-seg-btn" data-action="job-group" data-value="client" aria-pressed="' + (jobGroup === 'client' ? 'true' : 'false') + '">بالعميل</button>'
    + '</div>';

  const countFor = (id) => (id === 'all' ? jobs.length
    : id === 'unpaid' ? jobs.filter(isUnpaid).length
      : id === 'late' ? jobs.filter(isLateJob).length
        : jobs.filter((job) => job.status === 'paid').length);
  const filters = '<div class="nb-chips nb-jfilter">' + JOB_FILTERS.map((item) => '<button type="button" class="nb-chipbtn" data-action="job-filter" data-value="' + item.id + '" aria-pressed="' + (jobFilter === item.id ? 'true' : 'false') + '">' + esc(item.label) + ' ' + countFor(item.id) + '</button>').join('') + '</div>';

  const visible = jobs.filter(jobMatches).sort(jobSort);
  const list = visible.length === 0
    ? emptyHTML('مفيش حاجة هنا', jobFilter === 'unpaid' ? 'كل شغلك اتدفع، مفيش حد مديونلك.' : 'مفيش شغل في الفلتر ده دلوقتي.', '')
    : (jobGroup === 'client' ? jobsByClientHTML(visible) : '<div class="nb-list">' + visible.map(jobCardHTML).join('') + '</div>');

  return '<section class="nb-view">' + head + seg + filters + list
    + '<button type="button" class="nb-addrow" data-action="add-job">' + ICON.plus + 'أضف شغلانة جديدة</button>'
    + '</section>';
}

/* ---------- فورم الشغل ---------- */

function jobFormHTML() {
  const d = jobDraft;
  const names = [];
  jobs.forEach((job) => {
    const name = (job.client || '').trim();
    if (name && names.indexOf(name) === -1) names.push(name);
  });
  clients.forEach((client) => {
    const name = (client.name || '').trim();
    if (name && names.indexOf(name) === -1) names.push(name);
  });
  const dateChips = [
    { label: 'النهاردة', value: today() },
    { label: 'بكرة', value: afterDays(1) },
    { label: 'بعد ٣ أيام', value: afterDays(3) },
    { label: 'بعد أسبوع', value: afterDays(7) }
  ];

  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="job-cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (jobDraftIsNew ? 'شغلانة جديدة' : 'تعديل الشغلانة') + '</h2>'
    + '<p class="nb-form-sub">' + esc(jobDraftIsNew ? 'اسم العميل، السعر، وميعاد التسليم' : (d.client || 'تفاصيل الشغلانة')) + '</p>'
    + '</div></div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('اسم العميل',
      '<input id="nj-client" class="nb-input" data-field="client" list="nj-names" value="' + esc(d.client) + '" placeholder="اسم العميل" autocomplete="off">'
      + (names.length ? '<datalist id="nj-names">' + names.map((name) => '<option value="' + esc(name) + '"></option>').join('') + '</datalist>' : ''), 'nj-client')
    + fieldHTML('الشغلانة', '<input id="nj-title" class="nb-input" data-field="title" value="' + esc(d.title) + '" placeholder="مونتاج ريل ٦٠ ثانية، فيديو ٥ دقايق" autocomplete="off">', 'nj-title')
    + fieldHTML('السعر المتفق عليه', '<input id="nj-price" class="nb-input nb-ltr" data-field="price" inputmode="numeric" value="' + esc(d.price) + '" placeholder="1500" autocomplete="off">', 'nj-price')
    + '</div>'

    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">المواعيد</p>'
    + fieldHTML('تاريخ الاتفاق', '<input id="nj-agreed" class="nb-input nb-ltr" data-field="agreed" type="date" dir="ltr" value="' + esc(d.agreed) + '">', 'nj-agreed')
    + fieldHTML('ميعاد التسليم',
      '<input id="nj-due" class="nb-input nb-ltr" data-field="due" type="date" dir="ltr" value="' + esc(d.due) + '">'
      + '<div class="nb-chips">'
      + dateChips.map((chip) => '<button type="button" class="nb-chipbtn" data-action="job-due" data-value="' + chip.value + '" aria-pressed="' + (d.due === chip.value ? 'true' : 'false') + '">' + chip.label + '</button>').join('')
      + (d.due ? '<button type="button" class="nb-chipbtn" data-action="job-due" data-value="">امسح الميعاد</button>' : '')
      + '</div>', 'nj-due')
    + '</div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('الحالة',
      '<div class="nb-chips">' + JOB_STATUS_ORDER.map((status) => '<button type="button" class="nb-chipbtn j-' + status + '" data-action="job-status" data-value="' + status + '" aria-pressed="' + (d.status === status ? 'true' : 'false') + '">' + JOB_STATUS_LABEL[status] + '</button>').join('') + '</div>')
    + '</div>'

    + (jobError ? '<p class="nb-error">' + ICON.alert + esc(jobError) + '</p>' : '')

    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="job-save">' + (jobDraftIsNew ? 'حفظ الشغلانة' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="job-cancel">' + (jobCancelAsk ? 'متأكد؟' : 'إلغاء') + '</button>'
    + '</div>'
    + (jobDraftIsNew ? '' : '<button type="button" class="nb-danger" data-action="job-delete">' + (jobConfirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح الشغلانة') + '</button>')
    + '</div>';
}

/* ---------- الشاشة الرئيسية ---------- */

function headerHTML() {
  const dateLabel = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return '<header class="nb-head">'
    + '<div><h1 class="nb-title">دفتر عملائي</h1><p class="nb-date">' + esc(dateLabel) + '</p></div>'
    + '<button type="button" class="nb-add" data-action="' + (tab === 'jobs' ? 'add-job' : 'add') + '" aria-label="' + (tab === 'jobs' ? 'شغلانة جديدة' : 'عميل جديد') + '" title="' + (tab === 'jobs' ? 'شغلانة جديدة' : 'عميل جديد') + '">' + ICON.plus + '</button>'
    + '</header>';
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
  if (tab === 'jobs') {
    const owed = unpaidTotal(jobs);
    const owing = [];
    jobs.filter(isUnpaid).forEach((job) => {
      const key = (job.client || 'من غير اسم').trim();
      if (owing.indexOf(key) === -1) owing.push(key);
    });
    const late = jobs.filter(isLateJob).length;
    return '<section class="nb-stats">'
      + '<div class="nb-stat' + (owed ? ' is-today' : '') + '"><span class="nb-stat-n">' + money(owed) + '</span><span class="nb-stat-l">لسه مدفعش (جنيه)</span></div>'
      + '<div class="nb-stat"><span class="nb-stat-n">' + owing.length + '</span><span class="nb-stat-l">عملاء عليهم فلوس</span></div>'
      + '<div class="nb-stat' + (late ? ' is-late' : '') + '"><span class="nb-stat-n">' + late + '</span><span class="nb-stat-l">فات معاده</span></div>'
      + '</section>';
  }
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
  const tabs = [
    { id: 'today', label: 'النهاردة', badge: dueCount },
    { id: 'jobs', label: 'الشغل', badge: 0 },
    { id: 'all', label: 'العملاء', badge: 0 },
    { id: 'import', label: 'استيراد', badge: 0 },
    { id: 'backup', label: 'النسخة', badge: 0 }
  ];
  return '<nav class="nb-tabs is-5" role="tablist" aria-label="أقسام الدفتر">'
    + tabs.map((item) => '<button type="button" class="nb-tab" role="tab" data-action="tab" data-tab="' + item.id + '" aria-selected="' + (tab === item.id ? 'true' : 'false') + '">'
      + item.label + (item.badge ? '<span class="nb-count">' + item.badge + '</span>' : '') + '</button>').join('')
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
  const dump = backupText();
  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">نسخة احتياطية</h2><span class="nb-viewmeta">' + countLabel(clients.length) + ' · ' + jobCountLabel(jobs.length) + '</span></div>'
    + '<p class="nb-note">خد نسخة من وقت للتاني، وابعت النص لنفسك على واتساب. النسخة فيها العملاء والشغل مع بعض. لو غيّرت الموبايل ارجعها من هنا.</p>'
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-secondary" data-action="backup-toggle">' + (showBackup ? 'اقفل النسخة' : 'اعمل نسخة احتياطية') + '</button>'
    + '</div>'

    + (showBackup ? '<div class="nb-backup">'
      + '<p class="nb-label">انسخ النص ده كله</p>'
      + '<pre class="nb-pre" dir="ltr">' + esc(dump) + '</pre>'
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
      'من تاب الشغل: سجل كل شغلانة بسعرها وميعاد تسليمها، وعلّم عليها اتدفع لما تقبض.',
      'بعد كل مكالمة غيّر الحالة، وحدد ميعاد المتابعة الجاي.',
      'اللي فات ميعاده بيطلع في تاب النهاردة بالأحمر.',
      'لليدز الإعلانات: من تاب استيراد انسخ صفوف الشيت والصقها، أو استورد ملف CSV.',
      'خد نسخة احتياطية كل فترة، وابعتها لنفسك على واتساب.'
    ].map((step, index) => '<div class="nb-step"><span class="nb-step-n">' + (index + 1) + '</span><span class="nb-step-text">' + esc(step) + '</span></div>').join('')
    + '</div>'
    + '</section>';
}

function mainHTML() {
  const warning = storageOk ? '' : '<div class="nb-warn">' + ICON.alert
    + '<div><b>البيانات مش بتتحفظ على الموبايل</b><p>مفيش مساحة للتخزين. اعمل نسخة احتياطية من تاب النسخة بعد أي إضافة، وامسح مساحة على الموبايل.</p></div></div>';

  const view = tab === 'today' ? todayViewHTML()
    : tab === 'jobs' ? jobsViewHTML()
    : tab === 'all' ? allViewHTML()
      : tab === 'import' ? importViewHTML()
        : backupViewHTML();

  return headerHTML() + installHTML() + warning + statsHTML() + tabsHTML() + view
    + '<p class="nb-foot">محفوظ على الموبايل ده. البيانات على الجهاز، مش على حساب. لو غيّرت الموبايل استرجعها من النسخة الاحتياطية.</p>';
}

/* ---------- الرسم ---------- */

const app = document.getElementById('app');

function render() {
  app.innerHTML = '<div class="nb">'
    + (toast ? '<div class="nb-toast" role="status">' + ICON.check + esc(toast) + '</div>' : '')
    + (draft ? formHTML() : jobDraft ? jobFormHTML() : mainHTML())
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

/* ---------- فورم الشغل ---------- */

function openJobForm(job, isNew) {
  jobDraft = job;
  jobDraftIsNew = isNew;
  jobError = '';
  jobDirty = false;
  jobCancelAsk = false;
  jobConfirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function patchJob(values) {
  if (!jobDraft) return;
  jobDirty = true;
  Object.keys(values).forEach((key) => { jobDraft[key] = values[key]; });
  render();
}

function closeJobForm() {
  jobDraft = null;
  jobDirty = false;
  jobError = '';
  jobCancelAsk = false;
  jobConfirmDelete = false;
  render();
}

function cancelJobForm() {
  if (jobDirty && !jobCancelAsk) {
    jobCancelAsk = true;
    render();
    return;
  }
  closeJobForm();
}

function saveJobDraft() {
  if (!jobDraft) return;
  const isNew = jobDraftIsNew;
  const client = String(jobDraft.client || '').trim();
  const title = String(jobDraft.title || '').trim();
  const price = parsePrice(jobDraft.price);
  if (!client) {
    jobError = 'اكتب اسم العميل الأول';
    render();
    return;
  }
  if (!title) {
    jobError = 'اكتب الشغلانة دي إيه';
    render();
    return;
  }
  if (!price) {
    jobError = 'اكتب السعر المتفق عليه';
    render();
    return;
  }
  const record = {
    id: jobDraft.id || 'j-' + Date.now().toString(36),
    client: client.slice(0, 80),
    title: title.slice(0, 200),
    price: String(price),
    agreed: jobDraft.agreed || today(),
    due: jobDraft.due || '',
    status: JOB_STATUS_ORDER.indexOf(jobDraft.status) !== -1 ? jobDraft.status : 'new',
    paidAt: jobDraft.status === 'paid' ? (jobDraft.paidAt || today()) : ''
  };
  if (isNew) jobs = [record].concat(jobs);
  else jobs = jobs.map((job) => (job.id === record.id ? record : job));
  writeStore(JOBS_KEY, jobs);
  jobDraft = null;
  jobDirty = false;
  jobError = '';
  jobCancelAsk = false;
  jobConfirmDelete = false;
  say(isNew ? 'الشغلانة اتضافت' : 'التعديلات اتحفظت');
}

function deleteJobDraft() {
  if (!jobDraft) return;
  if (!jobConfirmDelete) {
    jobConfirmDelete = true;
    render();
    return;
  }
  jobs = jobs.filter((job) => job.id !== jobDraft.id);
  writeStore(JOBS_KEY, jobs);
  jobDraft = null;
  jobDirty = false;
  jobConfirmDelete = false;
  say('الشغلانة اتمسحت');
}

function setJobPaid(id, paid) {
  jobs = jobs.map((job) => {
    if (job.id !== id) return job;
    return Object.assign({}, job, {
      status: paid ? 'paid' : (job.status === 'paid' ? 'delivered' : job.status),
      paidAt: paid ? today() : ''
    });
  });
  writeStore(JOBS_KEY, jobs);
  say(paid ? 'اتعلم إنه اتدفع' : 'رجعناه لسه مدفعش');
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

function backupPayload() {
  return { v: 2, savedAt: new Date().toISOString(), clients: clients, jobs: jobs };
}

function backupText() {
  return JSON.stringify(backupPayload());
}

async function copyBackup() {
  const textValue = backupText();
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

function downloadBackup() {
  const blob = new Blob([JSON.stringify(backupPayload(), null, 2)], { type: 'application/json' });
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
  const payload = { title: 'نسخة دفتر عملائي', text: backupText() };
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
    let nextClients = null;
    let nextJobs = null;
    if (Array.isArray(parsed)) {
      nextClients = parsed.map(cleanClient);
    } else if (parsed && Array.isArray(parsed.clients)) {
      nextClients = parsed.clients.map(cleanClient);
      nextJobs = Array.isArray(parsed.jobs) ? parsed.jobs.map(cleanJob) : [];
    }
    if (!nextClients) throw new Error('not a list');
    clients = nextClients;
    writeStore(STORE_KEY, clients);
    if (nextJobs) {
      jobs = nextJobs;
      writeStore(JOBS_KEY, jobs);
    }
    restoreStep = 0;
    restoreText = '';
    restoreNote = nextJobs
      ? 'تم الاسترجاع: ' + countLabel(clients.length) + ' و' + jobCountLabel(jobs.length)
      : 'تم استرجاع العملاء. النسخة دي مفيهاش شغل.';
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
  if (action === 'add-job') { openJobForm(newJob(), true); return; }
  if (action === 'job-edit') {
    const foundJob = jobs.filter((job) => job.id === target.dataset.id)[0];
    if (foundJob) openJobForm(Object.assign({}, foundJob), false);
    return;
  }
  if (action === 'job-cancel') { cancelJobForm(); return; }
  if (action === 'job-save') { saveJobDraft(); return; }
  if (action === 'job-delete') { deleteJobDraft(); return; }
  if (action === 'job-status') { patchJob({ status: value }); return; }
  if (action === 'job-due') { patchJob({ due: value }); return; }
  if (action === 'job-paid') { setJobPaid(target.dataset.id, true); return; }
  if (action === 'job-unpay') { setJobPaid(target.dataset.id, false); return; }
  if (action === 'job-filter') { jobFilter = value; render(); return; }
  if (action === 'job-group') { jobGroup = value; render(); return; }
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
});

document.addEventListener('input', (event) => {
  const field = event.target.dataset ? event.target.dataset.field : '';
  if (!field) return;
  const value = event.target.value;
  if (field === 'import') { importText = value; importResult = null; importNote = ''; return; }
  if (field === 'restore') { restoreText = value; restoreStep = 0; restoreNote = ''; return; }
  if (field === 'sheet') { sheetInput = value; return; }
  if (jobDraft) { jobDraft[field] = value; jobDirty = true; return; }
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
  if (event.key === JOBS_KEY) {
    jobs = loadJobs();
    render();
    return;
  }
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

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
