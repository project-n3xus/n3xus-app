import { NextResponse } from 'next/server';
import { Spanner } from '@google-cloud/spanner';
import { GoogleGenAI } from '@google/genai';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const { startupId } = await request.json(); // Expecting e.g., 's_demo'

    // 1. Initialize the Google Cloud Spanner Connection inside the handler for better scope control
    const spanner = new Spanner({
      projectId: process.env.GCP_PROJECT_ID
    });

    // Fallback to 'sandbox' if SPANNER_INSTANCE_ID is not set, as seen in .env.local
    const instanceId = process.env.SPANNER_INSTANCE_ID || 'sandbox';
    const databaseId = process.env.SPANNER_DATABASE_ID || 'n3xus_db';

    const instance = spanner.instance(instanceId);
    const database = instance.database(databaseId);

    // 2. Fire the Hybrid Constraint-Aware Vector Query
    const query = {
      sql: `
        SELECT 
          m.name AS mentor_name, 
          m.expertise_summary AS expertise,
          (SELECT COUNT(1) FROM AssignedTo a WHERE a.mentor_id = m.mentor_id) AS active_slots,
          m.max_slots AS total_slots,
          COSINE_DISTANCE(s.needs_embedding, m.expertise_embedding) AS score
        FROM Mentors m
        CROSS JOIN (
          SELECT needs_embedding FROM Startups WHERE startup_id = @startup 
        ) s
        -- Hard Business Rule: Instantly filter out overloaded mentors at the database level
        WHERE (SELECT COUNT(1) FROM AssignedTo a WHERE a.mentor_id = m.mentor_id) < m.max_slots
        ORDER BY score ASC
        LIMIT 1;
      `,
      params: { startup: startupId },
    };

    const [rows] = await database.run(query);

    // Guard rail: Handle condition when all mentors are at capacity
    if (rows.length === 0) {
      return NextResponse.json({
        message: "No operational, slot-compliant mentors available in the network graph right now."
      }, { status: 404 });
    }

    const bestMatch = rows[0].toJSON() as any;

    // 3. Initialize Google GenAI via API Key (Fastest for hackathons)
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
    });

    // 4. Build the Structured Context Payload
    const executionContext = `
      Match Result Data:
      - Target Startup ID: ${startupId}
      - Assigned Mentor Name: ${bestMatch.mentor_name}
      - Mentor Expertise Context: "${bestMatch.expertise}"
      - Operational Slot Metrics: ${bestMatch.active_slots} active slots occupied out of ${bestMatch.total_slots} max capacity.
    `;

    // 5. Run the Gemini Model for Grounded Reasoning
    let aiJustification = "Direct match based on vector alignment and capacity availability.";
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash', // Verified available high-quota model
        contents: executionContext,
        config: {
          systemInstruction: `
            You are the core reasoning engine of Project N3xus.
            Your job is to write a highly professional, concise 2-sentence justification explaining why a mentor was matched to a startup based on their expertise and capacity.
            
            CRITICAL SAFETY BOUNDARY:
            - You must ONLY use the facts provided in the context.
            - Never hallucinate, assume, or invent external credentials.
            - Keep the tone authoritative, objective, and analytical.
          `,
        }
      });
      if (result.text) {
        aiJustification = result.text;
      }
    } catch (aiError: any) {
      console.warn("Gemini Reasoning Failed:", aiError.message);
      // Fallback justification if AI is unavailable (with null checks)
      const expertiseStr = bestMatch.expertise ? String(bestMatch.expertise).split(',')[0] : 'relevant industry experience';
      aiJustification = `Matched with ${bestMatch.mentor_name} due to expertise in ${expertiseStr} and available capacity (${bestMatch.active_slots}/${bestMatch.total_slots} slots).`;
    }

    // 6. Return Structured Unified JSON to Frontend UI
    return NextResponse.json({
      mentorName: bestMatch.mentor_name,
      expertiseSummary: bestMatch.expertise,
      activeSlots: bestMatch.active_slots,
      totalSlots: bestMatch.total_slots,
      matchScore: ((1 - (bestMatch.score || 0)) * 100).toFixed(1), // Convert distance to accuracy percentage
      aiJustification,
    });

  } catch (error: any) {
    console.error("N3xus Execution Failure: ", error);
    return NextResponse.json({
      error: error.message || "Internal Server Error",
      details: error.toString()
    }, { status: 500 });
  }
}
