import fs from 'fs';
import path from 'path';

const outDir = path.resolve(process.cwd(), 'uploads/documents');
fs.mkdirSync(outDir, { recursive: true });

function escapePdfText(str) {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildSimplePdf(lines) {
  const textOps = lines
    .map((line, idx) => {
      const y = 760 - idx * 22;
      const fontSize = idx === 0 ? 15 : idx === 1 ? 12 : 10.5;
      return `BT /F1 ${fontSize} Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`;
    })
    .join('\n');

  const streamContent = `${textOps}\n`;
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

const classes = [
  { name: 'Nursery', slug: 'nursery', level: 'Pre-Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Islamic Studies & Moral Values', 'Art & Activity'] },
  { name: 'LKG', slug: 'lkg', level: 'Pre-Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Islamic Studies & Moral Values', 'Art & Activity'] },
  { name: 'UKG', slug: 'ukg', level: 'Pre-Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Islamic Studies & Moral Values', 'Art & Activity'] },
  { name: 'Class I', slug: 'class-1', level: 'Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class II', slug: 'class-2', level: 'Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class III', slug: 'class-3', level: 'Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class IV', slug: 'class-4', level: 'Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class V', slug: 'class-5', level: 'Primary', subjects: ['English', 'Hindi', 'Mathematics', 'Environmental Studies (EVS)', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class VI', slug: 'class-6', level: 'Middle', subjects: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class VII', slug: 'class-7', level: 'Middle', subjects: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class VIII', slug: 'class-8', level: 'Middle', subjects: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class IX', slug: 'class-9', level: 'Secondary', subjects: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'] },
  { name: 'Class X', slug: 'class-10', level: 'Secondary', subjects: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'Urdu', 'Computer Education', 'Islamic Studies'] },
];

for (const cls of classes) {
  const lines = [
    'MOTHER HALEEMA (RA) PUBLIC SCHOOL (MHPS)',
    `Academic Syllabus Structure (2026-27) - ${cls.name} (${cls.level} Wing)`,
    'Address: Azad Nagar, Bhuli Road, Dhanbad, Jharkhand - 828104',
    'Phone: +91 8271840389  |  Email: mhrps.dhn@gmail.com',
    '--------------------------------------------------------------------------',
    'STATUS: EDITABLE DRAFT TEMPLATE (Pending School Committee Verification)',
    '--------------------------------------------------------------------------',
    'Illustrative Subjects Offered:',
    ...cls.subjects.map((s, idx) => `  ${idx + 1}. ${s}`),
    '',
    'Term 1 & Term 2 Chapter-wise Details:',
    '  - Unit & chapter details are managed by the Academic Administrator.',
    '  - Official chapter-wise updates can be published from /admin/academics.',
  ];

  const fileName = `syllabus-${cls.slug}-2026-27.pdf`;
  fs.writeFileSync(path.join(outDir, fileName), buildSimplePdf(lines));
}

console.log(`Generated ${classes.length} syllabus PDFs in ${outDir}`);
