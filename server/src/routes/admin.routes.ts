import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { uploadMiddleware, saveUploadedFile } from '../middleware/upload.js';
import { logAudit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// ==============================================================================
// DASHBOARD OVERVIEW
// ==============================================================================
router.get('/dashboard', requirePermission('dashboard:view'), async (_req, res) => {
  const [
    totalAdmissions,
    newAdmissions,
    publishedNotices,
    totalAssignments,
    totalSyllabi,
    totalAlbums,
    upcomingEvents,
    recentEnquiries,
    recentAudits,
  ] = await Promise.all([
    prisma.admissionEnquiry.count({ where: { deletedAt: null } }),
    prisma.admissionEnquiry.count({ where: { status: 'NEW', deletedAt: null } }),
    prisma.notice.count({ where: { isPublished: true, isArchived: false, deletedAt: null } }),
    prisma.assignment.count({ where: { deletedAt: null } }),
    prisma.syllabus.count({ where: { deletedAt: null } }),
    prisma.galleryAlbum.count({ where: { deletedAt: null } }),
    prisma.academicEvent.count({ where: { isPublished: true, deletedAt: null, startDate: { gte: new Date() } } }),
    prisma.admissionEnquiry.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.auditLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ]);

  res.json({
    stats: {
      totalAdmissions,
      newAdmissions,
      publishedNotices,
      totalAssignments,
      totalSyllabi,
      totalAlbums,
      upcomingEvents,
    },
    recentEnquiries,
    recentAudits,
  });
});

// ==============================================================================
// ADMISSION ENQUIRIES
// ==============================================================================
router.get('/admissions', requirePermission('admissions:manage'), async (req, res) => {
  const { status, search } = req.query;
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '15', 10)));

  const where: Record<string, unknown> = { deletedAt: null };
  if (status && typeof status === 'string' && status !== 'ALL') where.status = status;
  if (search && typeof search === 'string') {
    where.OR = [
      { studentName: { contains: search, mode: 'insensitive' } },
      { referenceNumber: { contains: search, mode: 'insensitive' } },
      { mobileNumber: { contains: search, mode: 'insensitive' } },
      { fatherName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.admissionEnquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.admissionEnquiry.count({ where }),
  ]);

  res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
});

router.patch('/admissions/:id', requirePermission('admissions:manage'), async (req, res) => {
  const id = String(req.params.id);
  const { status, adminNotes } = req.body;
  const updated = await prisma.admissionEnquiry.update({
    where: { id },
    data: { status, adminNotes },
  });
  await logAudit({
    userId: req.user!.id,
    action: 'STATUS_CHANGE',
    entityType: 'ADMISSION_ENQUIRY',
    entityId: updated.id,
    details: { status },
    req,
  });
  res.json({ enquiry: updated });
});

router.delete('/admissions/:id', requirePermission('admissions:manage'), async (req, res) => {
  const id = String(req.params.id);
  await prisma.admissionEnquiry.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await logAudit({ userId: req.user!.id, action: 'DELETE', entityType: 'ADMISSION_ENQUIRY', entityId: id, req });
  res.json({ message: 'Enquiry deleted' });
});

// Admission Required Documents Checklist
router.get('/admission-documents', requirePermission('admissions:manage'), async (_req, res) => {
  const items = await prisma.admissionDocument.findMany({ orderBy: { displayOrder: 'asc' } });
  res.json({ items });
});

router.post('/admission-documents', requirePermission('admissions:manage'), async (req, res) => {
  const doc = await prisma.admissionDocument.create({
    data: {
      title: req.body.title,
      description: req.body.description,
      isMandatory: req.body.isMandatory ?? true,
      isVerified: req.body.isVerified ?? true,
      displayOrder: req.body.displayOrder ?? 0,
    },
  });
  res.status(201).json({ item: doc });
});

router.delete('/admission-documents/:id', requirePermission('admissions:manage'), async (req, res) => {
  await prisma.admissionDocument.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Document requirement removed' });
});

// ==============================================================================
// CONTACT ENQUIRIES
// ==============================================================================
router.get('/contacts', requirePermission('contacts:manage'), async (req, res) => {
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = 15;
  const where = { deletedAt: null };
  const [items, total] = await Promise.all([
    prisma.contactEnquiry.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.contactEnquiry.count({ where }),
  ]);
  res.json({ items, total, page, totalPages: Math.ceil(total / limit) });
});

router.patch('/contacts/:id', requirePermission('contacts:manage'), async (req, res) => {
  const updated = await prisma.contactEnquiry.update({
    where: { id: String(req.params.id) },
    data: { status: req.body.status, adminNote: req.body.adminNote },
  });
  res.json({ contact: updated });
});

router.delete('/contacts/:id', requirePermission('contacts:manage'), async (req, res) => {
  await prisma.contactEnquiry.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Contact enquiry deleted' });
});

// ==============================================================================
// NOTICES & ANNOUNCEMENTS
// ==============================================================================
router.get('/notices', requirePermission('notices:manage'), async (_req, res) => {
  const [items, categories] = await Promise.all([
    prisma.notice.findMany({
      where: { deletedAt: null },
      include: { category: true },
      orderBy: [{ isArchived: 'asc' }, { publishedDate: 'desc' }],
    }),
    prisma.noticeCategory.findMany({ orderBy: { name: 'asc' } }),
  ]);
  res.json({ items, categories });
});

router.post('/notices', requirePermission('notices:manage'), uploadMiddleware.single('attachment'), async (req, res) => {
  let attachmentUrl: string | null = null;
  let attachmentName: string | null = null;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    attachmentUrl = saved.fileUrl;
    attachmentName = saved.fileName;
  }

  const notice = await prisma.notice.create({
    data: {
      title: req.body.title,
      summary: req.body.summary,
      content: req.body.content || null,
      audience: req.body.audience || 'All Students & Parents',
      categoryId: req.body.categoryId,
      publishedDate: req.body.publishedDate ? new Date(req.body.publishedDate) : new Date(),
      attachmentUrl,
      attachmentName,
      isPinned: req.body.isPinned === 'true' || req.body.isPinned === true,
      isPublished: req.body.isPublished !== 'false' && req.body.isPublished !== false,
    },
    include: { category: true },
  });

  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'NOTICE', entityId: notice.id, req });
  res.status(201).json({ notice });
});

router.patch('/notices/:id', requirePermission('notices:manage'), uploadMiddleware.single('attachment'), async (req, res) => {
  const id = String(req.params.id);
  const data: Record<string, unknown> = {};
  for (const field of ['title', 'summary', 'content', 'audience', 'categoryId']) {
    if (req.body[field] !== undefined) data[field] = req.body[field];
  }
  if (req.body.isPinned !== undefined) data.isPinned = req.body.isPinned === 'true' || req.body.isPinned === true;
  if (req.body.isPublished !== undefined) data.isPublished = req.body.isPublished === 'true' || req.body.isPublished === true;
  if (req.body.isArchived !== undefined) data.isArchived = req.body.isArchived === 'true' || req.body.isArchived === true;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    data.attachmentUrl = saved.fileUrl;
    data.attachmentName = saved.fileName;
  }

  const notice = await prisma.notice.update({ where: { id }, data, include: { category: true } });
  await logAudit({ userId: req.user!.id, action: 'UPDATE', entityType: 'NOTICE', entityId: id, req });
  res.json({ notice });
});

router.delete('/notices/:id', requirePermission('notices:manage'), async (req, res) => {
  const id = String(req.params.id);
  await prisma.notice.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAudit({ userId: req.user!.id, action: 'DELETE', entityType: 'NOTICE', entityId: id, req });
  res.json({ message: 'Notice deleted' });
});

// ==============================================================================
// ACADEMIC CALENDAR EVENTS
// ==============================================================================
router.get('/calendar', requirePermission('calendar:manage'), async (_req, res) => {
  const events = await prisma.academicEvent.findMany({
    where: { deletedAt: null },
    orderBy: { startDate: 'asc' },
  });
  res.json({ events });
});

router.post('/calendar', requirePermission('calendar:manage'), async (req, res) => {
  const event = await prisma.academicEvent.create({
    data: {
      title: req.body.title,
      description: req.body.description || null,
      category: req.body.category || 'GENERAL',
      startDate: new Date(req.body.startDate),
      endDate: req.body.endDate ? new Date(req.body.endDate) : null,
      academicYearId: req.body.academicYearId || null,
      isPublished: req.body.isPublished ?? true,
      isVerified: req.body.isVerified ?? true,
    },
  });
  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'ACADEMIC_EVENT', entityId: event.id, req });
  res.status(201).json({ event });
});

router.patch('/calendar/:id', requirePermission('calendar:manage'), async (req, res) => {
  const event = await prisma.academicEvent.update({
    where: { id: String(req.params.id) },
    data: {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
      endDate: req.body.endDate ? new Date(req.body.endDate) : null,
      isPublished: req.body.isPublished,
    },
  });
  res.json({ event });
});

router.delete('/calendar/:id', requirePermission('calendar:manage'), async (req, res) => {
  await prisma.academicEvent.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Event deleted' });
});

// ==============================================================================
// ACHIEVEMENTS & TOPPERS
// ==============================================================================
router.get('/achievements', requirePermission('achievements:manage'), async (_req, res) => {
  const items = await prisma.achievement.findMany({
    where: { deletedAt: null },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });
  res.json({ items });
});

router.post('/achievements', requirePermission('achievements:manage'), uploadMiddleware.single('photo'), async (req, res) => {
  let photoUrl: string | null = null;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'images');
    photoUrl = saved.fileUrl;
  }

  const item = await prisma.achievement.create({
    data: {
      studentName: req.body.studentName,
      className: req.body.className,
      academicYear: req.body.academicYear,
      title: req.body.title,
      description: req.body.description || null,
      photoUrl,
      isHistorical: req.body.isHistorical === 'true' || req.body.isHistorical === true,
      isVerified: req.body.isVerified === 'true' || req.body.isVerified === true,
      isPublished: req.body.isPublished === 'true' || req.body.isPublished === true,
    },
  });
  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'ACHIEVEMENT', entityId: item.id, req });
  res.status(201).json({ item });
});

router.patch('/achievements/:id', requirePermission('achievements:manage'), async (req, res) => {
  const item = await prisma.achievement.update({
    where: { id: String(req.params.id) },
    data: {
      studentName: req.body.studentName,
      className: req.body.className,
      academicYear: req.body.academicYear,
      title: req.body.title,
      description: req.body.description,
      isPublished: req.body.isPublished,
      isVerified: req.body.isVerified,
      isHistorical: req.body.isHistorical,
    },
  });
  res.json({ item });
});

router.delete('/achievements/:id', requirePermission('achievements:manage'), async (req, res) => {
  await prisma.achievement.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Achievement deleted' });
});

// ==============================================================================
// GALLERY ALBUMS & PHOTOS
// ==============================================================================
router.get('/gallery', requirePermission('gallery:manage'), async (_req, res) => {
  const albums = await prisma.galleryAlbum.findMany({
    where: { deletedAt: null },
    include: { images: { orderBy: { displayOrder: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ albums });
});

router.post('/gallery', requirePermission('gallery:manage'), async (req, res) => {
  const slugBase = String(req.body.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;
  const album = await prisma.galleryAlbum.create({
    data: {
      title: req.body.title,
      slug,
      category: req.body.category,
      description: req.body.description || null,
      eventDate: req.body.eventDate ? new Date(req.body.eventDate) : null,
      mediaType: req.body.mediaType || 'PHOTO',
      isPublished: req.body.isPublished ?? false,
    },
    include: { images: true },
  });
  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'GALLERY_ALBUM', entityId: album.id, req });
  res.status(201).json({ album });
});

router.patch('/gallery/:id', requirePermission('gallery:manage'), async (req, res) => {
  const album = await prisma.galleryAlbum.update({
    where: { id: String(req.params.id) },
    data: {
      title: req.body.title,
      category: req.body.category,
      description: req.body.description,
      isPublished: req.body.isPublished,
    },
    include: { images: true },
  });
  res.json({ album });
});

router.post('/gallery/:id/images', requirePermission('gallery:manage'), uploadMiddleware.array('photos', 20), async (req, res) => {
  const albumId = String(req.params.id);
  const files = (req.files as Express.Multer.File[]) || [];
  const created = [];

  for (const file of files) {
    const saved = await saveUploadedFile(file, 'images');
    const img = await prisma.galleryImage.create({
      data: {
        albumId,
        title: req.body.title || null,
        caption: req.body.caption || null,
        imageUrl: saved.fileUrl,
      },
    });
    created.push(img);
  }

  if (created.length > 0) {
    const album = await prisma.galleryAlbum.findUnique({ where: { id: albumId } });
    if (album && !album.coverUrl) {
      await prisma.galleryAlbum.update({ where: { id: albumId }, data: { coverUrl: created[0].imageUrl } });
    }
  }

  res.status(201).json({ images: created });
});

router.delete('/gallery/images/:imageId', requirePermission('gallery:manage'), async (req, res) => {
  await prisma.galleryImage.delete({ where: { id: String(req.params.imageId) } });
  res.json({ message: 'Image removed' });
});

router.delete('/gallery/:id', requirePermission('gallery:manage'), async (req, res) => {
  await prisma.galleryAlbum.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Album deleted' });
});

// ==============================================================================
// MANDATORY DISCLOSURE & SCHOOL DOCUMENTS (INCLUDING PROSPECTUS)
// ==============================================================================
router.get('/mandatory-disclosure', requirePermission('disclosure:manage'), async (_req, res) => {
  const items = await prisma.mandatoryDisclosure.findMany({ orderBy: [{ section: 'asc' }, { displayOrder: 'asc' }] });
  res.json({ items });
});

router.post('/mandatory-disclosure', requirePermission('disclosure:manage'), uploadMiddleware.single('document'), async (req, res) => {
  let documentUrl: string | null = null;
  let documentName: string | null = null;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    documentUrl = saved.fileUrl;
    documentName = saved.fileName;
  }
  const item = await prisma.mandatoryDisclosure.create({
    data: {
      section: req.body.section,
      label: req.body.label,
      value: req.body.value || null,
      documentUrl,
      documentName,
      issueDate: req.body.issueDate ? new Date(req.body.issueDate) : null,
      validityDate: req.body.validityDate ? new Date(req.body.validityDate) : null,
      isVerified: req.body.isVerified === 'true' || req.body.isVerified === true,
      isPublished: req.body.isPublished !== 'false',
    },
  });
  res.status(201).json({ item });
});

router.patch('/mandatory-disclosure/:id', requirePermission('disclosure:manage'), uploadMiddleware.single('document'), async (req, res) => {
  const data: Record<string, unknown> = {};
  for (const field of ['label', 'value', 'section']) {
    if (req.body[field] !== undefined) data[field] = req.body[field];
  }
  if (req.body.isVerified !== undefined) data.isVerified = req.body.isVerified === 'true' || req.body.isVerified === true;
  if (req.body.isPublished !== undefined) data.isPublished = req.body.isPublished === 'true' || req.body.isPublished === true;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    data.documentUrl = saved.fileUrl;
    data.documentName = saved.fileName;
  }
  const item = await prisma.mandatoryDisclosure.update({ where: { id: String(req.params.id) }, data });
  res.json({ item });
});

router.delete('/mandatory-disclosure/:id', requirePermission('disclosure:manage'), async (req, res) => {
  await prisma.mandatoryDisclosure.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Disclosure item deleted' });
});

router.get('/documents', requirePermission('disclosure:manage'), async (_req, res) => {
  const documents = await prisma.schoolDocument.findMany({ where: { deletedAt: null }, orderBy: { updatedAt: 'desc' } });
  res.json({ documents });
});

router.post('/documents', requirePermission('disclosure:manage'), uploadMiddleware.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'PDF file is required' });
    return;
  }
  const saved = await saveUploadedFile(req.file, 'documents');
  const doc = await prisma.schoolDocument.create({
    data: {
      title: req.body.title,
      docType: req.body.docType || 'OTHER',
      description: req.body.description || null,
      fileUrl: saved.fileUrl,
      fileName: saved.fileName,
      fileSize: saved.fileSize,
      isPublished: req.body.isPublished !== 'false',
    },
  });
  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'SCHOOL_DOCUMENT', entityId: doc.id, req });
  res.status(201).json({ document: doc });
});

router.delete('/documents/:id', requirePermission('disclosure:manage'), async (req, res) => {
  await prisma.schoolDocument.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Document deleted' });
});

// ==============================================================================
// SCHOOL SETTINGS & WEBSITE PAGES
// ==============================================================================
router.get('/settings', requirePermission('settings:manage'), async (_req, res) => {
  const settings = await prisma.schoolSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  res.json({ settings });
});

router.put('/settings', requirePermission('settings:manage'), async (req, res) => {
  const entries = req.body.settings as Array<{ key: string; value: string }>;
  for (const entry of entries) {
    await prisma.schoolSetting.upsert({
      where: { key: entry.key },
      update: { value: entry.value },
      create: { key: entry.key, value: entry.value },
    });
  }
  await logAudit({ userId: req.user!.id, action: 'UPDATE', entityType: 'SCHOOL_SETTINGS', req });
  res.json({ message: 'Settings saved successfully' });
});

router.get('/pages', requirePermission('pages:manage'), async (_req, res) => {
  const pages = await prisma.websitePage.findMany({ orderBy: { slug: 'asc' } });
  res.json({ pages });
});

router.put('/pages/:id', requirePermission('pages:manage'), async (req, res) => {
  const page = await prisma.websitePage.update({
    where: { id: String(req.params.id) },
    data: {
      title: req.body.title,
      subtitle: req.body.subtitle,
      content: req.body.content,
      isPublished: req.body.isPublished,
    },
  });
  await logAudit({ userId: req.user!.id, action: 'UPDATE', entityType: 'WEBSITE_PAGE', entityId: page.id, req });
  res.json({ page });
});

// ==============================================================================
// USERS, ROLES & AUDIT LOGS (SUPER ADMIN)
// ==============================================================================
router.get('/users', requirePermission('users:manage'), async (_req, res) => {
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, name: true, displayName: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.role.findMany({ orderBy: { name: 'asc' } }),
  ]);
  res.json({ users, roles });
});

router.post('/users', requirePermission('users:manage'), async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await prisma.user.create({
    data: {
      name: req.body.name,
      email: String(req.body.email).toLowerCase().trim(),
      passwordHash,
      roleId: req.body.roleId,
      isActive: true,
    },
    select: { id: true, name: true, email: true, isActive: true, role: true },
  });
  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'USER', entityId: user.id, req });
  res.status(201).json({ user });
});

router.patch('/users/:id', requirePermission('users:manage'), async (req, res) => {
  const data: Record<string, unknown> = {};
  if (req.body.isActive !== undefined) data.isActive = req.body.isActive;
  if (req.body.roleId) data.roleId = req.body.roleId;
  if (req.body.name) data.name = req.body.name;
  const user = await prisma.user.update({
    where: { id: String(req.params.id) },
    data,
    select: { id: true, name: true, email: true, isActive: true, role: true },
  });
  res.json({ user });
});

router.get('/audit-logs', requirePermission('users:manage'), async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ logs });
});

export default router;
