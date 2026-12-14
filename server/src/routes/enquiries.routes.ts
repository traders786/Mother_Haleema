import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../config/prisma.js';
import { validateBody } from '../utils/validate.js';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many enquiries submitted. Please try again after 15 minutes.' },
});

const admissionSchema = z.object({
  studentName: z.string().min(2).max(120),
  dateOfBirth: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid date of birth'),
  gender: z.enum(['Male', 'Female', 'Other']),
  applyingForClass: z.string().min(1).max(40),
  fatherName: z.string().min(2).max(120),
  motherName: z.string().min(2).max(120),
  mobileNumber: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid 10-digit mobile number'),
  email: z.string().email().optional().or(z.literal('')),
  residentialAddr: z.string().min(5).max(500),
  previousSchool: z.string().max(150).optional().or(z.literal('')),
  additionalMsg: z.string().max(1000).optional().or(z.literal('')),
  websiteUrl: z.string().max(0).optional(), // Honeypot field for spam protection
});

router.post('/admission', enquiryLimiter, validateBody(admissionSchema), async (req, res) => {
  if (req.body.websiteUrl) {
    res.status(400).json({ error: 'Spam detected' });
    return;
  }

  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10000, 99999);
  const referenceNumber = `MHPS-${year}-${suffix}`;

  const enquiry = await prisma.admissionEnquiry.create({
    data: {
      referenceNumber,
      studentName: req.body.studentName.trim(),
      dateOfBirth: new Date(req.body.dateOfBirth),
      gender: req.body.gender,
      applyingForClass: req.body.applyingForClass.trim(),
      fatherName: req.body.fatherName.trim(),
      motherName: req.body.motherName.trim(),
      mobileNumber: req.body.mobileNumber.trim(),
      email: req.body.email ? req.body.email.trim() : null,
      residentialAddr: req.body.residentialAddr.trim(),
      previousSchool: req.body.previousSchool ? req.body.previousSchool.trim() : null,
      additionalMsg: req.body.additionalMsg ? req.body.additionalMsg.trim() : null,
      status: 'NEW',
    },
  });

  res.status(201).json({
    message: 'Admission enquiry submitted successfully.',
    referenceNumber: enquiry.referenceNumber,
    id: enquiry.id,
  });
});

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid phone number'),
  email: z.string().email().optional().or(z.literal('')),
  subject: z.string().min(2).max(200),
  message: z.string().min(5).max(2000),
  websiteUrl: z.string().max(0).optional(), // Honeypot
});

router.post('/contact', enquiryLimiter, validateBody(contactSchema), async (req, res) => {
  if (req.body.websiteUrl) {
    res.status(400).json({ error: 'Spam detected' });
    return;
  }

  const contact = await prisma.contactEnquiry.create({
    data: {
      name: req.body.name.trim(),
      phone: req.body.phone.trim(),
      email: req.body.email ? req.body.email.trim() : null,
      subject: req.body.subject.trim(),
      message: req.body.message.trim(),
      status: 'NEW',
    },
  });

  res.status(201).json({
    message: 'Your message has been received. We will contact you shortly.',
    id: contact.id,
  });
});

export default router;
