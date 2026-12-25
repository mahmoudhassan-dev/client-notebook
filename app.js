/* ============================================================
   دفتر عملائي — تطبيق ويب مستقل (PWA)
   كل البيانات بتتحفظ على الموبايل نفسه في localStorage.
   ============================================================ */
'use strict';

const STORE_KEY = 'clients.v1';
const JOBS_KEY = 'jobs.v1';
const SHEET_KEY = 'sheet.v1';
const INSTALL_KEY = 'install.hidden.v1';
const UNITS_KEY = 'units.v1';
const VIEWS_KEY = 'viewings.v1';
const DEALS_KEY = 'deals.v1';
const GOAL_KEY = 'goal.v1';
const TAB_IDS = ['today', 'all', 'units', 'viewings', 'deals', 'jobs', 'calc', 'import', 'backup'];

const STATUS_ORDER = ['new', 'contacted', 'offer', 'booked', 'lost'];
const STATUS_LABEL = {
  new: 'جديد',
  contacted: 'كلمته',
  offer: 'بعتله عرض',
  booked: 'حجز',
  lost: 'خسرته'
};
const SOURCES = ['فيسبوك', 'واتساب', 'صاحب', 'معرض', 'إعلان'];
const UNIT_KINDS = [{ id: 'first', label: 'أولي' }, { id: 'resale', label: 'ريسيل' }];
const UNIT_KIND_LABEL = { first: 'أولي', resale: 'ريسيل' };
const UNIT_STATUS_ORDER = ['available', 'reserved', 'sold'];
const UNIT_STATUS_LABEL = { available: 'متاح', reserved: 'محجوز', sold: 'متباع' };
const VIEW_RESULTS = ['لسه', 'مهتم', 'مش عاجبه', 'حجز'];
const PRIORITIES = [{ id: 'high', label: 'مستعجل' }, { id: 'normal', label: 'عادي' }];
const PRIORITY_LABEL = { high: 'مستعجل', normal: 'عادي' };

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
  return {
    id: '', name: '', phone: '', source: '', want: '', budget: '', status: 'new', next: '', last: today(), notes: '',
    priority: 'normal', unitId: '', offerDown: '15', offerYears: '7', offerTouched: false, history: []
  };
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
    notes: text(row.notes, 600),
    priority: row.priority === 'high' ? 'high' : 'normal',
    unitId: text(row.unitId, 60),
    offerDown: text(String(row.offerDown == null ? '' : row.offerDown), 6),
    offerYears: text(String(row.offerYears == null ? '' : row.offerYears), 6),
    offerTouched: row.offerTouched === true,
    history: Array.isArray(row.history) ? row.history.slice(-40).map((item) => {
      const entry = item && typeof item === 'object' ? item : {};
      return { d: text(entry.d, 10), k: text(entry.k, 40), t: text(entry.t, 300) };
    }) : []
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

function newUnit() {
  return { id: '', compound: '', area: '', type: '', size: '', price: '', kind: 'first', developer: '', delivery: '', status: 'available', notes: '' };
}

function cleanUnit(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  return {
    id: text(row.id, 60) || 'u-restored-' + Date.now().toString(36) + '-' + index,
    compound: text(row.compound, 80),
    area: text(row.area, 60),
    type: text(row.type, 60),
    size: text(String(row.size == null ? '' : row.size), 20),
    price: text(String(row.price == null ? '' : row.price), 20),
    kind: row.kind === 'resale' ? 'resale' : 'first',
    developer: text(row.developer, 80),
    delivery: text(row.delivery, 20),
    status: UNIT_STATUS_ORDER.indexOf(row.status) !== -1 ? row.status : 'available',
    notes: text(row.notes, 300)
  };
}

function newViewing() {
  return { id: '', clientId: '', unitId: '', date: today(), time: '', result: '', note: '' };
}

function cleanViewing(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  return {
    id: text(row.id, 60) || 'v-restored-' + Date.now().toString(36) + '-' + index,
    clientId: text(row.clientId, 60),
    unitId: text(row.unitId, 60),
    date: text(row.date, 10) || today(),
    time: text(row.time, 10),
    result: text(row.result, 30),
    note: text(row.note, 300)
  };
}

function newDeal() {
  return { id: '', clientId: '', unitId: '', bookingDate: today(), bookingValue: '', contractDate: '', commission: '', collected: '', collectedAt: '' };
}

function cleanDeal(raw, index) {
  const row = raw && typeof raw === 'object' ? raw : {};
  return {
    id: text(row.id, 60) || 'd-restored-' + Date.now().toString(36) + '-' + index,
    clientId: text(row.clientId, 60),
    unitId: text(row.unitId, 60),
    bookingDate: text(row.bookingDate, 10),
    bookingValue: text(String(row.bookingValue == null ? '' : row.bookingValue), 20),
    contractDate: text(row.contractDate, 10),
    commission: text(String(row.commission == null ? '' : row.commission), 20),
    collected: text(String(row.collected == null ? '' : row.collected), 20),
    collectedAt: text(row.collectedAt, 10)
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

function loadUnits() {
  const raw = readStore(UNITS_KEY, []);
  return Array.isArray(raw) ? raw.map(cleanUnit) : [];
}

function loadViewings() {
  const raw = readStore(VIEWS_KEY, []);
  return Array.isArray(raw) ? raw.map(cleanViewing) : [];
}

function loadDeals() {
  const raw = readStore(DEALS_KEY, []);
  return Array.isArray(raw) ? raw.map(cleanDeal) : [];
}

function loadGoal() {
  const raw = readStore(GOAL_KEY, null);
  if (!raw || typeof raw !== 'object') return { amount: '', month: monthKey() };
  return { amount: text(String(raw.amount == null ? '' : raw.amount), 12), month: text(raw.month, 7) || monthKey() };
}

/* ---------- الحالة ---------- */

let clients = loadClients();
let sheet = loadSheet();
let jobs = loadJobs();
let tab = clients.some(isDue) ? 'today' : 'all';
const startTab = new URLSearchParams(window.location.search).get('tab');
if (startTab && TAB_IDS.indexOf(startTab) !== -1) tab = startTab;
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

let units = loadUnits();
let viewings = loadViewings();
let deals = loadDeals();
let goal = loadGoal();
let goalInput = goal.amount || '';
let unitDraft = null;
let unitDraftIsNew = true;
let unitError = '';
let unitConfirmDelete = false;
let viewingDraft = null;
let viewingDraftIsNew = true;
let viewError = '';
let viewConfirmDelete = false;
let dealDraft = null;
let dealDraftIsNew = true;
let dealError = '';
let dealConfirmDelete = false;
let offerId = '';
let draftBase = null;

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
    client.budget ? 'ميزانية ' + (num(client.budget) ? money(num(client.budget)) : client.budget) : '',
    client.last ? 'آخر تواصل ' + shortDate(client.last) : ''
  ].filter(Boolean);

  const metaHTML = meta.length
    ? '<p class="nb-meta">' + meta.map((item, index) => '<span>' + (index ? '<i class="nb-sep" aria-hidden="true"></i>' : '') + esc(item) + '</span>').join('') + '</p>'
    : '';

  return '<article class="nb-card' + (late ? ' is-late' : '') + (dueToday ? ' is-today' : '') + '">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="edit" data-id="' + esc(client.id) + '" title="تعديل بيانات العميل">' + esc(client.name || 'من غير اسم') + '</button>'
    + (client.priority === 'high' ? '<span class="nb-chip p-high"><i class="nb-dot"></i>مستعجل</span>' : '')
    + statusChip(client.status)
    + '</div>'
    + (client.phone ? '<p class="nb-phone"><bdi dir="ltr">' + esc(client.phone) + '</bdi></p>' : '')
    + (client.want ? '<p class="nb-want">' + esc(client.want) + '</p>' : '')
    + (unitById(client.unitId) ? '<p class="nb-unitline">' + ICON.wallet + esc(unitLine(unitById(client.unitId))) + '</p>' : '')
    + metaHTML
    + '<div class="nb-statusline">' + followUpHTML(client)
    + (client.source ? '<span class="nb-source">جاي من ' + esc(client.source) + '</span>' : '')
    + '</div>'
    + '<div class="nb-actions">'
    + (tel ? '<a class="nb-act" href="' + esc(tel) + '">' + ICON.phone + 'اتصال</a>' : '')
    + (wa ? '<a class="nb-act is-wa" href="' + esc(wa) + '" target="_blank" rel="noreferrer">' + ICON.chat + 'واتساب</a>' : '')
    + '<button type="button" class="nb-act" data-action="edit" data-id="' + esc(client.id) + '">' + ICON.pencil + 'تعديل</button>'
    + '<button type="button" class="nb-act is-pay is-wide" data-action="offer-open" data-id="' + esc(client.id) + '">' + ICON.brief + 'عرض السداد</button>'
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

function fullDate(iso) {
  const parts = String(iso || '').split('-');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return '';
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function dateFieldHTML(field, value, id) {
  const fieldId = id || ('nb-' + field);
  const shown = fullDate(value);
  return '<div class="nb-datewrap">'
    + '<button type="button" class="nb-input nb-datebtn' + (shown ? '' : ' is-empty') + '" data-action="pick-date" data-value="' + esc(fieldId) + '">'
    + ICON.calendar + '<span dir="ltr">' + esc(shown || 'يوم/شهر/سنة') + '</span>'
    + '</button>'
    + '<input class="nb-datehidden" id="' + esc(fieldId) + '" data-field="' + esc(field) + '" type="date" value="' + esc(value) + '" tabindex="-1" aria-hidden="true">'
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
      dateFieldHTML('next', d.next, 'nb-next')
      + '<div class="nb-chips">'
      + dateChips.map((chip) => '<button type="button" class="nb-chipbtn" data-action="next" data-value="' + chip.value + '" aria-pressed="' + (d.next === chip.value ? 'true' : 'false') + '">' + chip.label + '</button>').join('')
      + (d.next ? '<button type="button" class="nb-chipbtn" data-action="next" data-value="">امسح الميعاد</button>' : '')
      + '</div>', 'nb-next')
    + fieldHTML('آخر تواصل',
      dateFieldHTML('last', d.last, 'nb-last')
      + '<div class="nb-chips"><button type="button" class="nb-chipbtn" data-action="last" data-value="' + today() + '" aria-pressed="' + (d.last === today() ? 'true' : 'false') + '">النهاردة</button></div>', 'nb-last')
    + '</div>'

    + '<div class="nb-fieldset">'
    + fieldHTML('ملاحظات', '<textarea id="nb-notes" class="nb-input nb-area" data-field="notes" rows="3" placeholder="قال إيه، وخايف من إيه">' + esc(d.notes) + '</textarea>', 'nb-notes')
    + '</div>'

    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">الأولوية والوحدة</p>'
    + fieldHTML('مستعجل ولا عادي', '<div class="nb-chips">' + PRIORITIES.map((item) => chipButton('priority', item.id, item.label, d.priority === item.id)).join('') + '</div>')
    + fieldHTML('الوحدة المرشحة', selectHTML('unitId', unitOptions(), d.unitId, 'مفيش وحدة محددة'))
    + '</div>'

    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">عرض السداد</p>'
    + fieldHTML('المقدم (%)', '<input class="nb-input nb-ltr" data-field="offerDown" inputmode="numeric" dir="ltr" value="' + esc(d.offerDown || '15') + '" placeholder="15">')
    + fieldHTML('عدد السنين', '<input class="nb-input nb-ltr" data-field="offerYears" inputmode="numeric" dir="ltr" value="' + esc(d.offerYears || '7') + '" placeholder="7">')
    + '</div>'

    + (d.history && d.history.length
      ? '<div class="nb-fieldset"><p class="nb-fieldset-title">سجل العميل</p><div class="nb-log">'
        + d.history.slice(-8).reverse().map((entry) => '<div class="nb-logrow"><span class="nb-logd">' + esc(shortDate(entry.d)) + '</span><span class="nb-logt"><b>' + esc(entry.k) + '</b> ' + esc(entry.t) + '</span></div>').join('')
        + '</div></div>'
      : '')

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
    + fieldHTML('تاريخ الاتفاق', dateFieldHTML('agreed', d.agreed, 'nj-agreed'), 'nj-agreed')
    + fieldHTML('ميعاد التسليم',
      dateFieldHTML('due', d.due, 'nj-due')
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
  const addAction = tab === 'jobs' ? 'add-job' : tab === 'units' ? 'add-unit' : tab === 'viewings' ? 'add-viewing' : tab === 'deals' ? 'add-deal' : 'add';
  const addLabel = tab === 'jobs' ? 'شغلانة جديدة' : tab === 'units' ? 'وحدة جديدة' : tab === 'viewings' ? 'معاينة جديدة' : tab === 'deals' ? 'صفقة جديدة' : 'عميل جديد';
  return '<header class="nb-head">'
    + '<div><h1 class="nb-title">دفتر عملائي</h1><p class="nb-date">' + esc(dateLabel) + '</p></div>'
    + (tab === 'calc' ? '' : '<button type="button" class="nb-add" data-action="' + addAction + '" aria-label="' + addLabel + '" title="' + addLabel + '">' + ICON.plus + '</button>')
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
  if (tab === 'calc') return '';
  if (tab === 'units') {
    const free = units.filter((unit) => unit.status === 'available').length;
    const first = units.filter((unit) => unit.kind === 'first').length;
    return '<section class="nb-stats is-4">'
      + '<div class="nb-stat"><span class="nb-stat-n">' + units.length + '</span><span class="nb-stat-l">كل الوحدات</span></div>'
      + '<div class="nb-stat' + (free ? ' is-today' : '') + '"><span class="nb-stat-n">' + free + '</span><span class="nb-stat-l">متاحة</span></div>'
      + '<div class="nb-stat"><span class="nb-stat-n">' + first + '</span><span class="nb-stat-l">أولي</span></div>'
      + '<div class="nb-stat"><span class="nb-stat-n">' + (units.length - first) + '</span><span class="nb-stat-l">ريسيل</span></div>'
      + '</section>';
  }
  if (tab === 'viewings') {
    const week = viewingsThisWeek();
    const todayCount = viewings.filter((item) => item.date === today()).length;
    const open = viewings.filter((item) => !item.result && item.date <= today()).length;
    return '<section class="nb-stats is-4">'
      + '<div class="nb-stat"><span class="nb-stat-n">' + viewings.length + '</span><span class="nb-stat-l">كل المعاينات</span></div>'
      + '<div class="nb-stat"><span class="nb-stat-n">' + week + '</span><span class="nb-stat-l">الأسبوع ده</span></div>'
      + '<div class="nb-stat' + (todayCount ? ' is-today' : '') + '"><span class="nb-stat-n">' + todayCount + '</span><span class="nb-stat-l">النهاردة</span></div>'
      + '<div class="nb-stat' + (open ? ' is-late' : '') + '"><span class="nb-stat-n">' + open + '</span><span class="nb-stat-l">مستنية نتيجة</span></div>'
      + '</section>';
  }
  if (tab === 'deals') {
    const totals = commissionTotals();
    return '<section class="nb-stats">'
      + '<div class="nb-stat"><span class="nb-stat-n">' + money(totals.due) + '</span><span class="nb-stat-l">عمولة مستحقة</span></div>'
      + '<div class="nb-stat is-today"><span class="nb-stat-n">' + money(totals.got) + '</span><span class="nb-stat-l">محصل</span></div>'
      + '<div class="nb-stat' + (totals.left ? ' is-late' : '') + '"><span class="nb-stat-n">' + money(totals.left) + '</span><span class="nb-stat-l">متبقي</span></div>'
      + '</section>';
  }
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
  return '<section class="nb-stats is-4">'
    + '<div class="nb-stat"><span class="nb-stat-n">' + clients.length + '</span><span class="nb-stat-l">كل العملاء</span></div>'
    + '<div class="nb-stat' + (late ? ' is-late' : '') + '"><span class="nb-stat-n">' + late + '</span><span class="nb-stat-l">متابعة فاتت</span></div>'
    + '<div class="nb-stat' + (todayCount ? ' is-today' : '') + '"><span class="nb-stat-n">' + todayCount + '</span><span class="nb-stat-l">متابعة النهاردة</span></div>'
    + '<div class="nb-stat"><span class="nb-stat-n">' + viewingsThisWeek() + '</span><span class="nb-stat-l">معاينات الأسبوع</span></div>'
    + '</section>';
}

function tabsHTML() {
  const dueCount = clients.filter(isDue).length;
  const tabs = [
    { id: 'today', label: 'النهاردة', badge: dueCount },
    { id: 'all', label: 'العملاء', badge: 0 },
    { id: 'units', label: 'وحداتي', badge: 0 },
    { id: 'viewings', label: 'معاينات', badge: 0 },
    { id: 'deals', label: 'عمولات', badge: 0 },
    { id: 'jobs', label: 'الشغل', badge: 0 },
    { id: 'calc', label: 'الحاسبة', badge: 0 },
    { id: 'import', label: 'استيراد', badge: 0 },
    { id: 'backup', label: 'النسخة', badge: 0 }
  ];
  return '<nav class="nb-tabs is-9" role="tablist" aria-label="أقسام الدفتر">'
    + tabs.map((item) => '<button type="button" class="nb-tab" role="tab" data-action="tab" data-tab="' + item.id + '" aria-selected="' + (tab === item.id ? 'true' : 'false') + '">'
      + item.label + (item.badge ? '<span class="nb-count">' + item.badge + '</span>' : '') + '</button>').join('')
    + '</nav>';
}

function todayViewHTML() {
  const due = clients.filter(isDue).sort((a, b) => a.next.localeCompare(b.next));
  if (due.length === 0) {
    return '<section class="nb-view">' + goalCardHTML() + emptyHTML(
      clients.length ? 'مفيش متابعات النهاردة' : 'لسه مفيش عملاء',
      clients.length ? 'كل متابعاتك جاية في أيام جاية. افتح تاب العملاء لو عايز تبص على حد.' : 'ابدأ بأول عميل، أو استورد كل الليدز اللي جاية من إعلاناتك مرة واحدة.',
      clients.length ? '' : '<button type="button" class="nb-primary nb-inline" data-action="add">' + ICON.plus + 'أضف أول عميل</button>'
    ) + '</section>';
  }
  return '<section class="nb-view">' + goalCardHTML() + '<div class="nb-list">' + due.map(clientCard).join('') + '</div></section>';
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
    : tab === 'units' ? unitsViewHTML()
    : tab === 'viewings' ? viewingsViewHTML()
    : tab === 'deals' ? dealsViewHTML()
    : tab === 'jobs' ? jobsViewHTML()
    : tab === 'calc' ? calcViewHTML()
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
    + (draft ? formHTML() : jobDraft ? jobFormHTML() : unitDraft ? unitFormHTML() : viewingDraft ? viewingFormHTML() : dealDraft ? dealFormHTML() : offerId ? offerViewHTML() : mainHTML())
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
  draftBase = JSON.parse(JSON.stringify(client));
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
  const history = Array.isArray(record.history) ? record.history.slice() : [];
  if (draftIsNew) {
    record.id = 'c-' + Date.now().toString(36);
    if (record.notes) history.push({ d: today(), k: 'أول كلام', t: record.notes });
  } else if (draftBase) {
    if (draftBase.status !== record.status) history.push({ d: today(), k: 'الحالة', t: 'بقت ' + STATUS_LABEL[record.status] });
    if (draftBase.next !== record.next) history.push({ d: today(), k: 'المتابعة', t: record.next ? 'الميعاد الجديد ' + shortDate(record.next) : 'اتشال الميعاد' });
    if (draftBase.notes !== record.notes && record.notes) history.push({ d: today(), k: 'ملاحظة', t: record.notes });
  }
  if (String(record.offerDown) !== '15' || String(record.offerYears) !== '7') record.offerTouched = true;
  record.history = history.slice(-40);
  if (draftIsNew) {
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
  return {
    v: 3,
    savedAt: new Date().toISOString(),
    clients: clients,
    jobs: jobs,
    units: units,
    viewings: viewings,
    deals: deals,
    goal: goal
  };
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
    if (parsed && !Array.isArray(parsed)) {
      if (Array.isArray(parsed.units)) { units = parsed.units.map(cleanUnit); writeStore(UNITS_KEY, units); }
      if (Array.isArray(parsed.viewings)) { viewings = parsed.viewings.map(cleanViewing); writeStore(VIEWS_KEY, viewings); }
      if (Array.isArray(parsed.deals)) { deals = parsed.deals.map(cleanDeal); writeStore(DEALS_KEY, deals); }
      if (parsed.goal && typeof parsed.goal === 'object') {
        goal = { amount: text(String(parsed.goal.amount == null ? '' : parsed.goal.amount), 12), month: text(parsed.goal.month, 7) || monthKey() };
        goalInput = goal.amount;
        writeStore(GOAL_KEY, goal);
      }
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

/* ============================================================
   v2 — زيادة على نفس الدفتر: وحداتي، معاينات، عمولات، عرض السداد
   نفس مفاتيح التخزين القديمة زي ما هي، والجديد في مفاتيح لوحده.
   ============================================================ */

function num(value) {
  const raw = String(value == null ? '' : value).replace(/[^\d.]/g, '');
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function monthKey(date) {
  const d = date || new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
}

const MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function monthName(key) {
  const parts = String(key || '').split('-');
  const index = Number(parts[1]);
  return MONTH_NAMES[index - 1] || MONTH_NAMES[new Date().getMonth()];
}

function daysLeftInMonth() {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return Math.max(0, end.getDate() - now.getDate());
}

function weekStart() {
  const now = new Date();
  const back = (now.getDay() + 1) % 7;
  return dateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back));
}

function unitById(id) {
  const found = units.filter((unit) => unit.id === id);
  return found.length ? found[0] : null;
}

function clientById(id) {
  const found = clients.filter((client) => client.id === id);
  return found.length ? found[0] : null;
}

function unitLine(unit) {
  if (!unit) return '';
  return [unit.compound, unit.type, unit.size ? unit.size + ' م²' : ''].filter(Boolean).join(' · ');
}

function unitOptions() {
  return units.map((unit) => ({ value: unit.id, label: unitLine(unit) || 'وحدة' }));
}

function clientOptions() {
  return clients.map((client) => ({ value: client.id, label: client.name || 'من غير اسم' }));
}

function selectHTML(field, options, value, placeholder) {
  return '<select class="nb-input nb-select" data-field="' + field + '">'
    + '<option value="">' + esc(placeholder || 'مفيش') + '</option>'
    + options.map((item) => '<option value="' + esc(item.value) + '"' + (item.value === value ? ' selected' : '') + '>' + esc(item.label) + '</option>').join('')
    + '</select>';
}

function chipButton(action, value, label, active, extraClass) {
  return '<button type="button" class="nb-chipbtn' + (extraClass ? ' ' + extraClass : '') + '" data-action="' + action + '" data-value="' + esc(value) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(label) + '</button>';
}

function collectedThisMonth() {
  const key = monthKey();
  return deals.reduce((sum, deal) => sum + (String(deal.collectedAt || '').slice(0, 7) === key ? num(deal.collected) : 0), 0);
}

function commissionTotals() {
  let due = 0;
  let got = 0;
  deals.forEach((deal) => { due += num(deal.commission); got += num(deal.collected); });
  return { due: due, got: got, left: Math.max(0, due - got) };
}

function viewingsThisWeek() {
  const start = weekStart();
  return viewings.filter((item) => item.date >= start).length;
}

function offerCalc(client) {
  const unit = client ? unitById(client.unitId) : null;
  const price = unit ? num(unit.price) : 0;
  const down = num(client && client.offerDown) || 15;
  const years = num(client && client.offerYears) || 7;
  const months = years * 12;
  const downAmount = Math.round(price * down / 100);
  const rest = Math.max(0, price - downAmount);
  const monthly = months ? Math.round(rest / months) : 0;
  return {
    unit: unit,
    price: price,
    down: down,
    years: years,
    downAmount: downAmount,
    monthly: monthly,
    yearOne: downAmount + monthly * 12,
    delivery: unit ? unit.delivery : ''
  };
}

function offerMessage(client) {
  const calc = offerCalc(client);
  const lines = [];
  const unitText = calc.unit ? [calc.unit.compound, calc.unit.size ? calc.unit.size + ' متر' : ''].filter(Boolean).join(' ') : 'الوحدة';
  lines.push('أهلاً ' + (client.name || '') + '، بخصوص ' + unitText + ':');
  if (calc.price) lines.push('السعر ' + money(calc.price) + ' جنيه');
  if (calc.downAmount) lines.push('المقدم ' + calc.down + ' في المية = ' + money(calc.downAmount) + ' جنيه');
  if (calc.monthly) lines.push('القسط الشهري ' + money(calc.monthly) + ' جنيه على ' + calc.years + ' سنين');
  if (calc.yearOne) lines.push('يعني أول سنة بتدفع ' + money(calc.yearOne) + ' جنيه بس');
  if (calc.delivery) lines.push('الاستلام ' + calc.delivery);
  lines.push('');
  lines.push('ملحوظة: الأرقام دي تقديرية وعلى أقساط متساوية، وبتتأكد من عرض المطور الحقيقي قبل أي حجز.');
  return lines.join('\n');
}

function goalCardHTML() {
  const amount = num(goal.amount);
  if (!amount) {
    return '<div class="nb-goal is-empty">'
      + '<div class="nb-goal-head"><span class="nb-goal-title">هدف الشهر</span>'
      + '<button type="button" class="nb-goal-set" data-action="tab" data-tab="deals">حدد هدفك</button></div>'
      + '<p class="nb-goal-hint">حدد هدف العمولة بتاع الشهر، والدفتر يحسبلك فاضلك كام.</p>'
      + '</div>';
  }
  const got = collectedThisMonth();
  const pct = Math.min(100, Math.round(got / amount * 100));
  const left = Math.max(0, amount - got);
  return '<div class="nb-goal">'
    + '<div class="nb-goal-head"><span class="nb-goal-title">هدف ' + esc(monthName(goal.month || monthKey())) + '</span>'
    + '<span class="nb-goal-val">' + money(amount) + ' <small>جنيه عمولة</small></span></div>'
    + '<div class="nb-goal-bar"><i style="width:' + pct + '%"></i></div>'
    + '<div class="nb-goal-foot"><span>محصل <b>' + money(got) + '</b> · ' + pct + '%</span><span>فاضلك <b>' + money(left) + '</b> في ' + daysLeftInMonth() + ' يوم</span></div>'
    + '</div>';
}

/* ---------- الوحدات ---------- */

function unitRowHTML(unit) {
  const price = num(unit.price);
  const nextStatus = unit.status === 'available' ? 'reserved' : unit.status === 'reserved' ? 'sold' : 'available';
  const nextLabel = unit.status === 'available' ? 'احجزها' : unit.status === 'reserved' ? 'اتنزلت' : 'رجّعها متاحة';
  return '<article class="nb-card is-unit">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="unit-edit" data-id="' + esc(unit.id) + '">' + esc(unit.compound || 'وحدة من غير اسم') + '</button>'
    + '<span class="nb-chip k-' + unit.kind + '"><i class="nb-dot"></i>' + UNIT_KIND_LABEL[unit.kind] + '</span>'
    + '</div>'
    + ([unit.type, unit.size ? unit.size + ' م²' : ''].filter(Boolean).length ? '<p class="nb-want">' + esc([unit.type, unit.size ? unit.size + ' م²' : ''].filter(Boolean).join(' · ')) + '</p>' : '')
    + '<div class="nb-statusline">'
    + '<span class="nb-when">' + ICON.wallet + (price ? money(price) + ' جنيه' : 'مفيش سعر') + '</span>'
    + '<span class="nb-source">' + esc(UNIT_STATUS_LABEL[unit.status]) + (unit.area ? ' · ' + esc(unit.area) : '') + '</span>'
    + '</div>'
    + '<div class="nb-actions">'
    + '<button type="button" class="nb-act" data-action="unit-edit" data-id="' + esc(unit.id) + '">' + ICON.pencil + 'تعديل</button>'
    + '<button type="button" class="nb-act" data-action="unit-status" data-id="' + esc(unit.id) + '" data-value="' + nextStatus + '">' + ICON.check + nextLabel + '</button>'
    + '</div>'
    + '</article>';
}

function unitsViewHTML() {
  if (units.length === 0) {
    return '<section class="nb-view">' + emptyHTML(
      'مفيش وحدات لسه',
      'ضيف الوحدات اللي بتشغلها: الكمبوند، المساحة، السعر، وأولي ولا ريسيل. بعد كده تربط أي عميل بوحدة وتعملله عرض سداد في ثانية.',
      '<button type="button" class="nb-primary nb-inline" data-action="add-unit">' + ICON.plus + 'أضف وحدة</button>'
    ) + '</section>';
  }
  const rows = units.slice().sort((a, b) => (a.compound || '').localeCompare(b.compound || '', 'ar'));
  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">وحداتي</h2><span class="nb-viewmeta">' + units.length + ' وحدة</span></div>'
    + '<div class="nb-list">' + rows.map(unitRowHTML).join('') + '</div>'
    + '<button type="button" class="nb-addrow" data-action="add-unit">' + ICON.plus + 'أضف وحدة</button>'
    + '</section>';
}

/* ---------- المعاينات ---------- */

function viewingRowHTML(item) {
  const client = clientById(item.clientId);
  const unit = unitById(item.unitId);
  const late = item.date < today() && !item.result;
  return '<article class="nb-card' + (late ? ' is-late' : '') + '">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="view-edit" data-id="' + esc(item.id) + '">' + esc(client ? client.name : 'من غير عميل') + '</button>'
    + (item.result ? '<span class="nb-chip ' + (item.result === 'مهتم' || item.result === 'حجز' ? 'v-done' : item.result === 'مش عاجبه' ? 'p-high' : 'v-open') + '"><i class="nb-dot"></i>' + esc(item.result) + '</span>' : '<span class="nb-chip v-open"><i class="nb-dot"></i>مستنية نتيجة</span>')
    + '</div>'
    + (unit ? '<p class="nb-want">' + esc(unitLine(unit)) + '</p>' : '')
    + '<div class="nb-statusline">'
    + '<span class="nb-when' + (late ? ' is-late' : item.date === today() ? ' is-today' : '') + '">' + ICON.calendar + esc(shortDate(item.date)) + (item.time ? ' · ' + esc(item.time) : '') + '</span>'
    + '<span class="nb-source">' + (item.date === today() ? 'النهاردة' : item.date > today() ? 'جاية' : 'فاتت') + '</span>'
    + '</div>'
    + (item.note ? '<p class="nb-meta"><span>' + esc(item.note) + '</span></p>' : '')
    + '<div class="nb-actions">'
    + '<button type="button" class="nb-act" data-action="view-edit" data-id="' + esc(item.id) + '">' + ICON.pencil + 'تعديل</button>'
    + '</div>'
    + '</article>';
}

function viewingsViewHTML() {
  if (viewings.length === 0) {
    return '<section class="nb-view">' + emptyHTML(
      'مفيش معاينات لسه',
      'كل معاينة تتسجل بميعادها ونتيجتها، عشان تعرف مين شاف إيه ووصل لفين.',
      '<button type="button" class="nb-primary nb-inline" data-action="add-viewing">' + ICON.plus + 'سجل معاينة</button>'
    ) + '</section>';
  }
  const rows = viewings.slice().sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
  return '<section class="nb-view">'
    + '<div class="nb-viewhead"><h2 class="nb-viewtitle">المعاينات</h2><span class="nb-viewmeta">' + viewings.length + ' معاينة</span></div>'
    + '<div class="nb-list">' + rows.map(viewingRowHTML).join('') + '</div>'
    + '<button type="button" class="nb-addrow" data-action="add-viewing">' + ICON.plus + 'سجل معاينة</button>'
    + '</section>';
}

/* ---------- العمولات ---------- */

function dealRowHTML(deal) {
  const client = clientById(deal.clientId);
  const unit = unitById(deal.unitId);
  const due = num(deal.commission);
  const got = num(deal.collected);
  const left = Math.max(0, due - got);
  return '<article class="nb-card">'
    + '<div class="nb-card-head">'
    + '<button type="button" class="nb-name" data-action="deal-edit" data-id="' + esc(deal.id) + '">' + esc(client ? client.name : 'من غير عميل') + '</button>'
    + (left ? '<span class="nb-chip p-high"><i class="nb-dot"></i>فاضل ' + money(left) + '</span>' : '<span class="nb-chip v-done"><i class="nb-dot"></i>اتقبضت</span>')
    + '</div>'
    + (unit ? '<p class="nb-want">' + esc(unitLine(unit)) + '</p>' : '')
    + '<div class="nb-dealnums">'
    + '<div><span>العمولة</span><b>' + money(due) + '</b></div>'
    + '<div><span>محصل</span><b>' + money(got) + '</b></div>'
    + '<div><span>فاضل</span><b class="' + (left ? 'is-red' : '') + '">' + money(left) + '</b></div>'
    + '</div>'
    + '<div class="nb-statusline">'
    + '<span class="nb-when">' + ICON.calendar + (deal.contractDate ? 'تعاقد ' + esc(shortDate(deal.contractDate)) : deal.bookingDate ? 'حجز ' + esc(shortDate(deal.bookingDate)) : 'مفيش تاريخ') + '</span>'
    + (deal.collectedAt ? '<span class="nb-source">اتقبض ' + esc(shortDate(deal.collectedAt)) + '</span>' : '')
    + '</div>'
    + '<div class="nb-actions">'
    + '<button type="button" class="nb-act" data-action="deal-edit" data-id="' + esc(deal.id) + '">' + ICON.pencil + 'تعديل</button>'
    + (left ? '<button type="button" class="nb-act is-pay" data-action="deal-collect" data-id="' + esc(deal.id) + '">' + ICON.wallet + 'قبضت الباقي</button>' : '')
    + '</div>'
    + '</article>';
}

function dealsViewHTML() {
  const totals = commissionTotals();
  const goalAmount = num(goal.amount);
  const goalBlock = '<div class="nb-block">'
    + '<p class="nb-blocktitle">هدف الشهر</p>'
    + '<p class="nb-note">حدد هدف العمولة بتاع الشهر. اللي بيتحسب في الهدف هو اللي بتقبضه فعلاً.</p>'
    + '<div class="nb-goalrow"><input class="nb-input nb-ltr" data-field="goal" inputmode="numeric" dir="ltr" value="' + esc(goal.amount || '') + '" placeholder="40000">'
    + '<button type="button" class="nb-primary nb-goalbtn" data-action="goal-save">حفظ</button></div>'
    + (goalAmount ? '<p class="nb-note">محصل الشهر ده: <b>' + money(collectedThisMonth()) + '</b> من ' + money(goalAmount) + ' جنيه.</p>' : '')
    + '</div>';

  if (deals.length === 0) {
    return '<section class="nb-view">' + goalBlock
      + '<div class="nb-empty">'
      + '<span class="nb-empty-icon">' + ICON.wallet + '</span>'
      + '<b>مفيش عمولات لسه</b>'
      + '<p>كل صفقة تتسجل بعمولتها، وتعرف منها المحصل والمتبقي.</p>'
      + '<button type="button" class="nb-primary nb-inline" data-action="add-deal">' + ICON.plus + 'سجل صفقة</button>'
      + '</div></section>';
  }
  const rows = deals.slice().sort((a, b) => (b.contractDate || b.bookingDate || '').localeCompare(a.contractDate || a.bookingDate || ''));
  return '<section class="nb-view">'
    + goalBlock
    + '<div class="nb-list">' + rows.map(dealRowHTML).join('') + '</div>'
    + '<button type="button" class="nb-addrow" data-action="add-deal">' + ICON.plus + 'سجل صفقة</button>'
    + '</section>';
}

/* ---------- فورم الوحدة ---------- */

function unitFormHTML() {
  const d = unitDraft;
  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="unit-cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (unitDraftIsNew ? 'وحدة جديدة' : 'تعديل الوحدة') + '</h2>'
    + '<p class="nb-form-sub">' + esc(unitDraftIsNew ? 'الكمبوند والسعر أهم حاجة، والباقي كمّله بعدين' : (d.compound || 'بيانات الوحدة')) + '</p>'
    + '</div></div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('الكمبوند', '<input class="nb-input" data-field="compound" value="' + esc(d.compound) + '" placeholder="كمبوند الياسمين" autocomplete="off">')
    + fieldHTML('المنطقة', '<input class="nb-input" data-field="area" value="' + esc(d.area) + '" placeholder="المنصورة الجديدة" autocomplete="off">')
    + '</div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('نوع الوحدة', '<input class="nb-input" data-field="type" value="' + esc(d.type) + '" placeholder="شقة ٣ غرف" autocomplete="off">')
    + fieldHTML('المساحة (م²)', '<input class="nb-input nb-ltr" data-field="size" inputmode="numeric" dir="ltr" value="' + esc(d.size) + '" placeholder="120" autocomplete="off">')
    + fieldHTML('السعر (جنيه)', '<input class="nb-input nb-ltr" data-field="price" inputmode="numeric" dir="ltr" value="' + esc(d.price) + '" placeholder="2100000" autocomplete="off">')
    + '</div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('أولي ولا ريسيل', '<div class="nb-chips">' + UNIT_KINDS.map((kind) => chipButton('unit-kind', kind.id, kind.label, d.kind === kind.id)).join('') + '</div>')
    + fieldHTML('المطور', '<input class="nb-input" data-field="developer" value="' + esc(d.developer) + '" placeholder="اسم المطور" autocomplete="off">')
    + fieldHTML('الاستلام', '<input class="nb-input" data-field="delivery" value="' + esc(d.delivery) + '" placeholder="2028" autocomplete="off">')
    + '</div>'
    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">حالة الوحدة</p>'
    + fieldHTML('', '<div class="nb-chips">' + UNIT_STATUS_ORDER.map((status) => chipButton('unit-state', status, UNIT_STATUS_LABEL[status], d.status === status)).join('') + '</div>')
    + fieldHTML('ملاحظات', '<textarea class="nb-input nb-area" data-field="notes" rows="2" placeholder="الدور، الجنينة، أي حاجة مهمة">' + esc(d.notes) + '</textarea>')
    + '</div>'
    + (unitError ? '<p class="nb-error">' + ICON.alert + esc(unitError) + '</p>' : '')
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="unit-save">' + (unitDraftIsNew ? 'حفظ الوحدة' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="unit-cancel">إلغاء</button>'
    + '</div>'
    + (unitDraftIsNew ? '' : '<button type="button" class="nb-danger" data-action="unit-delete">' + (unitConfirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح الوحدة') + '</button>')
    + '</div>';
}

/* ---------- فورم المعاينة ---------- */

function viewingFormHTML() {
  const d = viewingDraft;
  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="view-cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (viewingDraftIsNew ? 'معاينة جديدة' : 'تعديل المعاينة') + '</h2>'
    + '<p class="nb-form-sub">' + esc(viewingDraftIsNew ? 'مين شاف إيه، وطلع بإيه' : 'سجل المعاينة') + '</p>'
    + '</div></div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('العميل', selectHTML('clientId', clientOptions(), d.clientId, 'اختار عميل'), 'nb-v-client')
    + fieldHTML('الوحدة', selectHTML('unitId', unitOptions(), d.unitId, 'مفيش وحدة محددة'), 'nb-v-unit')
    + '</div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('اليوم', dateFieldHTML('date', d.date, 'nb-vdate')
      + '<div class="nb-chips">'
      + chipButton('view-date', today(), 'النهاردة', d.date === today())
      + chipButton('view-date', afterDays(1), 'بكرة', d.date === afterDays(1))
      + chipButton('view-date', afterDays(3), 'بعد ٣ أيام', d.date === afterDays(3))
      + '</div>')
    + fieldHTML('الساعة', '<input class="nb-input nb-ltr" data-field="time" dir="ltr" value="' + esc(d.time) + '" placeholder="4:00 م" autocomplete="off">')
    + '</div>'
    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">النتيجة</p>'
    + fieldHTML('', '<div class="nb-chips">' + VIEW_RESULTS.map((result) => chipButton('view-result', result, result, d.result === result)).join('') + '</div>')
    + fieldHTML('ملاحظة', '<textarea class="nb-input nb-area" data-field="note" rows="2" placeholder="عجبه المكان، مستني عرض السداد">' + esc(d.note) + '</textarea>')
    + '</div>'
    + (viewError ? '<p class="nb-error">' + ICON.alert + esc(viewError) + '</p>' : '')
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="view-save">' + (viewingDraftIsNew ? 'حفظ المعاينة' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="view-cancel">إلغاء</button>'
    + '</div>'
    + (viewingDraftIsNew ? '' : '<button type="button" class="nb-danger" data-action="view-delete">' + (viewConfirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح المعاينة') + '</button>')
    + '</div>';
}

/* ---------- فورم الصفقة ---------- */

function dealFormHTML() {
  const d = dealDraft;
  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="deal-cancel" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (dealDraftIsNew ? 'صفقة جديدة' : 'تعديل الصفقة') + '</h2>'
    + '<p class="nb-form-sub">' + esc(dealDraftIsNew ? 'العمولة والمحصّل، والدفتر يحسب الباقي' : 'بيانات الصفقة') + '</p>'
    + '</div></div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('العميل', selectHTML('clientId', clientOptions(), d.clientId, 'اختار عميل'))
    + fieldHTML('الوحدة', selectHTML('unitId', unitOptions(), d.unitId, 'مفيش وحدة محددة'))
    + '</div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('قيمة الحجز (جنيه)', '<input class="nb-input nb-ltr" data-field="bookingValue" inputmode="numeric" dir="ltr" value="' + esc(d.bookingValue) + '" placeholder="300000" autocomplete="off">')
    + fieldHTML('العمولة (جنيه)', '<input class="nb-input nb-ltr" data-field="commission" inputmode="numeric" dir="ltr" value="' + esc(d.commission) + '" placeholder="45000" autocomplete="off">')
    + '</div>'
    + '<div class="nb-fieldset">'
    + fieldHTML('تاريخ الحجز', dateFieldHTML('bookingDate', d.bookingDate, 'nb-booking'))
    + fieldHTML('تاريخ التعاقد', dateFieldHTML('contractDate', d.contractDate, 'nb-contract'))
    + '</div>'
    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">الفلوس</p>'
    + fieldHTML('اتقبض منها (جنيه)', '<input class="nb-input nb-ltr" data-field="collected" inputmode="numeric" dir="ltr" value="' + esc(d.collected) + '" placeholder="0" autocomplete="off">')
    + fieldHTML('تاريخ القبض', dateFieldHTML('collectedAt', d.collectedAt, 'nb-collected')
      + '<div class="nb-chips">' + chipButton('deal-collected-today', today(), 'النهاردة', d.collectedAt === today()) + '</div>')
    + '</div>'
    + (dealError ? '<p class="nb-error">' + ICON.alert + esc(dealError) + '</p>' : '')
    + '<div class="nb-form-actions">'
    + '<button type="button" class="nb-primary" data-action="deal-save">' + (dealDraftIsNew ? 'حفظ الصفقة' : 'حفظ التعديلات') + '</button>'
    + '<button type="button" class="nb-secondary" data-action="deal-cancel">إلغاء</button>'
    + '</div>'
    + (dealDraftIsNew ? '' : '<button type="button" class="nb-danger" data-action="deal-delete">' + (dealConfirmDelete ? 'متأكد؟ دوس تاني للمسح' : 'امسح الصفقة') + '</button>')
    + '</div>';
}

/* ---------- عرض السداد ---------- */

function offerViewHTML() {
  const client = clientById(offerId);
  if (!client) return mainHTML();
  const calc = offerCalc(client);
  const wa = waHref(client.phone);
  const message = offerMessage(client);
  const waLink = wa ? wa + '?text=' + encodeURIComponent(message) : '';

  return '<div class="nb-form" id="nb-form">'
    + '<div class="nb-form-head">'
    + '<button type="button" class="nb-back" data-action="offer-close" aria-label="رجوع">' + ICON.back + '</button>'
    + '<div class="nb-form-heading">'
    + '<h2 class="nb-form-title">' + (client.offerTouched ? 'عرض السداد' : 'حساب تقديري') + '</h2>'
    + '<p class="nb-form-sub">' + esc(client.name || 'عميل') + (calc.unit ? ' · ' + esc(unitLine(calc.unit)) : '') + '</p>'
    + '</div></div>'

    + (calc.price
      ? '<div class="nb-offer">'
        + '<p class="nb-offer-label">' + (client.offerTouched ? 'أول سنة بتدفع (جنيه)' : 'حساب تقديري · أول سنة بتدفع (جنيه)') + '</p>'
        + '<p class="nb-offer-big">' + money(calc.yearOne) + '</p>'
        + '<div class="nb-offer-rows">'
        + '<div><span>سعر الوحدة</span><b>' + money(calc.price) + '</b></div>'
        + '<div><span>المقدم <bdi dir="ltr">' + calc.down + '%</bdi></span><b>' + money(calc.downAmount) + '</b></div>'
        + '<div><span>القسط الشهري</span><b>' + money(calc.monthly) + '</b></div>'
        + '<div><span>على ' + calc.years + ' سنين</span><b>' + money(calc.monthly * 12) + ' في السنة</b></div>'
        + (calc.delivery ? '<div><span>الاستلام</span><b>' + esc(calc.delivery) + '</b></div>' : '')
        + '</div>'
        + '</div>'
      : '<div class="nb-block"><p class="nb-blocktitle">محتاج وحدة الأول</p><p class="nb-note">اختار الوحدة المرشحة من ملف العميل، أو ضيف وحدة من تاب وحداتي بسعرها، والعرض هيتحسب لوحده.</p><button type="button" class="nb-secondary" data-action="offer-pick">اختار الوحدة</button></div>')

    + (client.offerTouched
      ? ''
      : '<p class="nb-offer-note">' + ICON.alert + 'المقدم 15% و7 سنين دي قيم مبدئية من الدفتر، مش شروط المطور. حط شروط الوحدة الحقيقية تحت، وبعدها يتحول لعرض سداد.</p>')
    + '<div class="nb-fieldset">'
    + '<p class="nb-fieldset-title">ظبط العرض</p>'
    + fieldHTML('المقدم (%)', '<input class="nb-input nb-ltr" data-field="offerDown" inputmode="numeric" dir="ltr" value="' + esc(client.offerDown || '15') + '" placeholder="15">')
    + fieldHTML('عدد السنين', '<input class="nb-input nb-ltr" data-field="offerYears" inputmode="numeric" dir="ltr" value="' + esc(client.offerYears || '7') + '" placeholder="7">')
    + '</div>'

    + '<div class="nb-block">'
    + '<p class="nb-blocktitle">الرسالة جاهزة</p>'
    + '<pre class="nb-pre is-msg" dir="rtl">' + esc(message) + '</pre>'
    + (waLink ? '<a class="nb-primary nb-wa-wide is-wa" href="' + esc(waLink) + '" target="_blank" rel="noreferrer">' + ICON.chat + (client.offerTouched ? 'ابعت العرض على واتساب' : 'ابعت الحساب على واتساب') + '</a>' : '<p class="nb-note is-warn">مفيش رقم موبايل للعميل، ضيفه من ملفه الأول.</p>')
    + '</div>'

    + '<div class="nb-block">'
    + '<p class="nb-blocktitle">لو قال غالي</p>'
    + '<p class="nb-note">قوله: «المقدم ' + money(calc.downAmount) + ' جنيه بس، والباقي على ' + calc.years + ' سنين بقسط ' + money(calc.monthly) + ' في الشهر. يعني أول سنة ' + money(calc.yearOne) + ' جنيه، مش سعر الوحدة كله.»</p>'
    + '</div>'
    + '</div>';
}

/* ---------- تشغيل الوحدات ---------- */

function openUnitForm(unit, isNew) {
  unitDraft = unit;
  unitDraftIsNew = isNew;
  unitError = '';
  unitConfirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function patchUnit(values) {
  if (!unitDraft) return;
  Object.keys(values).forEach((key) => { unitDraft[key] = values[key]; });
  render();
}

function closeUnitForm() {
  unitDraft = null;
  unitError = '';
  unitConfirmDelete = false;
  render();
}

function saveUnit() {
  if (!unitDraft) return;
  const compound = String(unitDraft.compound || '').trim();
  if (!compound) {
    unitError = 'اكتب اسم الكمبوند الأول';
    render();
    return;
  }
  const record = Object.assign({}, unitDraft, { compound: compound, price: String(num(unitDraft.price) || '') });
  if (unitDraftIsNew) {
    record.id = 'u-' + Date.now().toString(36);
    units = [record].concat(units);
  } else {
    units = units.map((unit) => (unit.id === record.id ? record : unit));
  }
  writeStore(UNITS_KEY, units);
  unitDraft = null;
  unitError = '';
  say(unitDraftIsNew ? 'الوحدة اتضافت' : 'الوحدة اتعدلت');
}

function deleteUnit() {
  if (!unitDraft) return;
  if (!unitConfirmDelete) {
    unitConfirmDelete = true;
    render();
    return;
  }
  units = units.filter((unit) => unit.id !== unitDraft.id);
  writeStore(UNITS_KEY, units);
  unitDraft = null;
  unitConfirmDelete = false;
  say('الوحدة اتمسحت');
}

/* ---------- تشغيل المعاينات ---------- */

function openViewingForm(item, isNew) {
  viewingDraft = item;
  viewingDraftIsNew = isNew;
  viewError = '';
  viewConfirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function patchViewing(values) {
  if (!viewingDraft) return;
  Object.keys(values).forEach((key) => { viewingDraft[key] = values[key]; });
  render();
}

function closeViewingForm() {
  viewingDraft = null;
  viewError = '';
  viewConfirmDelete = false;
  render();
}

function saveViewing() {
  if (!viewingDraft) return;
  if (!viewingDraft.clientId) {
    viewError = 'اختار العميل الأول';
    render();
    return;
  }
  const record = Object.assign({}, viewingDraft);
  if (viewingDraftIsNew) {
    record.id = 'v-' + Date.now().toString(36);
    viewings = [record].concat(viewings);
  } else {
    viewings = viewings.map((item) => (item.id === record.id ? record : item));
  }
  writeStore(VIEWS_KEY, viewings);
  viewingDraft = null;
  viewError = '';
  say(viewingDraftIsNew ? 'المعاينة اتسجلت' : 'المعاينة اتعدلت');
}

function deleteViewing() {
  if (!viewingDraft) return;
  if (!viewConfirmDelete) {
    viewConfirmDelete = true;
    render();
    return;
  }
  viewings = viewings.filter((item) => item.id !== viewingDraft.id);
  writeStore(VIEWS_KEY, viewings);
  viewingDraft = null;
  viewConfirmDelete = false;
  say('المعاينة اتمسحت');
}

/* ---------- تشغيل الصفقات ---------- */

function openDealForm(deal, isNew) {
  dealDraft = deal;
  dealDraftIsNew = isNew;
  dealError = '';
  dealConfirmDelete = false;
  render();
  window.setTimeout(() => {
    const node = document.getElementById('nb-form');
    if (node) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, 60);
}

function patchDeal(values) {
  if (!dealDraft) return;
  Object.keys(values).forEach((key) => { dealDraft[key] = values[key]; });
  render();
}

function closeDealForm() {
  dealDraft = null;
  dealError = '';
  dealConfirmDelete = false;
  render();
}

function saveDeal() {
  if (!dealDraft) return;
  if (!dealDraft.clientId) {
    dealError = 'اختار العميل الأول';
    render();
    return;
  }
  const record = Object.assign({}, dealDraft, {
    commission: String(num(dealDraft.commission) || ''),
    collected: String(num(dealDraft.collected) || ''),
    bookingValue: String(num(dealDraft.bookingValue) || '')
  });
  if (dealDraftIsNew) {
    record.id = 'd-' + Date.now().toString(36);
    deals = [record].concat(deals);
  } else {
    deals = deals.map((deal) => (deal.id === record.id ? record : deal));
  }
  writeStore(DEALS_KEY, deals);
  dealDraft = null;
  dealError = '';
  say(dealDraftIsNew ? 'الصفقة اتسجلت' : 'الصفقة اتعدلت');
}

function deleteDeal() {
  if (!dealDraft) return;
  if (!dealConfirmDelete) {
    dealConfirmDelete = true;
    render();
    return;
  }
  deals = deals.filter((deal) => deal.id !== dealDraft.id);
  writeStore(DEALS_KEY, deals);
  dealDraft = null;
  dealConfirmDelete = false;
  say('الصفقة اتمسحت');
}

function collectDeal(id) {
  deals = deals.map((deal) => (deal.id === id
    ? Object.assign({}, deal, { collected: String(num(deal.commission)), collectedAt: today() })
    : deal));
  writeStore(DEALS_KEY, deals);
  say('تمام، العمولة اتحسبت محصلة');
}

function saveGoal() {
  const amount = String(num(goalInput) || '');
  goal = { amount: amount, month: monthKey() };
  writeStore(GOAL_KEY, goal);
  goalInput = amount;
  say(amount ? 'الهدف اتحفظ' : 'الهدف اتشال');
}

/* ---------- الأحداث ---------- */

document.addEventListener('click', (event) => {
  const target = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;
  const value = target.dataset.value;

  if (action === 'tab') { tab = target.dataset.tab; offerId = ''; render(); return; }
  if (action === 'pick-date') {
    const dateInput = document.getElementById(value);
    if (dateInput && typeof dateInput.showPicker === 'function') {
      try { dateInput.showPicker(); } catch (problem) { dateInput.focus(); dateInput.click(); }
    } else if (dateInput) {
      dateInput.focus();
    }
    return;
  }
  if (action === 'add-unit') { openUnitForm(newUnit(), true); return; }
  if (action === 'unit-edit') {
    const foundUnit = unitById(target.dataset.id);
    if (foundUnit) openUnitForm(Object.assign({}, foundUnit), false);
    return;
  }
  if (action === 'unit-cancel') { closeUnitForm(); return; }
  if (action === 'unit-save') { saveUnit(); return; }
  if (action === 'unit-delete') { deleteUnit(); return; }
  if (action === 'unit-kind') { patchUnit({ kind: value }); return; }
  if (action === 'unit-state') { patchUnit({ status: value }); return; }
  if (action === 'unit-status') {
    const quickUnit = unitById(target.dataset.id);
    if (quickUnit) {
      units = units.map((unit) => (unit.id === quickUnit.id ? Object.assign({}, unit, { status: value }) : unit));
      writeStore(UNITS_KEY, units);
      say('حالة الوحدة اتغيرت');
    }
    return;
  }
  if (action === 'add-viewing') { openViewingForm(Object.assign(newViewing(), target.dataset.id ? { clientId: target.dataset.id } : {}), true); return; }
  if (action === 'view-edit') {
    const foundView = viewings.filter((item) => item.id === target.dataset.id)[0];
    if (foundView) openViewingForm(Object.assign({}, foundView), false);
    return;
  }
  if (action === 'view-cancel') { closeViewingForm(); return; }
  if (action === 'view-save') { saveViewing(); return; }
  if (action === 'view-delete') { deleteViewing(); return; }
  if (action === 'view-result') { patchViewing({ result: value }); return; }
  if (action === 'view-date') { patchViewing({ date: value }); return; }
  if (action === 'add-deal') { openDealForm(Object.assign(newDeal(), target.dataset.id ? { clientId: target.dataset.id } : {}), true); return; }
  if (action === 'deal-edit') {
    const foundDeal = deals.filter((deal) => deal.id === target.dataset.id)[0];
    if (foundDeal) openDealForm(Object.assign({}, foundDeal), false);
    return;
  }
  if (action === 'deal-cancel') { closeDealForm(); return; }
  if (action === 'deal-save') { saveDeal(); return; }
  if (action === 'deal-delete') { deleteDeal(); return; }
  if (action === 'deal-collect') { collectDeal(target.dataset.id); return; }
  if (action === 'deal-collected-today') { patchDeal({ collectedAt: value }); return; }
  if (action === 'goal-save') { saveGoal(); return; }
  if (action === 'priority') { patch({ priority: value }); return; }
  if (action === 'offer-open') { offerId = target.dataset.id; render(); return; }
  if (action === 'offer-close') { offerId = ''; render(); return; }
  if (action === 'offer-pick') {
    const pickClient = clientById(offerId);
    offerId = '';
    if (pickClient) openForm(Object.assign({}, pickClient), false);
    return;
  }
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
  if (field === 'goal') { goalInput = value; return; }
  if (field === 'offerDown' || field === 'offerYears') {
    if (offerId) {
      const offerTarget = clientById(offerId);
      if (offerTarget) {
        const nextTarget = Object.assign({}, offerTarget);
        nextTarget[field] = value;
        if (String(value) !== (field === 'offerDown' ? '15' : '7')) nextTarget.offerTouched = true;
        clients = clients.map((client) => (client.id === nextTarget.id ? nextTarget : client));
        writeStore(STORE_KEY, clients);
      }
      return;
    }
  }
  if (unitDraft) { unitDraft[field] = value; return; }
  if (viewingDraft) { viewingDraft[field] = value; return; }
  if (dealDraft) { dealDraft[field] = value; return; }
  if (jobDraft) { jobDraft[field] = value; jobDirty = true; return; }
  if (!draft) return;
  draft[field] = value;
  dirty = true;
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (target.dataset && (target.dataset.field === 'offerDown' || target.dataset.field === 'offerYears') && offerId) {
    render();
    return;
  }
  if (target.classList && target.classList.contains('nb-datehidden')) {
    render();
    return;
  }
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
  if (event.key === UNITS_KEY) { units = loadUnits(); render(); return; }
  if (event.key === VIEWS_KEY) { viewings = loadViewings(); render(); return; }
  if (event.key === DEALS_KEY) { deals = loadDeals(); render(); return; }
  if (event.key === GOAL_KEY) { goal = loadGoal(); goalInput = goal.amount || ''; render(); return; }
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


/* ---------- الحاسبة (سداد وتقسيط) ---------- */

const CALC_KEY = 'calc.v1';
const CALC_TYPES = [
  { id: 'res', label: 'سكني' },
  { id: 'com', label: 'تجاري' },
  { id: 'adm', label: 'إداري' },
  { id: 'hot', label: 'فندقي' }
];
const CALC_STEPS = { price: 100000, down: 50000, monthly: 1000, years: 1 };
const CALC_FIELDS = [
  { key: 'price', label: 'سعر الوحدة (جنيه)', chips: [1500000, 2000000, 2500000, 3000000] },
  { key: 'down', label: 'المقدم (جنيه)', chips: [300000, 500000, 750000, 1000000] },
  { key: 'monthly', label: 'القسط الشهري (جنيه)', chips: [10000, 20000, 30000, 40000] },
  { key: 'years', label: 'مدة التقسيط (سنين)', chips: [3, 5, 7, 10] }
];

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function arDigits(value) {
  return String(value).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

/* ١٢٥٬٠٠٠ */
function arMoney(value) {
  return arDigits(money(value)).replace(/,/g, '٬');
}

/* ١٫٦٦ مليون */
function arShort(value) {
  const n = Math.round(Number(value) || 0);
  if (n >= 1000000) {
    const millions = Math.round((n / 1000000) * 100) / 100;
    return arDigits(String(millions)).replace('.', '٫') + ' مليون';
  }
  if (n >= 1000) {
    const thousands = Math.round(n / 1000);
    return arDigits(String(thousands)) + ' ألف';
  }
  return arDigits(String(n));
}

function calcChipLabel(value) {
  return arShort(value);
}

function emptyCalc() {
  return { price: '', down: '', monthly: '', years: '', type: 'res', saved: [], offer: false };
}

function cleanCalcSaved(item) {
  if (!item || typeof item !== 'object') return null;
  const clean = {
    id: text(item.id, 20) || 'c-' + Math.random().toString(36).slice(2, 8),
    price: text(item.price, 12),
    down: text(item.down, 12),
    monthly: text(item.monthly, 12),
    years: text(item.years, 4),
    type: CALC_TYPES.some((t) => t.id === item.type) ? item.type : 'res'
  };
  if (!num(clean.price) && !num(clean.down) && !num(clean.monthly)) return null;
  return clean;
}

function loadCalc() {
  const raw = readStore(CALC_KEY, null);
  const base = emptyCalc();
  if (!raw || typeof raw !== 'object') return base;
  base.price = text(String(raw.price == null ? '' : raw.price), 12);
  base.down = text(String(raw.down == null ? '' : raw.down), 12);
  base.monthly = text(String(raw.monthly == null ? '' : raw.monthly), 12);
  base.years = text(String(raw.years == null ? '' : raw.years), 4);
  base.type = CALC_TYPES.some((t) => t.id === raw.type) ? raw.type : 'res';
  base.offer = raw.offer === true;
  base.saved = Array.isArray(raw.saved) ? raw.saved.map(cleanCalcSaved).filter(Boolean).slice(0, 3) : [];
  return base;
}

function saveCalc() {
  writeStore(CALC_KEY, calcState);
}

let calcState = loadCalc();

function calcNumbers(source) {
  const s = source || calcState;
  const price = num(s.price);
  const downAmount = num(s.down);
  const monthly = num(s.monthly);
  const years = num(s.years);
  const months = years * 12;
  const yearOne = downAmount + monthly * 12;
  const total = months ? downAmount + monthly * months : 0;
  const diff = price ? total - price : 0;
  const downPct = price ? Math.round((downAmount / price) * 1000) / 10 : 0;
  return {
    price: price,
    downAmount: downAmount,
    monthly: monthly,
    years: years,
    months: months,
    yearOne: yearOne,
    total: total,
    diff: diff,
    downPct: downPct,
    ready: Boolean(downAmount || monthly)
  };
}

function calcTypeLabel(id) {
  const found = CALC_TYPES.filter((type) => type.id === id);
  return found.length ? found[0].label : 'سكني';
}

/* الرسالة اللي تتبعت للعميل — بنفس شكل «عرض السداد» في الدفتر */
function calcMessage(source) {
  const n = calcNumbers(source);
  const lines = [];
  lines.push('عرض سداد تقديري:');
  if (n.price) lines.push('سعر الوحدة ' + money(n.price) + ' جنيه');
  if (n.downAmount) lines.push('المقدم ' + money(n.downAmount) + ' جنيه');
  if (n.monthly) lines.push('القسط الشهري ' + money(n.monthly) + ' جنيه على ' + n.years + ' سنين');
  if (n.yearOne) lines.push('يعني أول سنة بتدفع ' + money(n.yearOne) + ' جنيه');
  if (n.total) lines.push('الإجمالي على ' + n.years + ' سنين ' + money(n.total) + ' جنيه');
  lines.push('');
  lines.push('ملحوظة: الأرقام دي تقديرية وعلى أقساط متساوية، وبتتأكد من عرض المطور الحقيقي قبل أي حجز.');
  return lines.join('\n');
}

function calcFieldHTML(field) {
  const value = calcState[field.key] == null ? '' : String(calcState[field.key]);
  const hint = field.key === 'down'
    ? '<span class="nb-calc-hint" id="calc-pct">' + (calcNumbers().downPct ? arDigits(String(calcNumbers().downPct)).replace('.', '٫') + '٪ من السعر' : 'اكتب السعر عشان نحسب النسبة') + '</span>'
    : '';
  return '<div class="nb-calc-field">'
    + '<div class="nb-calc-flabel">' + esc(field.label) + hint + '</div>'
    + '<div class="nb-calc-row">'
    + '<button type="button" class="nb-calc-step" data-action="calc-step" data-cfield="' + field.key + '" data-value="-1" aria-label="أقل">−</button>'
    + '<input class="nb-calc-in" data-cfield="' + field.key + '" inputmode="numeric" dir="ltr" autocomplete="off" value="' + esc(value) + '" placeholder="0">'
    + '<button type="button" class="nb-calc-step" data-action="calc-step" data-cfield="' + field.key + '" data-value="1" aria-label="أكتر">+</button>'
    + '</div>'
    + '<div class="nb-calc-chips">'
    + field.chips.map((chip) => '<button type="button" class="nb-calc-chip" data-action="calc-set" data-cfield="' + field.key + '" data-value="' + chip + '">' + calcChipLabel(chip) + '</button>').join('')
    + '</div>'
    + '</div>';
}

function calcTypesHTML() {
  return '<div class="nb-calc-types">'
    + CALC_TYPES.map((type, index) => '<button type="button" class="nb-calc-type" data-action="calc-type" data-value="' + type.id + '" aria-pressed="' + (calcState.type === type.id ? 'true' : 'false') + '">'
      + '<span class="nb-calc-circle">' + arDigits(String(index + 1)) + '</span>'
      + '<span class="nb-calc-typelabel">' + type.label + '</span>'
      + '</button>').join('')
    + '</div>';
}

function calcResultsHTML() {
  const n = calcNumbers();
  return '<div class="nb-calc-results">'
    + '<div class="nb-calc-hero">'
    + '<p class="nb-calc-hero-label">ما تدفعه في أول سنة <span class="nb-calc-est">تقديري</span></p>'
    + '<p class="nb-calc-hero-n" id="calc-year-one">' + (n.ready ? arMoney(n.yearOne) : '—') + '</p>'
    + '</div>'
    + '<div class="nb-calc-lines">'
    + '<div class="nb-calc-line"><span>الإجمالي على <b id="calc-years-label">' + (n.years ? arDigits(String(n.years)) : '—') + '</b> سنين <span class="nb-calc-est">تقديري</span></span><b id="calc-total">' + (n.total ? arMoney(n.total) : '—') + '</b></div>'
    + '<div class="nb-calc-line"><span>الفرق عن سعر الكاش <span class="nb-calc-est">تقديري</span></span><b id="calc-diff" class="' + (n.diff > 0 ? 'is-extra' : '') + '">' + (n.price && n.total ? (n.diff > 0 ? '+' : '') + arMoney(n.diff) : '—') + '</b></div>'
    + '</div>'
    + '<p class="nb-calc-note" id="calc-note">' + (n.ready ? '' : 'اكتب المقدم والقسط، والأرقام هتتحسب لوحدها. مفيش أرقام جاهزة هنا.') + '</p>'
    + '</div>';
}

function calcCompareHTML() {
  const saved = calcState.saved;
  if (!saved.length) {
    return '<div class="nb-calc-cmp-empty">لسه محفظتش ولا وحدة. ظبط الأرقام فوق ودوس «احفظ للمقارنة» — بتقدر تحفظ ٣ وحدات وتشوفهم جنب بعض.</div>';
  }
  const rows = saved.map((item) => calcNumbers(item));
  const keys = [
    { id: 'downAmount', label: 'المقدم' },
    { id: 'monthly', label: 'القسط الشهري' },
    { id: 'yearOne', label: 'أول سنة' },
    { id: 'total', label: 'الإجمالي' }
  ];
  let best = '';
  const yearOnes = rows.map((row) => row.yearOne);
  const minYear = Math.min.apply(null, yearOnes);
  const maxYear = Math.max.apply(null, yearOnes);
  if (saved.length > 1 && maxYear > minYear) {
    const cheapIndex = yearOnes.indexOf(minYear);
    best = '<p class="nb-calc-sentence">أرخص أول سنة: <b>' + esc(calcTypeLabel(saved[cheapIndex].type)) + ' ' + arDigits(String(cheapIndex + 1)) + '</b> بـ' + arMoney(minYear) + ' جنيه، والفرق عن أغلى واحدة ' + arMoney(maxYear - minYear) + ' جنيه.</p>';
  }
  return '<div class="nb-calc-cmp" style="--cols:' + saved.length + '">'
    + '<div class="nb-calc-cmp-row is-head">'
    + '<span class="nb-calc-cmp-key"></span>'
    + saved.map((item, index) => '<span class="nb-calc-cmp-cell"><b>' + esc(calcTypeLabel(item.type)) + ' ' + arDigits(String(index + 1)) + '</b>'
      + '<button type="button" class="nb-calc-del" data-action="calc-remove" data-value="' + esc(item.id) + '" aria-label="امسح">×</button></span>').join('')
    + '</div>'
    + keys.map((key) => {
      const values = rows.map((row) => row[key.id]);
      const min = Math.min.apply(null, values);
      const max = Math.max.apply(null, values);
      return '<div class="nb-calc-cmp-row">'
        + '<span class="nb-calc-cmp-key">' + key.label + '</span>'
        + values.map((value) => {
          const tone = saved.length > 1 && max > min ? (value === min ? ' is-cheap' : value === max ? ' is-pricey' : '') : '';
          return '<span class="nb-calc-cmp-cell' + tone + '">' + arShort(value) + '</span>';
        }).join('')
        + '</div>';
    }).join('')
    + '</div>'
    + best;
}

function calcOfferHTML() {
  if (!calcState.offer) return '';
  const message = calcMessage();
  const link = 'https://wa.me/?text=' + encodeURIComponent(message);
  return '<div class="nb-calc-offer">'
    + '<p class="nb-calc-offer-title">الرسالة جاهزة</p>'
    + '<pre class="nb-calc-pre" dir="rtl">' + esc(message) + '</pre>'
    + '<a class="nb-calc-cta is-wa" href="' + esc(link) + '" target="_blank" rel="noreferrer">' + ICON.chat + 'ابعت على واتساب</a>'
    + '<button type="button" class="nb-calc-ghost" data-action="calc-copy">انسخ الرسالة</button>'
    + '</div>';
}

function calcViewHTML() {
  const n = calcNumbers();
  const full = calcState.saved.length >= 3;
  return '<section class="nb-view">'
    + '<div class="nb-calc">'
    + '<div class="nb-calc-head">'
    + '<div><p class="nb-calc-title">حاسبة السداد</p><p class="nb-calc-sub">كل رقم هنا بيتحسب من اللي بتكتبه</p></div>'
    + '<span class="nb-calc-est is-big">تقديري</span>'
    + '</div>'
    + CALC_FIELDS.map(calcFieldHTML).join('')
    + calcTypesHTML()
    + calcResultsHTML()
    + '<div class="nb-calc-actions">'
    + '<button type="button" class="nb-calc-save" data-action="calc-save" aria-disabled="' + (full || !n.ready ? 'true' : 'false') + '">' + (full ? 'امسح واحدة عشان تحفظ غيرها' : 'احفظ للمقارنة') + '</button>'
    + '<button type="button" class="nb-calc-cta" data-action="calc-offer">' + (calcState.offer ? 'اخفي الرسالة' : 'حوّلها لعرض سداد للعميل') + '</button>'
    + '</div>'
    + calcOfferHTML()
    + '</div>'
    + '<div class="nb-calc-panel">'
    + '<div class="nb-calc-panel-head"><p class="nb-calc-panel-title">مقارنة الوحدات</p><span class="nb-calc-panel-count">' + arDigits(String(calcState.saved.length)) + ' من ٣</span></div>'
    + calcCompareHTML()
    + '</div>'
    + '</section>';
}

function calcSetField(field, value) {
  if (!field) return;
  calcState[field] = String(value);
  saveCalc();
  const input = document.querySelector('.nb-calc-in[data-cfield="' + field + '"]');
  if (input && input.value !== String(value)) input.value = String(value);
  calcRefresh();
}

function calcRefresh() {
  const n = calcNumbers();
  const yearOne = document.getElementById('calc-year-one');
  const total = document.getElementById('calc-total');
  const diff = document.getElementById('calc-diff');
  const yearsLabel = document.getElementById('calc-years-label');
  const pct = document.getElementById('calc-pct');
  const note = document.getElementById('calc-note');
  if (yearOne) yearOne.textContent = n.ready ? arMoney(n.yearOne) : '—';
  if (total) total.textContent = n.total ? arMoney(n.total) : '—';
  if (yearsLabel) yearsLabel.textContent = n.years ? arDigits(String(n.years)) : '—';
  if (diff) {
    diff.textContent = n.price && n.total ? (n.diff > 0 ? '+' : '') + arMoney(n.diff) : '—';
    diff.className = n.diff > 0 ? 'is-extra' : '';
  }
  if (pct) pct.textContent = n.downPct ? arDigits(String(n.downPct)).replace('.', '٫') + '٪ من السعر' : 'اكتب السعر عشان نحسب النسبة';
  if (note) note.textContent = n.ready ? '' : 'اكتب المقدم والقسط، والأرقام هتتحسب لوحدها. مفيش أرقام جاهزة هنا.';
}

function calcStep(field, direction) {
  const step = CALC_STEPS[field] || 1000;
  const current = num(calcState[field]);
  let next = current + step * direction;
  if (next < 0) next = 0;
  if (field === 'years') {
    if (next < 1) next = 1;
    if (next > 30) next = 30;
  }
  calcSetField(field, next ? String(next) : '');
}

function calcSaveUnit() {
  const n = calcNumbers();
  if (!n.ready) { say('اكتب المقدم أو القسط الأول'); return; }
  if (calcState.saved.length >= 3) { say('الثلاثة مليانين، امسح واحدة الأول'); return; }
  calcState.saved = calcState.saved.concat([{
    id: 'c-' + Date.now().toString(36),
    price: String(calcState.price || ''),
    down: String(calcState.down || ''),
    monthly: String(calcState.monthly || ''),
    years: String(calcState.years || ''),
    type: calcState.type
  }]);
  saveCalc();
  render();
  say('الوحدة اتحفظت للمقارنة');
}

function calcRemoveUnit(id) {
  calcState.saved = calcState.saved.filter((item) => item.id !== id);
  saveCalc();
  render();
  say('الوحدة اتمسحت من المقارنة');
}

function calcCopyMessage() {
  const message = calcMessage();
  const done = () => say('الرسالة اتنسخت');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message).then(done).catch(() => {
      const area = document.createElement('textarea');
      area.value = message;
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); } catch (error) { /* مفيش نسخ */ }
      document.body.removeChild(area);
      done();
    });
    return;
  }
  const area = document.createElement('textarea');
  area.value = message;
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); } catch (error) { /* مفيش نسخ */ }
  document.body.removeChild(area);
  done();
}

document.addEventListener('click', (event) => {
  const target = event.target.closest ? event.target.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;
  const field = target.dataset.cfield;
  const value = target.dataset.value;
  if (!action || action.indexOf('calc-') !== 0) return;
  if (action === 'calc-step') { calcStep(field, Number(value) || 1); return; }
  if (action === 'calc-set') { calcSetField(field, value); return; }
  if (action === 'calc-type') {
    calcState.type = value;
    saveCalc();
    const buttons = document.querySelectorAll('.nb-calc-type');
    for (let i = 0; i < buttons.length; i += 1) {
      buttons[i].setAttribute('aria-pressed', buttons[i].dataset.value === value ? 'true' : 'false');
    }
    return;
  }
  if (action === 'calc-save') { calcSaveUnit(); return; }
  if (action === 'calc-remove') { calcRemoveUnit(value); return; }
  if (action === 'calc-copy') { calcCopyMessage(); return; }
  if (action === 'calc-offer') {
    calcState.offer = !calcState.offer;
    saveCalc();
    render();
    const panel = document.querySelector('.nb-calc-offer');
    if (panel && panel.scrollIntoView) panel.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
});

document.addEventListener('input', (event) => {
  const field = event.target && event.target.dataset ? event.target.dataset.cfield : '';
  if (!field || event.target.tagName !== 'INPUT') return;
  const clean = String(event.target.value || '').replace(/[^\d]/g, '').slice(0, 12);
  if (clean !== event.target.value) event.target.value = clean;
  calcState[field] = clean;
  saveCalc();
  calcRefresh();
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
