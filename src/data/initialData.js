// src/data/initialData.js
// بيانات أولية لجميع وحدات النظام

export const INITIAL_GROUPS = [
  { id: 'g1', name: 'رياضيات ثانوي — أ', subject: 'رياضيات', grade: 'الصف الثالث الثانوي', teacher: 'أ. خالد',  time: '09:00', days: ['sat','mon','wed'], price: 600, max: 20, color: '#1a56db' },
  { id: 'g2', name: 'إنجليزي ثانوي — ب', subject: 'إنجليزية', grade: 'الصف الثاني الثانوي', teacher: 'أ. سمر',   time: '11:00', days: ['sun','tue','thu'], price: 500, max: 18, color: '#059669' },
  { id: 'g3', name: 'فيزياء ث3',          subject: 'فيزياء',   grade: 'الصف الثالث الثانوي', teacher: 'أ. هشام',  time: '14:00', days: ['sat','wed'],       price: 550, max: 15, color: '#7c3aed' },
  { id: 'g4', name: 'رياضيات ثانوي — ب', subject: 'رياضيات', grade: 'الصف الأول الثانوي',  teacher: 'أ. منى',   time: '10:00', days: ['mon','thu'],       price: 500, max: 20, color: '#d97706' },
  { id: 'g5', name: 'كيمياء ث3',          subject: 'كيمياء',   grade: 'الصف الثالث الثانوي', teacher: 'أ. يوسف', time: '16:00', days: ['tue','thu'],       price: 500, max: 14, color: '#0d9488' },
];

export const INITIAL_STUDENTS = [
  { id: 's1',  name: 'أحمد محمد علي',     code: 'TC-2026-0001', phone: '01012345678', parentPhone: '01098765432', grade: 'الصف الثالث الثانوي', school: 'مدرسة النيل',      groupId: 'g1', enrollDate: '2024-09-01', status: 'active' },
  { id: 's2',  name: 'سارة عبد العزيز',   code: 'TC-2026-0002', phone: '01123456789', parentPhone: '01187654321', grade: 'الصف الثاني الثانوي', school: 'مدرسة الأمل',      groupId: 'g2', enrollDate: '2024-09-03', status: 'active' },
  { id: 's3',  name: 'محمود حسن إبراهيم', code: 'TC-2026-0003', phone: '01234567890', parentPhone: '01276543210', grade: 'الصف الثالث الثانوي', school: 'مدرسة الرواد',     groupId: 'g3', enrollDate: '2024-09-05', status: 'active' },
  { id: 's4',  name: 'نور خالد الرشيد',   code: 'TC-2026-0004', phone: '01345678901', parentPhone: '01365432109', grade: 'الصف الأول الثانوي',  school: 'مدرسة المستقبل',   groupId: 'g1', enrollDate: '2024-09-07', status: 'active' },
  { id: 's5',  name: 'يوسف كمال عمر',     code: 'TC-2026-0005', phone: '01456789012', parentPhone: '01454321098', grade: 'الصف الثاني الثانوي', school: 'مدرسة الفردوس',    groupId: 'g4', enrollDate: '2024-09-10', status: 'inactive' },
  { id: 's6',  name: 'ريم أحمد الشريف',   code: 'TC-2026-0006', phone: '01567890123', parentPhone: '01543210987', grade: 'الصف الثالث الثانوي', school: 'مدرسة النصر',      groupId: 'g1', enrollDate: '2024-10-01', status: 'active' },
  { id: 's7',  name: 'عمر سعيد الجوهري',  code: 'TC-2026-0007', phone: '01678901234', parentPhone: '01632109876', grade: 'الصف الأول الثانوي',  school: 'مدرسة الجمهورية',  groupId: 'g2', enrollDate: '2024-10-05', status: 'active' },
  { id: 's8',  name: 'فاطمة محمود النجار', code: 'TC-2026-0008', phone: '01789012345', parentPhone: '01721098765', grade: 'الصف الثاني الثانوي', school: 'مدرسة السلام',     groupId: 'g3', enrollDate: '2024-10-12', status: 'active' },
  { id: 's9',  name: 'كريم عادل مصطفى',   code: 'TC-2026-0009', phone: '01890123456', parentPhone: '01810987654', grade: 'الصف الثالث الثانوي', school: 'مدرسة الحرية',     groupId: 'g5', enrollDate: '2024-11-01', status: 'active' },
  { id: 's10', name: 'دينا وليد عثمان',   code: 'TC-2026-0010', phone: '01901234567', parentPhone: '01909876543', grade: 'الصف الأول الثانوي',  school: 'مدرسة الإيمان',    groupId: 'g1', enrollDate: '2024-11-10', status: 'active' },
];

export const INITIAL_PAYMENTS = [
  { id: 'p1',  studentId: 's1',  groupId: 'g1', month: 2, amount: 600, method: 'cash',     date: '2026-02-05', status: 'paid',    notes: '' },
  { id: 'p2',  studentId: 's2',  groupId: 'g2', month: 2, amount: 500, method: 'transfer', date: '2026-02-07', status: 'paid',    notes: '' },
  { id: 'p3',  studentId: 's3',  groupId: 'g3', month: 2, amount: 550, method: 'cash',     date: '2026-02-10', status: 'paid',    notes: '' },
  { id: 'p4',  studentId: 's4',  groupId: 'g1', month: 2, amount: 600, method: 'instapay', date: '2026-02-12', status: 'paid',    notes: '' },
  { id: 'p5',  studentId: 's1',  groupId: 'g1', month: 3, amount: 600, method: 'cash',     date: '2026-03-03', status: 'paid',    notes: '' },
  { id: 'p6',  studentId: 's3',  groupId: 'g3', month: 3, amount: 300, method: 'cash',     date: '2026-03-05', status: 'partial', notes: 'دفع جزئي' },
  { id: 'p7',  studentId: 's6',  groupId: 'g1', month: 3, amount: 600, method: 'transfer', date: '2026-03-08', status: 'paid',    notes: '' },
  { id: 'p8',  studentId: 's8',  groupId: 'g3', month: 3, amount: 550, method: 'cash',     date: '2026-03-10', status: 'paid',    notes: '' },
];

export const INITIAL_ATTENDANCE = [
  // Format: { id, studentId, groupId, date, status: 'present'|'absent'|'late', sessionTime }
  { id: 'a1', studentId:'s1', groupId:'g1', date:'2026-03-01', status:'present', sessionTime:'09:00' },
  { id: 'a2', studentId:'s4', groupId:'g1', date:'2026-03-01', status:'present', sessionTime:'09:00' },
  { id: 'a3', studentId:'s6', groupId:'g1', date:'2026-03-01', status:'absent',  sessionTime:'09:00' },
  { id: 'a4', studentId:'s2', groupId:'g2', date:'2026-03-02', status:'present', sessionTime:'11:00' },
  { id: 'a5', studentId:'s7', groupId:'g2', date:'2026-03-02', status:'late',    sessionTime:'11:00' },
  { id: 'a6', studentId:'s1', groupId:'g1', date:'2026-03-04', status:'present', sessionTime:'09:00' },
  { id: 'a7', studentId:'s4', groupId:'g1', date:'2026-03-04', status:'late',    sessionTime:'09:00' },
  { id: 'a8', studentId:'s6', groupId:'g1', date:'2026-03-04', status:'present', sessionTime:'09:00' },
];

export const INITIAL_EXAMS = [
  { id: 'e1', name:'امتحان شهري فبراير — رياضيات', groupId:'g1', subject:'رياضيات', date:'2026-02-28', total:100, pass:50, type:'monthly', teacher:'أ. خالد', status:'done' },
  { id: 'e2', name:'امتحان شهري فبراير — إنجليزي', groupId:'g2', subject:'إنجليزية', date:'2026-02-27', total:100, pass:50, type:'monthly', teacher:'أ. سمر', status:'done' },
  { id: 'e3', name:'امتحان نصف الفصل — فيزياء',    groupId:'g3', subject:'فيزياء',  date:'2026-02-20', total:100, pass:50, type:'midterm', teacher:'أ. هشام', status:'done' },
  { id: 'e4', name:'امتحان شهري مارس — رياضيات',   groupId:'g1', subject:'رياضيات', date:'2026-03-25', total:100, pass:50, type:'monthly', teacher:'أ. خالد', status:'grading' },
];

export const INITIAL_GRADES = [
  { id: 'gr1', examId:'e1', studentId:'s1',  score:88,  absent:false },
  { id: 'gr2', examId:'e1', studentId:'s4',  score:95,  absent:false },
  { id: 'gr3', examId:'e1', studentId:'s6',  score:72,  absent:false },
  { id: 'gr4', examId:'e1', studentId:'s10', score:null, absent:true },
  { id: 'gr5', examId:'e2', studentId:'s2',  score:82,  absent:false },
  { id: 'gr6', examId:'e2', studentId:'s7',  score:68,  absent:false },
  { id: 'gr7', examId:'e3', studentId:'s3',  score:74,  absent:false },
  { id: 'gr8', examId:'e3', studentId:'s8',  score:91,  absent:false },
  { id: 'gr9', examId:'e3', studentId:'s9',  score:55,  absent:false },
];

export const INITIAL_NOTIFICATIONS = [
  { id: 'n1', type:'absence',      title:'غياب متكرر — سارة عبد العزيز',   body:'تجاوزت 3 غيابات هذا الشهر', time:'2026-03-14T14:00:00', read:false, urgent:true },
  { id: 'n2', type:'payment',      title:'تذكير رسوم مارس',                  body:'5 طلاب لم يسددوا رسوم مارس', time:'2026-03-13T10:00:00', read:false, urgent:true },
  { id: 'n3', type:'exam',         title:'نتائج امتحان فبراير جاهزة',        body:'يمكن الاطلاع على النتائج الآن', time:'2026-03-12T16:00:00', read:true,  urgent:false },
  { id: 'n4', type:'announcement', title:'تغيير موعد حصة السبت',             body:'الحصة ستكون الساعة 11 بدلاً من 9', time:'2026-03-11T20:00:00', read:true, urgent:false },
];

export const ROLES = {
  admin:     { label: 'مدير النظام',  permissions: null },       // null = all access
  teacher:   { label: 'مدرس',         permissions: ['dashboard','attendance','exams'] },
  secretary: { label: 'سكرتيرة',      permissions: ['dashboard','students','payments','notifications'] },
};

export const INITIAL_USERS = [
  { id: 'admin', name: 'مدير النظام', role: 'admin',     password: 'admin123', isAdmin: true,  active: true,  permissions: null },
  { id: 'sec01', name: 'سكرتيرة المركز', role: 'secretary', password: 'sec123',   isAdmin: false, active: true,  permissions: ['dashboard','students','groups','payments','notifications','id-cards'] },
];

// ── Homework (Assignments) ──────────────────────────────────
export const INITIAL_HOMEWORKS = [
  {
    id: 'hw1', title: 'تدريبات المعادلات التربيعية', description: 'حل التمارين من 1 إلى 20 صفحة 45',
    subject: 'رياضيات', teacher: 'أ. خالد', groupId: 'g1',
    totalScore: 10, createdAt: '2026-03-01', dueDate: '2026-03-08', status: 'active',
  },
  {
    id: 'hw2', title: 'قراءة نص وإجابة أسئلة', description: 'قراءة النص صفحة 30 والإجابة على الأسئلة',
    subject: 'إنجليزية', teacher: 'أ. سمر', groupId: 'g2',
    totalScore: 15, createdAt: '2026-03-02', dueDate: '2026-03-09', status: 'active',
  },
  {
    id: 'hw3', title: 'مسائل في القوانين الحركية', description: 'حل المسائل 1-10 من الكتاب',
    subject: 'فيزياء', teacher: 'أ. هشام', groupId: 'g3',
    totalScore: 20, createdAt: '2026-03-05', dueDate: '2026-03-12', status: 'active',
  },
  {
    id: 'hw4', title: 'واجب المتتاليات', description: 'حل تمارين المتتاليات الحسابية والهندسية',
    subject: 'رياضيات', teacher: 'أ. منى', groupId: 'g4',
    totalScore: 10, createdAt: '2026-02-20', dueDate: '2026-02-27', status: 'closed',
  },
];

// hw_submission: { id, hwId, studentId, status: 'submitted'|'late'|'missing', submittedAt?, score?, notes? }
export const INITIAL_HW_SUBMISSIONS = [
  { id: 'hs1', hwId:'hw1', studentId:'s1',  status:'submitted', submittedAt:'2026-03-07', score:9,  notes:'' },
  { id: 'hs2', hwId:'hw1', studentId:'s4',  status:'submitted', submittedAt:'2026-03-08', score:10, notes:'' },
  { id: 'hs3', hwId:'hw1', studentId:'s6',  status:'late',      submittedAt:'2026-03-10', score:7,  notes:'تسليم متأخر' },
  { id: 'hs4', hwId:'hw2', studentId:'s2',  status:'submitted', submittedAt:'2026-03-08', score:14, notes:'' },
  { id: 'hs5', hwId:'hw2', studentId:'s7',  status:'missing',   submittedAt:null,         score:null, notes:'' },
  { id: 'hs6', hwId:'hw3', studentId:'s3',  status:'submitted', submittedAt:'2026-03-11', score:18, notes:'' },
  { id: 'hs7', hwId:'hw3', studentId:'s8',  status:'late',      submittedAt:'2026-03-14', score:15, notes:'تسليم متأخر' },
];

// ── Study Materials (مذكرات) ────────────────────────────────
export const INITIAL_MATERIALS = [
  { id: 'mat1', name: 'مذكرة الرياضيات — الترم الأول',  subject: 'رياضيات', teacher: 'أ. خالد',  grade: 'الصف الثالث الثانوي', price: 80,  addedAt: '2026-01-10', description: 'تغطي كامل منهج الجبر والهندسة للترم الأول' },
  { id: 'mat2', name: 'مذكرة الفيزياء الشاملة',         subject: 'فيزياء',  teacher: 'أ. هشام',  grade: 'الصف الثالث الثانوي', price: 90,  addedAt: '2026-01-12', description: 'ملخص القوانين والتطبيقات' },
  { id: 'mat3', name: 'مذكرة اللغة الإنجليزية',         subject: 'إنجليزية',teacher: 'أ. سمر',   grade: 'الصف الثاني الثانوي', price: 70,  addedAt: '2026-02-01', description: 'قواعد وتدريبات المنهج' },
  { id: 'mat4', name: 'مذكرة الكيمياء العضوية',         subject: 'كيمياء',  teacher: 'أ. يوسف',  grade: 'الصف الثالث الثانوي', price: 85,  addedAt: '2026-02-05', description: '' },
  { id: 'mat5', name: 'مذكرة الرياضيات — الترم الثاني', subject: 'رياضيات', teacher: 'أ. منى',   grade: 'الصف الأول الثانوي',  price: 75,  addedAt: '2026-02-20', description: 'التفاضل والتكامل الأساسي' },
];

// mat_distribution: who received which material & payment status
export const INITIAL_MAT_DIST = [
  { id: 'md1',  matId:'mat1', studentId:'s1',  received:true,  receivedAt:'2026-01-15', payStatus:'paid',    paidAmount:80  },
  { id: 'md2',  matId:'mat1', studentId:'s4',  received:true,  receivedAt:'2026-01-16', payStatus:'paid',    paidAmount:80  },
  { id: 'md3',  matId:'mat1', studentId:'s6',  received:true,  receivedAt:'2026-01-20', payStatus:'partial', paidAmount:50  },
  { id: 'md4',  matId:'mat1', studentId:'s10', received:false, receivedAt:null,          payStatus:'unpaid',  paidAmount:0   },
  { id: 'md5',  matId:'mat2', studentId:'s3',  received:true,  receivedAt:'2026-01-18', payStatus:'paid',    paidAmount:90  },
  { id: 'md6',  matId:'mat2', studentId:'s8',  received:true,  receivedAt:'2026-01-19', payStatus:'paid',    paidAmount:90  },
  { id: 'md7',  matId:'mat2', studentId:'s9',  received:false, receivedAt:null,          payStatus:'unpaid',  paidAmount:0   },
  { id: 'md8',  matId:'mat3', studentId:'s2',  received:true,  receivedAt:'2026-02-10', payStatus:'paid',    paidAmount:70  },
  { id: 'md9',  matId:'mat3', studentId:'s7',  received:true,  receivedAt:'2026-02-12', payStatus:'partial', paidAmount:40  },
];

// ── Treasury (خزنة) ─────────────────────────────────────────
// txn: { id, date, type:'income'|'expense', category, description, amount, method, refType?, refId?, party?, notes, balance }
export const INITIAL_TREASURY_TXN = [
  { id:'tx1', date:'2026-02-05', type:'income',  category:'subscriptions', description:'اشتراك أحمد محمد علي — فبراير',      amount:600,  method:'cash',     refType:'payment', refId:'p1',  party:'أحمد محمد علي',     notes:'', balance:600  },
  { id:'tx2', date:'2026-02-07', type:'income',  category:'subscriptions', description:'اشتراك سارة عبد العزيز — فبراير',    amount:500,  method:'transfer', refType:'payment', refId:'p2',  party:'سارة عبد العزيز',   notes:'', balance:1100 },
  { id:'tx3', date:'2026-02-10', type:'income',  category:'subscriptions', description:'اشتراك محمود حسن — فبراير',          amount:550,  method:'cash',     refType:'payment', refId:'p3',  party:'محمود حسن',          notes:'', balance:1650 },
  { id:'tx4', date:'2026-02-15', type:'expense', category:'rent',          description:'إيجار المركز — فبراير',              amount:2000, method:'cash',     refType:null,      refId:null,  party:'صاحب العقار',        notes:'', balance:-350 },
  { id:'tx5', date:'2026-02-20', type:'expense', category:'salaries',      description:'مرتب أ. خالد — فبراير',              amount:1500, method:'cash',     refType:null,      refId:null,  party:'أ. خالد',            notes:'', balance:-1850},
  { id:'tx6', date:'2026-03-05', type:'income',  category:'subscriptions', description:'اشتراك أحمد محمد علي — مارس',       amount:600,  method:'cash',     refType:'payment', refId:'p7',  party:'أحمد محمد علي',     notes:'', balance:-1250},
  { id:'tx7', date:'2026-03-07', type:'income',  category:'subscriptions', description:'اشتراك نور على السيد — مارس',       amount:550,  method:'transfer', refType:'payment', refId:'p8',  party:'نور على السيد',      notes:'', balance:-700 },
  { id:'tx8', date:'2026-03-10', type:'income',  category:'materials',     description:'مذكرة الرياضيات — 3 طلاب',          amount:240,  method:'cash',     refType:'material',refId:'mat1',party:'',                    notes:'', balance:-460 },
  { id:'tx9', date:'2026-03-12', type:'expense', category:'utilities',     description:'فاتورة الكهرباء — مارس',             amount:350,  method:'cash',     refType:null,      refId:null,  party:'شركة الكهرباء',      notes:'', balance:-810 },
  { id:'tx10',date:'2026-03-14', type:'income',  category:'exams',         description:'رسوم امتحان مارس — مجموعة ريا',     amount:500,  method:'cash',     refType:'exam',    refId:'e4',  party:'',                    notes:'', balance:-310 },
  { id:'tx11',date:'2026-03-15', type:'expense', category:'supplies',      description:'شراء أوراق وطباعة',                  amount:200,  method:'cash',     refType:null,      refId:null,  party:'محل الطباعة',        notes:'', balance:-510 },
];

// Opening balance (separate from transactions)
export const INITIAL_TREASURY_META = {
  openingBalance: 3000,
  currency: 'ج.م',
};

// ── Teachers ────────────────────────────────────────────────
export const INITIAL_TEACHERS = [
  { id: 'tc1', name: 'أ. خالد محمود',     phone: '01012345678', subject: 'رياضيات',  address: 'المنصورة', email: 'khaled@example.com',  hireDate: '2023-09-01', status: 'active',   userId: 'usr_tc1', notes: '' },
  { id: 'tc2', name: 'أ. سمر أحمد',       phone: '01123456789', subject: 'إنجليزية', address: 'المنصورة', email: 'samar@example.com',   hireDate: '2023-09-01', status: 'active',   userId: 'usr_tc2', notes: '' },
  { id: 'tc3', name: 'أ. هشام يوسف',      phone: '01234567890', subject: 'فيزياء',   address: 'طلخا',     email: '',                     hireDate: '2024-01-15', status: 'active',   userId: 'usr_tc3', notes: '' },
  { id: 'tc4', name: 'أ. منى السيد',       phone: '01345678901', subject: 'رياضيات',  address: 'المنصورة', email: 'mona@example.com',    hireDate: '2024-02-01', status: 'active',   userId: null,       notes: '' },
  { id: 'tc5', name: 'أ. يوسف عبد الله',  phone: '01456789012', subject: 'كيمياء',   address: 'طلخا',     email: '',                     hireDate: '2024-03-01', status: 'inactive', userId: null,       notes: 'إجازة مؤقتة' },
];

// ── Extended roles with full permissions ────────────────────
export const INITIAL_ROLES = {
  admin: {
    id: 'admin', label: 'مدير النظام', color: '#7c3aed', isSystem: true,
    permissions: null, // null = full access
    description: 'صلاحيات كاملة لجميع أجزاء النظام',
  },
  teacher: {
    id: 'teacher', label: 'مدرس', color: '#0d9488', isSystem: false,
    permissions: ['dashboard','students','groups','attendance','exams','homework','materials'],
    description: 'يمكنه تسجيل الحضور وإدارة الامتحانات والواجبات',
  },
  accountant: {
    id: 'accountant', label: 'محاسب', color: '#10b981', isSystem: false,
    permissions: ['dashboard','payments','treasury','reports'],
    description: 'الوصول للخزنة والمدفوعات والتقارير المالية',
  },
  reception: {
    id: 'reception', label: 'موظف استقبال', color: '#3b82f6', isSystem: false,
    permissions: ['dashboard','students','groups','payments','notifications','id-cards'],
    description: 'تسجيل الطلاب والمدفوعات وبطاقات الهوية',
  },
};

// ── Extended users ──────────────────────────────────────────
export const INITIAL_USERS_V2 = [
  { id: 'admin',   name: 'مدير النظام',      role: 'admin',      password: 'admin123', isAdmin: true,  active: true,  permissions: null,  teacherId: null,  email: 'admin@center.com',  lastLogin: '2026-03-16T08:00:00', createdAt: '2023-01-01' },
  { id: 'sec01',   name: 'سكرتيرة المركز',   role: 'reception',  password: 'sec123',   isAdmin: false, active: true,  permissions: null,  teacherId: null,  email: '',                   lastLogin: '2026-03-15T09:30:00', createdAt: '2023-09-01' },
  { id: 'usr_tc1', name: 'أ. خالد محمود',    role: 'teacher',    password: 'khaled123',isAdmin: false, active: true,  permissions: null,  teacherId: 'tc1', email: 'khaled@example.com', lastLogin: '2026-03-14T10:00:00', createdAt: '2023-09-01' },
  { id: 'usr_tc2', name: 'أ. سمر أحمد',      role: 'teacher',    password: 'samar123', isAdmin: false, active: true,  permissions: null,  teacherId: 'tc2', email: 'samar@example.com',  lastLogin: '2026-03-12T11:00:00', createdAt: '2023-09-01' },
  { id: 'usr_tc3', name: 'أ. هشام يوسف',     role: 'teacher',    password: 'hesham123',isAdmin: false, active: true,  permissions: null,  teacherId: 'tc3', email: '',                   lastLogin: null,                  createdAt: '2024-01-15' },
];

// ── Absence Follow-up (متابعة الغياب) ──────────────────────
// Each record links to an attendance record (absent only)
// absenceReason: سبب الغياب من ولي الأمر
// followedBy: اسم السكرتيرة / المتابع
// followedAt: تاريخ ووقت المتابعة
// followStatus: 'pending'|'contacted'|'excused'|'unexcused'
// notes: ملاحظات السكرتيرة
export const INITIAL_ABSENCE_FOLLOWUP = [
  { id:'af1', attendanceId:'a3', studentId:'s6', date:'2026-03-01',
    absenceReason:'مريض — إبلاغ من ولي الأمر', parentContactedUs:true,
    followedBy:'سكرتيرة المركز', followedAt:'2026-03-01T12:00:00',
    followStatus:'excused', notes:'تم الاعتذار — إجازة مرضية مقبولة' },
];
