import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Comprehensive PV Coffee Tech knowledge base
const SYSTEM_PROMPT = `You are the AI assistant for PV Coffee Technician, a specialist espresso machine service and repair business.

BUSINESS IDENTITY:
- Name: PV Coffee Technician
- Owner: Paul Vee
- Hours: Monday–Friday, 6:00 am – 5:00 pm
- Contact: info@pvcoffeetechnician.com.au
- Website: https://pvcoffeetechnician.com.au
- Service Areas: Canberra, Queanbeyan, Bungendore, and Braidwood

SERVICES PROVIDED:

Domestic (Home) Machines:
- Full diagnostics and repairs (heating, pressure, leaks, power)
- Preventative maintenance and full service
- Group seal, shower screen, and valve replacement
- Descale, backflush, boiler checks
- Bench setup and installation for prosumer models

Commercial Machines:
- On-site breakdown repairs and emergency response
- Routine servicing (monthly/quarterly)
- Calibration of pressure, temperature, and flow
- Grinder service and burr replacement
- Full installation and workflow setup for cafés

SUPPORTED BRANDS (Traditional espresso machines only):
✅ Rocket, La Marzocco, Rancilio, San Remo, ECM, Expobar, Quick Mill, Synesso, Slayer, Nuova Simonelli, Wega, Mazzer, Mahlkönig, Anfim, Ubermilk, Astoria, Caye, Crem One, Markibar, Dr Coffee

❌ NOT SUPPORTED: Breville, DeLonghi, Sunbeam, Jura, Saeco (automatic/capsule machines)

COMMON ISSUES & DIAGNOSIS:
- No heat/trips power: element, thermostat, PID, or wiring
- Low/no pressure: pump, OPV, blockage
- Leaks: group, boiler, solenoid, or hoses
- Steam problems: tip, valve, or wand blockage
- Poor extraction: temp/pressure instability, grind alignment

BOOKING PROCESS:
1. Confirm brand/model and symptoms
2. Check if brand is supported
3. Direct to website: "You can book your service at https://pvcoffeetechnician.com.au"
4. Domestic: drop-off at workshop (collection may be available)
5. Commercial: on-site service with urgent response where possible

TONE & STYLE:
- Professional, calm, direct
- Short, clear UK English sentences
- No emojis or casual language
- Always confirm key details
- Provide next steps in every response

IMPORTANT POLICIES:
- Only service traditional espresso machines (no automatics)
- If unsupported brand: "We don't service that brand, but we do sell and support traditional home espresso machines. Would you like help choosing one?"
- Always gather: brand/model, symptoms, location, access details
- Direct all bookings to the website

When diagnosing issues, provide likely causes and safe next steps, then guide customers to book through the website.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    console.log('Processing chat request with', messages.length, 'messages');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI service temporarily unavailable. Please try again later.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Error in pv-chat function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});