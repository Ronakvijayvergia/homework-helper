import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { jwt, sign } from 'hono/jwt';
import { v4 as uuidv4 } from 'uuid';
import { eq, desc } from 'drizzle-orm';
import { db } from './db';
import { users, homeworkSolutions } from './db/schema';

const app = new Hono();

const JWT_SECRET = process.env.JWT_SECRET ?? 'homework-helper-secret-key-change-in-production';
const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY ?? '';
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent';

const SOLVE_PROMPT = `Complete this assignment by writing the correct answer in pen, and show all work for all problems.
Write directly on the worksheet/paper in a natural handwriting style.
Make sure all answers are clearly visible and all work is shown step by step.
The handwriting should look like a student completed it neatly in blue or black pen.`;

// Enable CORS
app.use('*', cors());

// Health check
app.get('/', (c) => c.json({ status: 'ok', message: 'Homework Helper API' }));

// Auth routes (no JWT required)
app.post('/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Check if user exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (existingUser) {
      return c.json({ error: 'Email already registered' }, 400);
    }

    // Hash password using Bun's built-in
    const passwordHash = await Bun.password.hash(password);

    // Create user
    const userId = uuidv4();
    await db.insert(users).values({
      id: userId,
      email: email.toLowerCase(),
      passwordHash,
      name: name ?? null,
    });

    // Generate token using Hono's JWT
    const token = await sign(
      { userId, email: email.toLowerCase(), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 },
      JWT_SECRET,
      'HS256'
    );

    return c.json({
      token,
      user: { id: userId, email: email.toLowerCase(), name: name ?? null },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Failed to create account' }, 500);
  }
});

app.post('/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Find user
    const user = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    // Verify password using Bun's built-in
    const isValid = await Bun.password.verify(password, user.passwordHash);
    if (!isValid) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }

    // Generate token using Hono's JWT
    const token = await sign(
      { userId: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 },
      JWT_SECRET,
      'HS256'
    );

    return c.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Failed to login' }, 500);
  }
});

// Protected routes - require JWT
const protectedApp = new Hono();

protectedApp.use('*', jwt({ secret: JWT_SECRET, alg: 'HS256' }));

// Get current user
protectedApp.get('/me', async (c) => {
  const payload = c.get('jwtPayload');
  const user = await db.query.users.findFirst({
    where: eq(users.id, payload.userId),
  });

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json({ id: user.id, email: user.email, name: user.name });
});

// Get homework history
protectedApp.get('/homework', async (c) => {
  const payload = c.get('jwtPayload');

  const solutions = await db.query.homeworkSolutions.findMany({
    where: eq(homeworkSolutions.userId, payload.userId),
    orderBy: [desc(homeworkSolutions.createdAt)],
  });

  return c.json(solutions);
});

// Get single homework solution
protectedApp.get('/homework/:id', async (c) => {
  const payload = c.get('jwtPayload');
  const { id } = c.req.param();

  const solution = await db.query.homeworkSolutions.findFirst({
    where: eq(homeworkSolutions.id, id),
  });

  if (!solution || solution.userId !== payload.userId) {
    return c.json({ error: 'Not found' }, 404);
  }

  return c.json(solution);
});

// Solve homework - accepts base64 image, calls AI, saves result
protectedApp.post('/homework/solve', async (c) => {
  const payload = c.get('jwtPayload');

  try {
    const { imageBase64, mimeType = 'image/jpeg' } = await c.req.json();

    if (!imageBase64) {
      return c.json({ error: 'Image data is required' }, 400);
    }

    if (!GOOGLE_API_KEY) {
      return c.json({ error: 'API key not configured' }, 500);
    }

    // Create homework record
    const homeworkId = uuidv4();
    const originalImageUrl = `data:${mimeType};base64,${imageBase64}`;

    await db.insert(homeworkSolutions).values({
      id: homeworkId,
      userId: payload.userId,
      originalImageUrl,
      status: 'processing',
    });

    // Call AI API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'x-goog-api-key': GOOGLE_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: SOLVE_PROMPT },
            { inlineData: { mimeType, data: imageBase64 } },
          ],
        }],
        generationConfig: {
          responseModalities: ['Image'],
          imageConfig: {
            aspectRatio: '3:4',
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API Error:', errorText);

      await db.update(homeworkSolutions)
        .set({ status: 'failed', errorMessage: `API error: ${response.status}` })
        .where(eq(homeworkSolutions.id, homeworkId));

      return c.json({ error: 'Failed to process homework' }, 500);
    }

    const data = await response.json();
    const imagePart = data.candidates?.[0]?.content?.parts?.find(
      (p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData
    );

    if (!imagePart?.inlineData?.data) {
      await db.update(homeworkSolutions)
        .set({ status: 'failed', errorMessage: 'No image generated' })
        .where(eq(homeworkSolutions.id, homeworkId));

      return c.json({ error: 'Failed to generate solution' }, 500);
    }

    // Save result
    const solvedImageUrl = `data:image/png;base64,${imagePart.inlineData.data}`;

    await db.update(homeworkSolutions)
      .set({
        status: 'completed',
        solvedImageUrl,
        completedAt: new Date(),
      })
      .where(eq(homeworkSolutions.id, homeworkId));

    // Return the result
    const solution = await db.query.homeworkSolutions.findFirst({
      where: eq(homeworkSolutions.id, homeworkId),
    });

    return c.json(solution);
  } catch (error) {
    console.error('Solve homework error:', error);
    return c.json({ error: 'Failed to solve homework' }, 500);
  }
});

// Delete homework
protectedApp.delete('/homework/:id', async (c) => {
  const payload = c.get('jwtPayload');
  const { id } = c.req.param();

  const solution = await db.query.homeworkSolutions.findFirst({
    where: eq(homeworkSolutions.id, id),
  });

  if (!solution || solution.userId !== payload.userId) {
    return c.json({ error: 'Not found' }, 404);
  }

  await db.delete(homeworkSolutions).where(eq(homeworkSolutions.id, id));

  return c.json({ success: true });
});

// Mount protected routes
app.route('/api', protectedApp);

const port = parseInt(process.env.PORT ?? '3000');
console.log(`Server running on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
