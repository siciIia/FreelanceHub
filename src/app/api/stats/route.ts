import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const [freelancerCount, clientCount, bothCount, jobCount, portfolioCount, responseCount] = await Promise.all([
      db.user.count({ where: { role: 'freelancer' } }),
      db.user.count({ where: { role: 'client' } }),
      db.user.count({ where: { role: 'both' } }),
      db.job.count({ where: { status: 'open' } }),
      db.portfolio.count(),
      db.response.count(),
    ]);

    return NextResponse.json({
      freelancers: freelancerCount + bothCount,
      clients: clientCount + bothCount,
      jobs: jobCount,
      portfolios: portfolioCount,
      responses: responseCount,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}