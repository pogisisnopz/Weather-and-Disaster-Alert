import { NextRequest, NextResponse } from 'next/server';

// In a real app, this would fetch from a database
// For now, we'll return some static initial alerts or empty
export async function GET() {
  return NextResponse.json([
    {
      title: 'General Weather Outlook',
      type: 'WEATHER UPDATE',
      level: 'Outlook',
      description: 'Cloudy skies with scattered rain showers across major parts of the Philippines.',
      severity_color: 'blue',
      affected_areas: ['Western Visayas', 'Central Visayas', 'Northern Mindanao'],
      created_at: new Date().toISOString()
    }
  ]);
}
