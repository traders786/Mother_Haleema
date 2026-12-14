import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { authenticate, requirePermission } from '../middleware/auth.js';
import { uploadMiddleware, saveUploadedFile } from '../middleware/upload.js';
import { logAudit } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// ==============================================================================
// ACADEMIC YEARS
// ==============================================================================
router.get('/academic-years', requirePermission('academics:manage'), async (_req, res) => {
  const years = await prisma.academicYear.findMany({ orderBy: [{ isCurrent: 'desc' }, { name: 'desc' }] });
  res.json({ years });
});

router.post('/academic-years', requirePermission('academics:manage'), async (req, res) => {
  if (req.body.isCurrent) {
    await prisma.academicYear.updateMany({ data: { isCurrent: false } });
  }
  const year = await prisma.academicYear.create({
    data: {
      name: req.body.name,
      isCurrent: Boolean(req.body.isCurrent),
      isArchived: Boolean(req.body.isArchived),
    },
  });
  res.status(201).json({ year });
});

router.patch('/academic-years/:id', requirePermission('academics:manage'), async (req, res) => {
  if (req.body.isCurrent) {
    await prisma.academicYear.updateMany({ data: { isCurrent: false } });
  }
  const year = await prisma.academicYear.update({
    where: { id: String(req.params.id) },
    data: {
      name: req.body.name,
      isCurrent: req.body.isCurrent,
      isArchived: req.body.isArchived,
    },
  });
  res.json({ year });
});

// ==============================================================================
// CLASSES & SUBJECTS
// ==============================================================================
router.get('/classes', requirePermission('academics:manage'), async (_req, res) => {
  const classes = await prisma.schoolClass.findMany({
    include: {
      subjects: { orderBy: { displayOrder: 'asc' } },
      sections: { orderBy: { name: 'asc' } },
    },
    orderBy: { displayOrder: 'asc' },
  });
  res.json({ classes });
});

router.post('/subjects', requirePermission('academics:manage'), async (req, res) => {
  const subject = await prisma.subject.create({
    data: {
      classId: req.body.classId,
      name: req.body.name,
      code: req.body.code || null,
      description: req.body.description || null,
      displayOrder: req.body.displayOrder ?? 0,
    },
  });
  res.status(201).json({ subject });
});

router.patch('/subjects/:id', requirePermission('academics:manage'), async (req, res) => {
  const subject = await prisma.subject.update({
    where: { id: String(req.params.id) },
    data: {
      name: req.body.name,
      description: req.body.description,
      displayOrder: req.body.displayOrder,
      isActive: req.body.isActive,
    },
  });
  res.json({ subject });
});

router.delete('/subjects/:id', requirePermission('academics:manage'), async (req, res) => {
  await prisma.subject.delete({ where: { id: String(req.params.id) } });
  res.json({ message: 'Subject deleted' });
});

// ==============================================================================
// SYLLABUS MANAGEMENT
// ==============================================================================
router.get('/syllabi', requirePermission('syllabus:manage'), async (req, res) => {
  const { academicYearId, classId } = req.query;
  const where: Record<string, unknown> = { deletedAt: null };
  if (academicYearId) where.academicYearId = academicYearId;
  if (classId) where.classId = classId;

  const syllabi = await prisma.syllabus.findMany({
    where,
    include: {
      academicYear: true,
      schoolClass: true,
      subject: true,
      terms: {
        orderBy: { displayOrder: 'asc' },
        include: {
          chapters: {
            orderBy: { displayOrder: 'asc' },
            include: { topics: { orderBy: { displayOrder: 'asc' } } },
          },
        },
      },
    },
    orderBy: [{ schoolClass: { displayOrder: 'asc' } }, { subject: { displayOrder: 'asc' } }],
  });
  res.json({ syllabi });
});

router.post('/syllabi', requirePermission('syllabus:manage'), uploadMiddleware.single('pdf'), async (req, res) => {
  let pdfUrl: string | null = null;
  let pdfFileName: string | null = null;
  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    pdfUrl = saved.fileUrl;
    pdfFileName = saved.fileName;
  }

  const syllabus = await prisma.syllabus.upsert({
    where: {
      academicYearId_classId_subjectId: {
        academicYearId: req.body.academicYearId,
        classId: req.body.classId,
        subjectId: req.body.subjectId,
      },
    },
    update: {
      title: req.body.title,
      overview: req.body.overview || null,
      learningOutcomes: req.body.learningOutcomes || null,
      referenceMaterials: req.body.referenceMaterials || null,
      isPublished: req.body.isPublished === 'true' || req.body.isPublished === true,
      isDraft: req.body.isDraft === 'true' || req.body.isDraft === true,
      ...(pdfUrl ? { pdfUrl, pdfFileName } : {}),
    },
    create: {
      academicYearId: req.body.academicYearId,
      classId: req.body.classId,
      subjectId: req.body.subjectId,
      title: req.body.title,
      overview: req.body.overview || null,
      learningOutcomes: req.body.learningOutcomes || null,
      referenceMaterials: req.body.referenceMaterials || null,
      pdfUrl,
      pdfFileName,
      isPublished: req.body.isPublished === 'true' || req.body.isPublished === true,
      isDraft: req.body.isDraft !== 'false',
    },
    include: { academicYear: true, schoolClass: true, subject: true, terms: true },
  });

  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'SYLLABUS', entityId: syllabus.id, req });
  res.status(201).json({ syllabus });
});

router.patch('/syllabi/:id/publish', requirePermission('syllabus:manage'), async (req, res) => {
  const isPublished = Boolean(req.body.isPublished);
  const syllabus = await prisma.syllabus.update({
    where: { id: String(req.params.id) },
    data: { isPublished, isDraft: !isPublished },
  });
  await logAudit({ userId: req.user!.id, action: 'PUBLISH', entityType: 'SYLLABUS', entityId: syllabus.id, details: { isPublished }, req });
  res.json({ syllabus });
});

router.post('/syllabi/:id/chapters', requirePermission('syllabus:manage'), async (req, res) => {
  const syllabusId = String(req.params.id);
  const termName = req.body.termName || 'Term 1';
  let term = await prisma.syllabusTerm.findFirst({ where: { syllabusId, name: termName } });
  if (!term) {
    term = await prisma.syllabusTerm.create({
      data: { syllabusId, name: termName, displayOrder: termName === 'Term 1' ? 1 : 2 },
    });
  }

  const chapter = await prisma.syllabusChapter.create({
    data: {
      termId: term.id,
      unitName: req.body.unitName || null,
      title: req.body.title,
      description: req.body.description || null,
      topics: req.body.topicsText
        ? {
            create: String(req.body.topicsText)
              .split('\n')
              .map((t) => t.trim())
              .filter(Boolean)
              .map((title, idx) => ({ title, displayOrder: idx + 1 })),
          }
        : undefined,
    },
    include: { topics: true },
  });

  res.status(201).json({ chapter });
});

router.delete('/syllabi/chapters/:chapterId', requirePermission('syllabus:manage'), async (req, res) => {
  await prisma.syllabusChapter.delete({ where: { id: String(req.params.chapterId) } });
  res.json({ message: 'Chapter deleted' });
});

// ==============================================================================
// ASSIGNMENTS, WORKSHEETS & STUDY MATERIALS
// ==============================================================================
router.get('/assignments', requirePermission('assignments:manage'), async (_req, res) => {
  const items = await prisma.assignment.findMany({
    where: { deletedAt: null },
    include: {
      academicYear: true,
      schoolClass: true,
      section: true,
      subject: true,
      attachments: true,
    },
    orderBy: [{ isArchived: 'asc' }, { uploadDate: 'desc' }],
  });
  res.json({ items });
});

router.post('/assignments', requirePermission('assignments:manage'), uploadMiddleware.single('file'), async (req, res) => {
  const assignment = await prisma.assignment.create({
    data: {
      title: req.body.title,
      description: req.body.description || null,
      assignmentType: req.body.assignmentType || 'DAILY_HOMEWORK',
      academicYearId: req.body.academicYearId,
      classId: req.body.classId,
      sectionId: req.body.sectionId || null,
      subjectId: req.body.subjectId || null,
      submissionDate: req.body.submissionDate ? new Date(req.body.submissionDate) : null,
      isPublished: req.body.isPublished !== 'false',
      isArchived: req.body.isArchived === 'true',
      historicalNote: req.body.historicalNote || null,
    },
  });

  if (req.file) {
    const saved = await saveUploadedFile(req.file, 'documents');
    await prisma.assignmentAttachment.create({
      data: {
        assignmentId: assignment.id,
        fileName: saved.fileName,
        fileUrl: saved.fileUrl,
        mimeType: saved.mimeType,
        fileSize: saved.fileSize,
      },
    });
  }

  const full = await prisma.assignment.findUnique({
    where: { id: assignment.id },
    include: { academicYear: true, schoolClass: true, section: true, subject: true, attachments: true },
  });

  await logAudit({ userId: req.user!.id, action: 'CREATE', entityType: 'ASSIGNMENT', entityId: assignment.id, req });
  res.status(201).json({ assignment: full });
});

router.patch('/assignments/:id', requirePermission('assignments:manage'), async (req, res) => {
  const assignment = await prisma.assignment.update({
    where: { id: String(req.params.id) },
    data: {
      isPublished: req.body.isPublished,
      isArchived: req.body.isArchived,
      title: req.body.title,
      description: req.body.description,
    },
  });
  res.json({ assignment });
});

router.delete('/assignments/:id', requirePermission('assignments:manage'), async (req, res) => {
  await prisma.assignment.update({ where: { id: String(req.params.id) }, data: { deletedAt: new Date() } });
  res.json({ message: 'Assignment deleted' });
});

export default router;
