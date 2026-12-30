import { GoogleGenAI } from '@google/genai';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';

const genAI = env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
  : null;

async function getGroundedGymContext(userId?: string) {
  const [services, trainers, bookings] = await Promise.all([
    prisma.gymService.findMany({
      where: { isActive: true },
      select: { id: true, title: true, category: true, price: true, description: true },
      take: 25,
    }),
    prisma.trainer.findMany({
      where: { isActive: true },
      select: { id: true, name: true, specialty: true, hourlyRate: true, experienceYears: true },
      take: 15,
    }),
    userId
      ? prisma.booking.findMany({
          where: { userId },
          include: { trainer: { select: { name: true } } },
          orderBy: { startTime: 'desc' },
          take: 5,
        })
      : Promise.resolve([]),
  ]);

  return {
    services: services.map((s) => ({
      id: s.id,
      title: s.title,
      category: s.category,
      price: Number(s.price),
      description: s.description,
    })),
    trainers: trainers.map((t) => ({
      id: t.id,
      name: t.name,
      specialty: t.specialty,
      hourlyRate: Number(t.hourlyRate),
      experienceYears: t.experienceYears,
    })),
    recentBookings: bookings.map((b) => ({
      sessionType: b.sessionType,
      trainerName: b.trainer.name,
      startTime: b.startTime.toISOString(),
      status: b.status,
    })),
  };
}

export async function generateChatReply(
  userId: string | undefined,
  message: string,
  history: Array<{ sender: 'user' | 'bot'; text: string }> = []
) {
  const context = await getGroundedGymContext(userId);

  if (!genAI) {
    const lower = message.toLowerCase();
    let reply = `Welcome to VGym! We currently offer ${context.services.length} equipment/service options and ${context.trainers.length} certified trainers.`;

    if (lower.includes('trainer') || lower.includes('coach')) {
      const names = context.trainers
        .slice(0, 3)
        .map((t) => `${t.name} (${t.specialty}, ₹${t.hourlyRate}/hr)`)
        .join(', ');
      reply = names
        ? `Our active trainers include: ${names}. You can schedule a session on the Booking Calendar!`
        : 'You can browse our trainers and book sessions on the Booking Calendar.';
    } else if (lower.includes('equipment') || lower.includes('service') || lower.includes('price')) {
      const list = context.services
        .slice(0, 4)
        .map((s) => `${s.title} (₹${s.price})`)
        .join(', ');
      reply = list
        ? `Popular VGym equipment & services: ${list}. Visit Services to view full details.`
        : 'Visit our Services page to explore all available equipment.';
    }

    return {
      reply,
      model: 'local-grounded-fallback',
      quickReplies: [
        { text: 'Show Equipment & Prices', action: 'equipment' },
        { text: 'Available Trainers', action: 'trainers' },
        { text: 'Book a Session', action: 'book_class' },
      ],
    };
  }

  const systemPrompt = `You are VGym Assistant, a helpful, concise fitness & gym management assistant.
Only recommend services, prices (in ₹), and trainers present in the live catalog below. Do not invent prices or trainers.
Live Catalog:
Services: ${JSON.stringify(context.services)}
Trainers: ${JSON.stringify(context.trainers)}
User Recent Bookings: ${JSON.stringify(context.recentBookings)}`;

  const conversationText = history
    .slice(-8)
    .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
    .join('\n');

  const response = await genAI.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: `${systemPrompt}\n\nConversation:\n${conversationText}\nUser: ${message}\nAssistant:`,
  });

  return {
    reply: response.text?.trim() || 'How can I help with your VGym workout today?',
    model: env.GEMINI_MODEL,
    quickReplies: [
      { text: 'Show Equipment & Prices', action: 'equipment' },
      { text: 'Available Trainers', action: 'trainers' },
      { text: 'Book a Session', action: 'book_class' },
    ],
  };
}

export async function generateFitnessRecommendations(
  userId: string | undefined,
  input: { score: number; goal?: string; experienceLevel?: string }
) {
  const context = await getGroundedGymContext(userId);

  if (!genAI) {
    return {
      summary: `Based on your ${input.score}% fitness quiz score, focus on balanced strength and cardio sessions 3–4 days per week.`,
      workoutPlan: [
        'Day 1: Full-Body Strength (Dumbbell & Barbell fundamentals)',
        'Day 2: Cardio & Conditioning (25 min Treadmill intervals)',
        'Day 3: Active Recovery & Core Stability',
      ],
      recommendedServices: context.services.slice(0, 3),
      recommendedTrainers: context.trainers.slice(0, 2),
      model: 'local-grounded-fallback',
    };
  }

  const prompt = `You are a certified VGym fitness coach.
A user scored ${input.score}% on the VGym Fitness Assessment Quiz (Goal: ${input.goal || 'General Fitness'}, Experience: ${input.experienceLevel || 'Intermediate'}).
Using ONLY the live catalog below, return valid JSON with keys:
- "summary": string (2-3 sentences)
- "workoutPlan": string[] (3-4 concise weekly bullet items)
- "recommendedServiceIds": string[] (up to 3 IDs from Services)
- "recommendedTrainerIds": string[] (up to 2 IDs from Trainers)

Services: ${JSON.stringify(context.services)}
Trainers: ${JSON.stringify(context.trainers)}`;

  const response = await genAI.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: prompt,
    config: { responseMimeType: 'application/json' },
  });

  try {
    const parsed = JSON.parse(response.text || '{}');
    const svcIds = new Set<string>(parsed.recommendedServiceIds || []);
    const trIds = new Set<string>(parsed.recommendedTrainerIds || []);

    return {
      summary: parsed.summary || 'Personalized VGym plan ready.',
      workoutPlan: Array.isArray(parsed.workoutPlan) ? parsed.workoutPlan : [],
      recommendedServices: context.services.filter((s) => svcIds.has(s.id)).slice(0, 3),
      recommendedTrainers: context.trainers.filter((t) => trIds.has(t.id)).slice(0, 2),
      model: env.GEMINI_MODEL,
    };
  } catch {
    return {
      summary: response.text || 'Personalized VGym plan ready.',
      workoutPlan: [],
      recommendedServices: context.services.slice(0, 3),
      recommendedTrainers: context.trainers.slice(0, 2),
      model: env.GEMINI_MODEL,
    };
  }
}
