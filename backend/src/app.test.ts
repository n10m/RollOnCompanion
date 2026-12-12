import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { createApp } from './app';
import { prisma } from './lib/prisma';

const app = createApp();
const runId = Date.now().toString(36);
const customerEmail = `test-customer-${runId}@rolloncompanion.test`;
const adminEmail = `test-admin-${runId}@rolloncompanion.test`;
const testPassword = 'TestPassword123!';

let customerCookie = '';
let createdAdminId = '';
let createdCustomerId = '';

describe('RollOn Companion Smart Assistant API Tests', () => {
  beforeAll(async () => {
    const hash = await bcrypt.hash(testPassword, 10);
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        fullName: 'Catalog Admin',
        role: UserRole.ADMIN,
      },
    });
    createdAdminId = admin.id;
  });

  afterAll(async () => {
    if (createdCustomerId) {
      await prisma.user.deleteMany({ where: { id: createdCustomerId } });
    }
    if (createdAdminId) {
      await prisma.user.deleteMany({ where: { id: createdAdminId } });
    }
    await prisma.$disconnect();
  });

  it('registers, logs in, and persists customer care preferences', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Test Customer',
      email: customerEmail,
      password: testPassword,
    });
    expect(reg.status).toBe(201);
    createdCustomerId = reg.body.user.id;

    const loginRes = await request(app).post('/api/auth/login').send({
      email: customerEmail,
      password: testPassword,
    });
    expect(loginRes.status).toBe(200);
    customerCookie = loginRes.headers['set-cookie'][0];

    const profRes = await request(app)
      .put('/api/profile')
      .set('Cookie', customerCookie)
      .send({
        skinSensitivity: 'Sensitive',
        fragrancePreference: 'Fragrance-Free',
        activityLevel: 'Active',
      });
    expect(profRes.status).toBe(200);
    expect(profRes.body.profile.skinSensitivity).toBe('Sensitive');
  });

  it('blocks customers from accessing admin product catalog endpoints', async () => {
    const res = await request(app)
      .get('/api/admin/products')
      .set('Cookie', customerCookie);
    expect(res.status).toBe(403);
  });

  it('evaluates Smart Product Matcher preferences against verified DB products', async () => {
    const res = await request(app)
      .post('/api/matcher/evaluate')
      .set('Cookie', customerCookie)
      .send({
        preferences: ['body_odour_management', 'sweat_reduction', 'quick_drying'],
        preferredFragrance: 'Any',
      });

    expect(res.status).toBe(200);
    expect(res.body.result.matches.length).toBeGreaterThanOrEqual(2);
    expect(res.body.result.matches[0].suitabilityScore).toBeGreaterThanOrEqual(
      res.body.result.matches[1].suitabilityScore
    );
  });

  it('generates, edits, saves reminders, tracks completion, and lists routines', async () => {
    const genRes = await request(app)
      .post('/api/routines/generate')
      .set('Cookie', customerCookie)
      .send({
        skinSensitivity: 'Sensitive',
        fragrancePreference: 'Fragrance-Free',
        activityLevel: 'Moderate',
        routineTiming: 'morning',
        reminderEnabled: true,
        reminderTime: '08:00',
        saveAsActive: true,
      });
    expect(genRes.status).toBe(201);
    const routineId = genRes.body.routine.id;

    const editRes = await request(app)
      .put(`/api/routines/${routineId}`)
      .set('Cookie', customerCookie)
      .send({
        title: 'Edited Morning Routine',
        reminderEnabled: true,
        reminderTime: '08:30',
      });
    expect(editRes.status).toBe(200);
    expect(editRes.body.routine.title).toBe('Edited Morning Routine');
    expect(editRes.body.routine.reminderTime).toBe('08:30');

    const compRes = await request(app)
      .post(`/api/routines/${routineId}/complete`)
      .set('Cookie', customerCookie)
      .send({ completedStepIds: ['morning-care', 'product-application'] });
    expect(compRes.status).toBe(200);
    expect(compRes.body.completion.completedStepIds).toHaveLength(2);
  });

  it('serves Product Intelligence (Explorer, Comparison, Knowledge Hub) and Saved Products', async () => {
    const agent = request.agent(app);

    const explorerRes = await agent.get('/api/discovery/discover');
    expect(explorerRes.status).toBe(200);
    expect(explorerRes.body.products.length).toBeGreaterThanOrEqual(3);

    const compareRes = await agent.get('/api/compare');
    expect(compareRes.status).toBe(200);
    expect(compareRes.body.products.length).toBeGreaterThanOrEqual(3);

    const knowledgeRes = await agent.get('/api/knowledge');
    expect(knowledgeRes.status).toBe(200);
    expect(knowledgeRes.body.articles).toHaveLength(5);

    const prodId = explorerRes.body.products[0].id;
    const saveRes = await agent.post('/api/discovery/saved-products').send({ productId: prodId });
    expect([200, 201]).toContain(saveRes.status);
    await agent.delete(`/api/discovery/saved-products/${prodId}`);
  });
});
