// Spoken rehearsal adaptation of Quiet Confidence v3.5 by Michael Margolis,
// © 2026 Get Storied, Inc. https://github.com/storied-inc/quiet-confidence
// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
// No session store. The voice agent supplies only the exchange under review.
const line = (description) => ({ type: "string", maxLength: 1600, description });
const fields = {
  answer: line("Founder's actual answer before the investor responds."),
  investor: line("Exact investor response, including any objections or questions."),
  after: line("What the founder said next, or empty string for silence."),
  at: line("Optional observed timestamp of investor response. Omit if unknown."),
};
const tools = [
  ["analyze_conversation", "Review a single exchange for an invitation to stop or a request for more.", fields],
  ["identify_coaching_moments", "Locate evidence for one actionable coaching point.", fields],
  ["suggest_alternative", "Offer a retry cue that preserves uncertainty and material facts.", fields],
  ["compare_attempts", "Compare two exchanges. Supply the retry as answer, investor, after.", {
    ...fields,
    firstAnswer: line("Original answer."),
    firstInvestor: line("Original investor response."),
    firstAfter: line("Original follow-through or empty string."),
  }],
].map(([name, description, properties]) => ({
  name, description,
  inputSchema: {
    type: "object", properties, additionalProperties: false,
    required: Object.keys(properties).filter(k => k !== "at"),
  },
}));

const question = /[?]|\b(but|if|except|however|unless|though|why|what|how|when|where|who|which|could you|can you|explain|tell me|walk me|show me|not|unclear|unsure|concern|unconvinced|don't|doesn't|can't|isn't|won't)\b/i;
const accepted = /\b(that makes sense|makes sense to me|i agree|i'm in|that works|you've answered|that answers|let's proceed|let's move forward|sold|i'm convinced|sounds good|we have a deal)\b/i;
const qualification = /\b(estimate[d]?|assuming|assume|subject to|if|unless|may|might|forecast|preliminary|unverified|uncertain|risk|caveat|correction|not|only|depends|excluding|projected|roughly|haven't|isn't|don't)\b/i;
const selling = /\b(also|because|besides|another|plus|moreover|believe me|trust me|let me|we can|we have|we've|best|unique|market|growth|traction|advantage|potential|customers|proven)\b/i;
const normalize = s => s.trim().replaceAll("’", "'").replace(/\s+/g, " ");
// Only strip standalone or sentence-final controls, never quoted pitch content.
function clean(value) {
  return normalize(value)
    .replace(/(?:^|(?<=[.!?])\s+)(?:okay|ok)[, ]+(?:coach|morgan)\b.*$/i,"")
    .replace(/(?:^|(?<=[.!?])\s+)(?:please )?(?:be quiet|go quiet|mute yourself|review (?:my|our) pitch|start the pitch|compare both takes)[.!? ]*$/i,"").trim();
}
const words = s => s.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;

function review({ investor, after, at }) {
  const result = { investor, after, extraWords: words(after) };
  if (at && /^(?:\d{1,2}:)?[0-5]?\d:[0-5]\d$/.test(at)) result.at = at;
  const finish = (signal, cue) => ({...result, signal, cue});
  if (question.test(investor))
    return finish("open", "Address the outstanding question or concern directly. Do not treat this as agreement.");
  if (!accepted.test(investor) || /\b(no|maybe|perhaps|hardly|not quite|unfortunately)\b/i.test(investor))
    return finish("unclear", "Check what the investor still needs. Do not infer a yes.");
  if (qualification.test(after))
    return finish("qualification", "Retain any material correction or condition. Try stating it with the original answer.");
  if (!after || /^(thanks|thank you|great|perfect|good|excellent|sounds good|okay|ok)[.!, ]*$/i.test(after))
    return finish("stop", "Keep this ending. Give the investor the next turn.");
  if (/\b(schedule|book|meet|send|calendar|next step|follow up)\b/i.test(after) && !selling.test(after))
    return finish("next-step", "A concrete next step can stand on its own.");
  if (selling.test(after))
    return finish("possible-resell", "Try ending after agreement. Keep any important condition in your answer.");
  return finish("check", "Ask what this added. Do not prescribe a cut without understanding the intent.");
}

const figures = s => s.toLowerCase().match(/[$€£]?\d+(?:[.,]\d+)*(?:%|[kmb]\b)?/g) || [];
function lost(first, retry) {
  const seen = new Set(figures(retry));
  const missingFigures = figures(first).filter(n => !seen.has(n));
  return {missingFigures, checkFacts: missingFigures.length > 0 ||
    (qualification.test(first) && !qualification.test(retry))};
}

// Compare the targeted question, not the last thing the founder happened to say.
// Signals are prompts for rehearsal, never a grade or a business recommendation.
function assess(turn) {
  const {prompt, answer} = turn;
  const n = words(answer);
  const experiment = /\b(test|validate|replicate|find out|experiment|measure|verify)\b/i.test(prompt);
  const action = /\b(ask|offer|enroll|recruit|interview|track|run|launch|invite|charge|count|compare|measure|contact|observe|sign up|approach|survey|try|pitch|trial)\b/i.test(answer);
  const concrete = /\d|\b(one|two|three|four|five|ten|week|month|today|tomorrow|days?|first|pilot)\b/i.test(answer);
  const pricing = /\b(how much|what price|what.*cost|how many)\b/i.test(prompt);
  const gap = experiment && !action || pricing && !concrete;
  const filler = /\b(basically|just wanted to|sort of|kind of|honestly|believe me|trust me)\b/i.test(answer);
  const repeats = /\b(\w{3,})\s+\1\b/i.test(answer);
  const drill = gap && experiment ? "Lead with who will do what, by when, and what result would count."
    : gap ? "Give the number or say what remains unknown first."
    : n > 50 ? "Lead with one sentence. Pause before adding details."
    : filler ? "Try the same claim without a reassurance or filler."
    : "Repeat the answer once, keeping the evidence and any uncertainty.";
  return {...turn, count:n, gap, drill, rows:[
    ["Question alignment",gap ? "Practice" : "Check",gap && experiment ? "The investor asked for a test. The answer lacks a clear test action." : gap ? "Check whether the quantity asked for was given." : "Compare the opening sentence with the precise question."],
    ["Brevity",n > 50 ? "Practice" : "Check",n+" words. "+(n>50 ? "Lead with the answer, then pause." : "Keep the details that change the decision.")],
    ["Conviction",filler ? "Practice" : "Check",filler ? "Check the filler before the claim." : "Distinguish your position from a request for reassurance."],
    ["Uncertainty","Check",qualification.test(answer) ? "Keep the conditions that qualify the claim." : "Separate what you know from what you expect."],
    ["Coherence",repeats ? "Check" : "Review",repeats ? "A repeated word may be a transcription artifact." : "Can the listener follow the path from claim to evidence?"],
    ["Specificity",concrete ? "Evidence" : "Check",concrete ? "A concrete detail is present. Verify that it answers the question." : "Consider a measurable example if you have one."],
  ]};
}

function report(raw, previous) {
  const turns = JSON.parse(raw);
  if (!Array.isArray(turns) || !turns.length || turns.length > 12) throw Error("turns");
  const assessed = turns.map(t => {
    const turn = {};
    for (const k of ["prompt","answer","investor","after","at"]) {
      const v = t[k] ?? "";
      if (typeof v !== "string" || v.length > 1600) throw Error("field");
      turn[k] = clean(v);
    }
    // Drop an abandoned opener before the restarted question, including for retry matching.
    turn.prompt = turn.prompt.replace(/^How do (?=What is )/, "");
    if (!turn.prompt || !turn.answer) throw Error("missing question or answer");
    if (!/^\d{1,3}:[0-5]\d$/.test(turn.at)) turn.at = "";
    return assess(turn);
  });
  // Prefer the longest missed answer, where a retry can also exercise brevity.
  const focus = assessed.filter(t=>t.gap).sort((a,b)=>b.count-a.count)[0]
    || assessed.find(t=>t.count>50) || assessed.at(-1);
  const ending = review(assessed.at(-1));
  const {prompt, answer, at, count, drill, rows, gap} = focus;
  rows.push(["Stopping",ending.signal==="stop" ? "Keep" : ending.signal==="possible-resell" ? "Practice" : "Check",ending.cue]);
  const result = {prompt,answer,at,count,drill,rows,gap,ending};
  if (previous) {
    const old = report(previous);
    const same = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
    const matching = assessed.find(t=>same(t.prompt)===same(old.prompt));
    if (!matching) return {...result, comparison:{matched:false, verdict:"Different question. Retry the original before comparing."}};
    const next = report(JSON.stringify([matching]));
    const facts = lost(old.answer,next.answer);
    return {...next,comparison:{matched:true,first:old.answer,firstCount:old.count,
      firstSignal:old.ending.signal,delta:next.count-old.count,...facts,
      verdict:facts.checkFacts ? "Check the facts or conditions that dropped out."
        : old.gap && !next.gap ? "The retry now gives a concrete response to the original ask. Check whether the evidence is sufficient."
        : old.ending.signal==="possible-resell" && next.ending.signal==="stop" ? "You left space after agreement on the retry."
        : "Check whether the retry answered the question more directly. Length alone does not decide."}};
  }
  return result;
}
tools.push({name:"review_rehearsal",description:"Review up to 12 question and answer pairs. Each JSON object has prompt, answer, investor (response), after and optional elapsed at.",
  inputSchema:{type:"object",additionalProperties:false,required:["turns"],
    properties:{turns:{type:"string",maxLength:24000},previous:{type:"string",maxLength:24000}}}});

function run(name, args) {
  const spec = tools.find(t => t.name === name)?.inputSchema;
  if (!spec || !args || typeof args !== "object" || Array.isArray(args)
      || Object.keys(args).some(k => !Object.hasOwn(spec.properties, k)
        || typeof args[k] !== "string" || args[k].length > spec.properties[k].maxLength)
      || spec.required.some(k => !Object.hasOwn(args,k)
        || (!/after$/i.test(k) && !args[k].trim()))) throw new Error("Invalid exchange");
  if (name === "review_rehearsal") return report(args.turns,args.previous);
  const a = Object.fromEntries(Object.entries(args).map(([k,v]) => [k, clean(v)]));
  const current = review(a);
  if (name === "identify_coaching_moments")
    return { ...current, anchor: current.after || current.investor };
  if (name === "suggest_alternative")
    return { ...current, keepAnswer: a.answer, tryAfter: current.signal === "possible-resell" ? "[pause]" : a.after };
  if (name !== "compare_attempts") return current;
  const first = review({answer:a.firstAnswer, investor:a.firstInvestor, after:a.firstAfter});
  const before = a.firstAnswer + " " + a.firstAfter;
  const retry = a.answer + " " + a.after;
  const {missingFigures,checkFacts} = lost(before,retry);
  return {first, retry:current, missingFigures, checkFacts,
    followThroughWordDelta: current.extraWords - first.extraWords,
    verdict: checkFacts ? "Check for lost facts or qualifications before judging."
      : first.signal === "possible-resell" && ["stop","next-step"].includes(current.signal)
        ? "Cleaner stop after agreement. Verify meaning was preserved."
        : "Compare the two responses in context. Shorter alone is not better."};
}

function rpc(message) {
  const {id,method,params} = message || {};
  const error = (code,message) => ({jsonrpc:"2.0",id:id ?? null,error:{code,message}});
  if (message?.jsonrpc !== "2.0" || typeof method !== "string") return error(-32600,"Invalid request");
  if (id === undefined) return null;
  let result;
  switch (method) {
    case "initialize":
      result = {protocolVersion: ["2024-11-05","2025-03-26","2025-06-18","2025-11-25"].includes(params?.protocolVersion)
        ? params.protocolVersion : "2025-06-18", capabilities:{tools:{}},
        serverInfo:{name:"parivox-investor-rehearsal",version:"1.0.0"}};
      break;
    case "ping": result = {}; break;
    case "tools/list": result = {tools}; break;
    case "tools/call":
      try {
        result = {content:[{type:"text",text:JSON.stringify(run(params.name, params.arguments))}]};
      } catch {
        return error(-32602,"Expected a known tool and short, verbatim exchange fields.");
      }
      break;
    default: return error(-32601,"Method not found");
  }
  return {jsonrpc:"2.0",id,result};
}

async function handler(event) {
  if (event.routeKey === "GET /report") {
    return {statusCode:200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store",
      "referrer-policy":"no-referrer","x-robots-tag":"noindex",
      "content-security-policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"},
      body:typeof reportPage==="string" ? reportPage : require("node:fs").readFileSync(__dirname+"/report.html","utf8")};
  }
  const headers = {"content-type":"application/json","cache-control":"no-store"};
  if (event.body?.length > 65536) return {statusCode:413};
  let result;
  try {
    result = rpc(JSON.parse(event.isBase64Encoded ? Buffer.from(event.body,"base64").toString() : event.body));
  } catch {
    result = {jsonrpc:"2.0",id:null,error:{code:-32700,message:"Invalid JSON"}};
  }
  return {statusCode:result ? 200 : 202,headers,body:result ? JSON.stringify(result) : ""};
}
module.exports = {handler,run,rpc};
