import twilio from "twilio";
import { createClient } from "@supabase/supabase-js";



function xmlResponse(xml: string) {
  return new Response(xml, {
    status: 200,
    headers: { "Content-Type": "text/xml" },
  });
}

export async function POST(request: Request) {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const webhookUrl = process.env.TWILIO_WEBHOOK_URL;

  const signature =
    request.headers.get("X-Twilio-Signature") || "";

  if (!authToken || !webhookUrl) {
    return new Response("Service unavailable", {
      status: 503,
    });
  }

  const body = await request.text();
  const params = Object.fromEntries(
    new URLSearchParams(body)
  );

  const isValid = twilio.validateRequest(
    authToken,
    signature,
    webhookUrl,
    params
  );

  if (!isValid) {
    return new Response("Forbidden", {
      status: 403,
    });
  }

  const callSid = params.CallSid;

  if (!callSid) {
    return new Response("Missing CallSid", {
      status: 400,
    });
  }

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const eventKey = `incoming-voice:${callSid}`;

    const response = new twilio.twiml.VoiceResponse();

    response.say(
      "Welcome to the Neighborhood Real Estate Platform."
    );

    response.say(
      "Thank you for calling our property assistance service."
    );

    response.hangup();

    const xml = response.toString();

    const { data, error } = await supabase
      .from("processed_webhooks")
      .upsert(
        {
          event_key: eventKey,
          response_xml: xml,
        },
        {
          onConflict: "event_key",
          ignoreDuplicates: true,
        }
      )
      .select("event_key");

    if (error) throw error;

    if (!data?.length) {
      const { data: existing, error: readError } =
        await supabase
          .from("processed_webhooks")
          .select("response_xml")
          .eq("event_key", eventKey)
          .single();

      if (readError || !existing) {
        throw new Error("Cached response unavailable");
      }

      console.log("Duplicate webhook detected");

      return xmlResponse(existing.response_xml);
    }

    const caller = params.From || "";

    const maskedCaller = /^\+?\d{7,15}$/.test(caller)
      ? "***-***-" + caller.slice(-4)
      : "[REDACTED]";

    console.log("Incoming call processed", {
      caller: maskedCaller,
      transcript: "[REDACTED]",
    });

    return xmlResponse(xml);

  } catch {
    console.error("Voice webhook processing failed");

    const fallback = new twilio.twiml.VoiceResponse();

    fallback.say(
      "Our real estate assistant is temporarily unavailable. Please try again later."
    );

    fallback.hangup();

    return xmlResponse(fallback.toString());
  }
}