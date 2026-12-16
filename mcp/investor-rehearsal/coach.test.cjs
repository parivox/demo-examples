const {test} = require("node:test");
const assert = require("node:assert/strict");
const {run,handler,rpc} = require("./coach.cjs");
const first = {answer:"We need $50k for a pilot.",investor:"That makes sense.",after:"We also have a unique advantage."};
const retry = {...first, after:""};
const compare = second => run("compare_attempts", {
  firstAnswer:first.answer,firstInvestor:first.investor,firstAfter:first.after,...second,
});
test("solo: coach points to the actual turn, then compares the retry",()=>{
  const cue = run("identify_coaching_moments",{...first,at:"01:12"});
  assert.equal(cue.anchor,first.after);
  assert.equal(cue.at,"01:12");
  assert.equal(cue.signal,"possible-resell");
  assert.equal(run("suggest_alternative",first).tryAfter,"[pause]");
  assert.equal(compare(retry).followThroughWordDelta,-6);
  assert.match(compare(retry).verdict,/Cleaner stop/);
});
test("partner: never equate a question or ambiguous response with a yes",()=>{
  for(const [investor,signal] of [["Sounds good, but why now?","open"],["That makes sense if you can prove demand.","open"],["Hmm.","unclear"],["That doesn't make sense.","open"]]){
    assert.equal(run("analyze_conversation",{...first,investor}).signal,signal);
  }
  assert.equal(run("analyze_conversation",{...retry,after:"I will send the plan."}).signal,"next-step");
  assert.equal(run("analyze_conversation",retry).signal,"stop");
});
test("preserve material caveats and flag lost figures",()=>{
  const a = {...first,after:"We also have a preliminary estimate."};
  assert.equal(run("suggest_alternative",a).tryAfter,a.after);
  assert.equal(compare({...retry,answer:"We need a pilot."}).checkFacts,true);
  assert.equal(run("compare_attempts",{firstAnswer:"We may need $50k.",firstInvestor:first.investor,firstAfter:"",...retry}).checkFacts,true);
});
test("stateless HTTP contract, malformed input and bounded fields",async()=>{
  const call = async (method,params) => JSON.parse((await handler({body:JSON.stringify({jsonrpc:"2.0",method,id:0,params})})).body);
  assert.ok((await call("tools/list")).result.tools.some(t=>t.name==="review_rehearsal"));
  assert.equal((await call("initialize",{})).result.serverInfo.name,"parivox-investor-rehearsal");
  assert.equal(rpc({jsonrpc:"2.0",method:"notifications/initialized"}),null);
  assert.equal((await handler({body:"x".repeat(65537)})).statusCode,413);
  assert.equal(JSON.parse((await handler({body:"{"})).body).error.code,-32700);
  for (const args of [null,{}, {...first,answer:"x".repeat(1601)}, {...first,email:"unexpected"}]){
    assert.equal((await call("tools/call",{name:"analyze_conversation",arguments:args})).error.code,-32602);
  }
});
const validation = {prompt:"What is the cheapest way to test whether developers can replicate this?",
  answer:"They can use the free level and their customer needs a license.",at:"01:12",
  investor:"How will you test pricing?",after:""};
const end = {prompt:validation.investor, answer:"I will ask one customer to pay $49.",
  investor:"That makes sense.", after:"Be quiet. Okay Coach, review my pitch."};
const review = (turns,previous=[])=>run("review_rehearsal",{turns:JSON.stringify(turns),
  ...(previous.length ? {previous:JSON.stringify(previous)} : {})});
test("Dec 16 regression: preserve a clean stop and coach the earlier missed question",()=>{
  const r = review([validation,end]);
  assert.equal(r.ending.signal,"stop");
  assert.equal(r.prompt,validation.prompt);
  assert.equal(r.gap,true);
  assert.equal(r.at,"01:12");
  assert.equal(r.rows.length,7);
  assert.equal(run("identify_coaching_moments",endWithoutPrompt()).signal,"stop");
  function endWithoutPrompt(){return {answer:end.answer,investor:end.investor,after:"Be quiet."};}
});
test("strip a false start only from the question and keep the retry aligned",()=>{
  const original = {...validation, prompt:"How do "+validation.prompt};
  assert.equal(review([original]).prompt,validation.prompt);
  assert.equal(review([validation],[original]).comparison.matched,true);
  const valid = "How do other developers test demand?";
  assert.equal(review([{...validation,prompt:valid}]).prompt,valid);
});
test("compare the actual target, including cases where brevity loses meaning",()=>{
  const better = {...validation,answer:"I will recruit three developers and measure sales in two weeks."};
  assert.equal(review([better],[validation,end]).gap,false);
  assert.equal(review([end],[validation]).comparison.matched,false);
  assert.equal(review([better],[{...validation,answer:"We may spend $50k."}]).comparison.checkFacts,true);
  assert.equal(review([end],[{...end,answer:"I will ask one customer to pay $49k."}]).comparison.checkFacts,true);
  assert.throws(()=>review([{...end,answer:"Okay Coach, review my pitch."}]));
});
