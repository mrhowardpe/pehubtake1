const $=s=>document.querySelector(s), app=$("#app");
const COLORS=[{name:"Blue",hex:"#2563eb"},{name:"Red",hex:"#dc2626"},{name:"Green",hex:"#16a34a"},{name:"Orange",hex:"#f97316"},{name:"Yellow",hex:"#eab308"},{name:"Purple",hex:"#7e22ce"}];
const DB_NAME="mr-howards-pe-hub", STORE="data";
let db, currentPage="home", timerId=null, seconds=180, running=false, pickerPool=[], returnToRandomizerClassId=null;
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
function get(key){return new Promise(resolve=>{const r=db.transaction(STORE).objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result)})}
function put(key,val){return new Promise(resolve=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(val,key);tx.oncomplete=resolve})}
async function state(){return (await get("state"))||{classes:[],history:{},tournaments:[],teamColors:COLORS,teamNames:{}}}
async function save(s){await put("state",s)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function go(page){currentPage=page;render()}
function shell(title,body,hideHome=false){app.innerHTML=`<section class="panel"><p class="eyebrow">MR. HOWARD'S PE HUB</p><h2>${title}</h2>${body}</section>`}
async function render(){document.body.classList.toggle("name-picker-mode",currentPage==="picker");document.body.classList.toggle("randomizer-mode",currentPage==="groups");document.body.classList.toggle("scoreboard-mode",currentPage==="scoreboard");if(currentPage!=="scoreboard"){const teamsBtn=$("#savedTeamsTopBtn");if(teamsBtn)teamsBtn.hidden=true;}if(currentPage==="home"){app.innerHTML=`<section class="home-dashboard"><section class="tiles"><button class="tile tile-score" data-page="scoreboard"><span class="tile-icon">⏱</span><span class="tile-number">01 / GAME DAY</span><b>TIMER</b><small>Timer and scoreboard</small><span class="tile-arrow">↗</span></button><button class="tile tile-classes" data-page="classes"><span class="tile-icon">👥</span><span class="tile-number">02 / ROSTERS</span><b>CLASSES</b><small>Class lists and attendance</small><span class="tile-arrow">↗</span></button><button class="tile tile-groups" data-page="groups"><span class="tile-icon">🎲</span><span class="tile-number">03 / TEAM BUILDER</span><b>RANDOMIZER</b><small>Teams, colors and team names</small><span class="tile-arrow">↗</span></button><button class="tile tile-picker" data-page="picker"><span class="tile-icon">🎲</span><span class="tile-number">04 / PICK A PLAYER</span><b>Name Picker</b><small>Random student selection</small><span class="tile-arrow">↗</span></button><button class="tile tile-warmups" data-page="warmups"><span class="tile-icon">🔥</span><span class="tile-number">05 / GET MOVING</span><b>Warmup Center</b><small>Save and open Canva warmup slides</small><span class="tile-arrow">↗</span></button><button class="tile tile-tournaments" data-page="tournaments"><span class="tile-icon">🏆</span><span class="tile-number">06 / COMPETE</span><b>Tournaments</b><small>Round robin and brackets</small><span class="tile-arrow">↗</span></button></section><div class="home-footer"><span>MOVE • PLAY • COMPETE</span><span>MR. HOWARD'S PE HUB</span></div></section>`;app.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page));return}
if(currentPage==="scoreboard")return scoreboardEmbed();if(currentPage==="classes")return classesPage();if(currentPage==="groups")return groupsPage();if(currentPage==="picker")return pickerPage();if(currentPage==="warmups")return warmupsPage();if(currentPage==="tournaments")return tournamentsPage()}

function scoreboardEmbed(){
 app.innerHTML=`<iframe title="PE Scoreboard" src="./scoreboard/index.html" style="display:block;width:100%;height:100%;min-height:0;border:0;border-radius:0;background:#000"></iframe><section class="saved-teams-panel" id="savedTeamsPanel" hidden><div class="saved-teams-head"><strong>SAVED CLASS TEAMS</strong><button id="closeSavedTeams" aria-label="Close">×</button></div><div id="savedTeamsContent"></div></section>`;
 const toggle=$("#savedTeamsTopBtn"),panel=$("#savedTeamsPanel"),content=$("#savedTeamsContent");
 toggle.hidden=false; toggle.onclick=()=>{drawSavedTeams();panel.hidden=!panel.hidden};
 function drawSavedTeams(){let data=null;try{data=JSON.parse(localStorage.getItem("pehubSavedTeams")||"null")}catch(e){};if(!data||!Array.isArray(data.teams)||!data.teams.length){content.innerHTML='<p>No teams have been created yet. Make teams in RANDOMIZER first.</p>';return}content.innerHTML=`<p class="saved-teams-subtitle">${esc(data.className||"Class")} · ${data.teams.length} teams</p><div class="saved-teams-grid">${data.teams.map(t=>`<article class="saved-team-card" style="background:${esc(t.color||"#075bd6")}"><h3>${esc(t.name)}</h3><ul>${(t.members||[]).map(n=>`<li>${esc(n)}</li>`).join("")}</ul></article>`).join("")}</div>`}
 $("#closeSavedTeams").onclick=()=>panel.hidden=true;
}
function scoreboard(){shell("Scoreboard & Timer",`<div class="scoreboard"><div class="score-card" id="blueCard" style="background:#2878d0"><input id="blueName" value="BLUE" aria-label="Blue team name"><div class="score" id="blueScore">0</div><div class="score-controls"><button data-score="blue:-1">−</button><button data-score="blue:1">+</button></div></div><div class="score-card" id="redCard" style="background:#d94343"><input id="redName" value="RED" aria-label="Red team name"><div class="score" id="redScore">0</div><div class="score-controls"><button data-score="red:-1">−</button><button data-score="red:1">+</button></div></div></div><div class="panel"><div class="clock" id="clock">03:00</div><div class="row"><button class="primary" id="startTimer">Start</button><button class="secondary" id="resetTimer">Reset</button></div><label>Set time (minutes)</label><div class="row"><input id="minutes" type="number" min="0" max="180" value="3"><input id="extraSeconds" type="number" min="0" max="59" value="0"></div><div class="row"><button class="secondary preset" data-min="0.5">30 sec</button><button class="secondary preset" data-min="1">1 min</button><button class="secondary preset" data-min="3">3 min</button><button class="secondary preset" data-min="5">5 min</button></div><p class="muted">Timer continues while this screen is open. Keep the iPad awake during a game.</p></div><button class="danger" id="resetScores">Reset both scores</button>`);
let scores={blue:0,red:0};const update=()=>{$("#blueScore").textContent=scores.blue;$("#redScore").textContent=scores.red};
app.querySelectorAll("[data-score]").forEach(b=>b.onclick=()=>{let [t,n]=b.dataset.score.split(":");scores[t]=Math.max(0,scores[t]+Number(n));update()});
$("#resetScores").onclick=()=>{scores={blue:0,red:0};update()};
function showClock(){let m=Math.floor(seconds/60),s=seconds%60;$("#clock").textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}
function stop(){clearInterval(timerId);timerId=null;running=false;$("#startTimer").textContent="Start"}
$("#startTimer").onclick=()=>{if(running){stop();return}if(seconds<=0)return;running=true;$("#startTimer").textContent="Pause";timerId=setInterval(()=>{seconds--;showClock();if(seconds<=0){stop();$("#clock").textContent="00:00";try{navigator.vibrate?.([250,120,250])}catch(e){};alert("Time is up!")}},1000)};
function setTime(v){stop();seconds=Math.round(v*60);$("#minutes").value=Math.floor(seconds/60);$("#extraSeconds").value=seconds%60;showClock()}
$("#resetTimer").onclick=()=>setTime(Number($("#minutes").value||0)+Number($("#extraSeconds").value||0)/60);
$("#minutes").onchange=$("#extraSeconds").onchange=()=>setTime(Number($("#minutes").value||0)+Number($("#extraSeconds").value||0)/60);
app.querySelectorAll(".preset").forEach(b=>b.onclick=()=>setTime(Number(b.dataset.min)));showClock()}
async function classesPage(){const s=await state();shell("My Classes",`
 <div class="classes-heading">
   <div><p class="eyebrow">YOUR CLASS ROSTER</p><h2>My Classes</h2><p class="muted">Choose a class to view students, take attendance, and manage your roster.</p></div>
   <button class="primary create-class-open" id="openCreateClass">＋ Create a Class</button>
 </div>
 <div id="classList" class="class-library"></div>
 <div class="class-data-tools"><p class="muted">Class lists are saved only in this browser on this iPad. Export a backup before clearing browser data or changing devices.</p><button class="secondary" id="exportData">Export local backup</button><label class="secondary import-backup-label">Import backup<input id="importData" type="file" accept="application/json" hidden></label></div>
 <dialog id="createClassDialog" class="create-class-dialog">
  <form id="newClass" class="class-create-form">
   <button type="button" class="close" id="closeCreateClass">×</button>
   <p class="eyebrow">NEW CLASS</p><h2>Create a Class</h2>
   <label for="className">Class name</label><input id="className" placeholder="e.g. 3rd Grade PE" required>
   <label for="studentNames">Student names (optional)</label>
   <textarea id="studentNames" rows="7" placeholder="Paste student names here&#10;One student per row, or copy a column directly from Google Sheets."></textarea>
   <p class="muted">Paste a single column of names, or copy first and last names from adjacent Google Sheets columns. Each row becomes one student.</p>
   <div class="create-class-actions"><button type="button" class="secondary" id="cancelCreateClass">Cancel</button><button class="primary" type="submit">＋ Create Class</button></div>
  </form>
 </dialog>`);
const list=$("#classList"),dialog=$("#createClassDialog");
function draw(){list.innerHTML=s.classes.length?s.classes.map((c,i)=>`<article class="class-library-card"><button class="class-library-open" data-open="${i}"><span class="class-card-icon">▤</span><span class="class-card-info"><strong>${esc(c.name)}</strong><small>${c.students.length} ${c.students.length===1?"student":"students"}</small></span><span class="class-card-arrow">›</span></button><button class="danger class-delete" data-del="${i}" aria-label="Delete ${esc(c.name)}">×</button></article>`).join(""):`<div class="empty class-empty"><div class="class-empty-icon">▤</div><h3>No classes yet</h3><p>Create your first class to start adding students and taking attendance.</p><button class="primary" id="emptyCreateClass">＋ Create a Class</button></div>`;
 list.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>classDetail(Number(b.dataset.open)));
 list.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this class and its student list?")){s.classes.splice(Number(b.dataset.del),1);await save(s);draw()}});
 const emptyButton=$("#emptyCreateClass");if(emptyButton)emptyButton.onclick=openDialog;
}
function openDialog(){$("#className").value="";$("#studentNames").value="";dialog.showModal();setTimeout(()=>$("#className").focus(),50)}
$("#openCreateClass").onclick=openDialog;
$("#closeCreateClass").onclick=()=>dialog.close();
$("#cancelCreateClass").onclick=()=>dialog.close();
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#newClass").onsubmit=async e=>{e.preventDefault();const className=$("#className").value.trim();const raw=$("#studentNames").value.trim();const names=raw?raw.split(/\r?\n/).map(row=>row.split("\t").map(cell=>cell.trim()).filter(Boolean).join(" ").trim()).filter(Boolean):[];const seen=new Set();const uniqueNames=names.filter(name=>{const k=name.toLocaleLowerCase();if(seen.has(k))return false;seen.add(k);return true});const students=uniqueNames.map(name=>({id:crypto.randomUUID(),name,absent:false,gender:"",strengths:"",subTeam:"",opposeSubTeam:""}));s.classes.push({id:crypto.randomUUID(),name:className,students});await save(s);dialog.close();draw();if(students.length)alert(`Class created with ${students.length} students.`)};
$("#exportData").onclick=()=>download(JSON.stringify(s,null,2),"pe-hub-backup.json","application/json");
$("#importData").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const incoming=JSON.parse(await f.text());if(!Array.isArray(incoming.classes))throw Error();if(confirm("Replace current PE Hub data with this backup?")){await save(incoming);go("classes")}}catch(err){alert("That backup file could not be read.")}};
draw()}
async function classDetail(index){const s=await state(),c=s.classes[index];if(!c)return go("classes");shell(c.name,`<form id="addStudent" class="row"><input id="studentName" placeholder="Student first and last name" required><button class="primary">Add student</button></form><div class="row"><button class="secondary" id="allPresent">Mark all present</button><button class="secondary" id="showAbsent">Toggle absent filter</button></div><div id="students"></div>`);
let showAbsent=true;const list=$("#students");function draw(){list.innerHTML=c.students.map((st,i)=>({st,i})).filter(x=>showAbsent||!x.st.absent).map(({st,i})=>`<div class="list-item"><input type="checkbox" data-absent="${i}" ${st.absent?"checked":""} style="width:20px;margin:0"><span class="student-name ${st.absent?"absent":""}">${esc(st.name)}</span><span class="pill">${st.absent?"Absent":"Present"}</span><button class="secondary" data-profile="${i}">Profile</button><button class="danger" data-remove="${i}">×</button></div>`).join("")||`<div class="empty">No students in this class yet.</div>`;
list.querySelectorAll("[data-absent]").forEach(x=>x.onchange=async()=>{c.students[Number(x.dataset.absent)].absent=x.checked;await save(s);draw()});
list.querySelectorAll("[data-remove]").forEach(x=>x.onclick=async()=>{c.students.splice(Number(x.dataset.remove),1);await save(s);draw()});
list.querySelectorAll("[data-profile]").forEach(x=>x.onclick=()=>profile(Number(x.dataset.profile)))}
$("#addStudent").onsubmit=async e=>{e.preventDefault();c.students.push({id:crypto.randomUUID(),name:$("#studentName").value.trim(),absent:false,gender:"",strengths:"",subTeam:"",opposeSubTeam:""});await save(s);$("#studentName").value="";draw()};
$("#allPresent").onclick=async()=>{c.students.forEach(x=>x.absent=false);await save(s);draw()};$("#showAbsent").onclick=()=>{showAbsent=!showAbsent;draw()};draw();
function profile(i){const st=c.students[i];const d=document.createElement("dialog");d.innerHTML=`<form method="dialog" class="dialog-card"><button class="close">×</button><h2>Student profile</h2><label>Gender (optional)</label><select id="gender"><option value="">Not set</option><option>Female</option><option>Male</option><option>Other / prefer not to say</option></select><label>Strengths</label><textarea id="strengths" placeholder="Movement skills, leadership, cooperation...">${esc(st.strengths)}</textarea><label>Keep together sub-team</label><input id="subTeam" value="${esc(st.subTeam)}" placeholder="e.g. A"><label>Oppose sub-team</label><input id="oppose" value="${esc(st.opposeSubTeam)}" placeholder="e.g. B"><div class="actions"><button type="button" class="primary" id="saveProfile">Save profile</button></div></form>`;document.body.append(d);d.showModal();d.querySelector("#gender").value=st.gender||"";d.querySelector("#saveProfile").onclick=async()=>{st.gender=d.querySelector("#gender").value;st.strengths=d.querySelector("#strengths").value;st.subTeam=d.querySelector("#subTeam").value;st.opposeSubTeam=d.querySelector("#oppose").value;await save(s);d.close();d.remove();draw()};d.onclose=()=>d.remove()}}
function download(data,name,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
async function activeClass(){const s=await state();return {s,c:s.classes.find(c=>c.id===window.activeClassId)||s.classes[0]}}
async function chooseClass(){
 const s=await state();
 if(!s.classes.length){alert("Add a class first.");go("classes");return null}
 return await new Promise(resolve=>{
   const d=document.createElement("dialog");
   d.className="class-picker-dialog";
   d.innerHTML=`<div class="dialog-card class-picker-card">
     <button type="button" class="close" id="cancelClass">×</button>
     <p class="eyebrow">MR. HOWARD'S PE HUB</p>
     <h2>Choose a Class</h2>
     <p class="muted">Tap a class to continue.</p>
     <div class="class-choice-list">
       ${s.classes.map((c,i)=>`<button type="button" class="class-choice" data-class-index="${i}">
         <span class="class-choice-number">${String(i+1).padStart(2,"0")}</span>
         <span class="class-choice-name">${esc(c.name)}</span>
         <span class="class-choice-count">${c.students.length} students</span>
         <span class="class-choice-arrow">›</span>
       </button>`).join("")}
     </div>
     <button type="button" class="secondary class-picker-cancel" id="cancelClassBottom">Cancel</button>
   </div>`;
   document.body.append(d);
   const finish=value=>{d.close();d.remove();resolve(value)};
   d.querySelectorAll("[data-class-index]").forEach(b=>b.onclick=()=>finish({s,c:s.classes[Number(b.dataset.classIndex)]}));
   d.querySelectorAll("#cancelClass,#cancelClassBottom").forEach(b=>b.onclick=()=>finish(null));
   d.addEventListener("cancel",e=>{e.preventDefault();finish(null)});
   d.showModal();
 });
}
async function groupsPage(){
let pair=null;
if(returnToRandomizerClassId){const savedState=await state();const remembered=savedState.classes.find(x=>x.id===returnToRandomizerClassId);if(remembered)pair={s:savedState,c:remembered};returnToRandomizerClassId=null;}
if(!pair)pair=await chooseClass();if(!pair)return go("home");const {s,c}=pair;
const defaults=[{name:"Blue",hex:"#2563eb"},{name:"Red",hex:"#dc2626"},{name:"Green",hex:"#16a34a"},{name:"Orange",hex:"#f97316"},{name:"Yellow",hex:"#eab308"},{name:"Purple",hex:"#7e22ce"}];
if(Array.isArray(s.teamColors)&&s.teamColors.length>=6){const legacy=["#2878d0","#d94343","#269b63","#e78a2d","#e8c83b","#8654b8"];if(legacy.every((hex,i)=>(s.teamColors[i]?.hex||"").toLowerCase()===hex))s.teamColors=defaults.map(x=>({...x}));}
const presets={"Classic team colors":["#2563eb","#dc2626","#16a34a","#f97316","#eab308","#7e22ce"],"School colors":["#075bd6","#f0c928","#124eb5","#168bd2","#07306b","#d5a900"],"Bright colors":["#0066ff","#ffb800","#00a878","#ff6333","#8b5cf6","#ec4899"]};
const namePools={
fun:["Banana Slugs","Dancing Pickles","Turbo Turtles","Waffle Warriors","Silly Socks","Flying Meatballs","Noodle Ninjas","Cheese Puffs","Wild Walruses","Goofy Goats","Nacho Ninjas","Pancake Posse","Disco Ducks","Jellybean Jets","Marshmallow Monsters","Sneaky Squirrels","Chicken Nuggets","Running Rhinoceroses","Crazy Crayons","Bubblegum Bandits","Taco Tornadoes","Flaming Flamingos","The Couch Potatoes","Pickleball Pirates","Wacky Wombats","The Pizza Rollers","Sloth Squad","Dizzy Lizards","Rocket Raccoons","Spaghetti Sprinters","The Meatball Express","Funky Monkeys","Donut Destroyers","The Burrito Bandits","Mustard Tigers","Gummy Bear Gang","The Flying Pancakes","Pickle Power","The Banana Bunch","Disco Sloths","Wiggle Worms","The Goober Squad","Sasquatch Sprinters","Macaroni Maniacs","The Jellyfish Jammers","The Waffle Stompers","Penguin Patrol","The Soggy Nachos","The Bubble Blasters","The Sneaker Squeakers","The Tater Tots","The Marshmallow Mashers","The Chicken Wing Champs","The Funky Flamingos","The Spicy Meatballs","The Looney Llamas","The Pickle Poppers","The Dizzy Donuts","The Cosmic Coconuts","The Cactus Kickers","The Rubber Duckies","The Giggle Monsters","The Goofy Goblins","The Turbo Turnips","The Bouncing Burritos","The Wacky Watermelons","The Noodle Doodles","The Sneaky Meatballs","The Flying Pickles","The Disco Potatoes","The Hula Hoop Heroes","The Banana Peelers","The Crazy Kangaroos","The Pudding Penguins","The Sizzling Squirrels","The Wobbly Walruses","The Funky Ferrets","The Cheddar Chompers","The Mighty Muffins","The Donut Dashers","The Waffle Flippers","The Giggling Geckos","The Pickle Penguins","The Zippy Zucchinis","The Boogie Bananas","The Spud Studs","The Cereal Sprinters","The Taco Tumbleweeds","The Jellybean Jockeys","The Chicken Nugget Ninjas","The Marshmallow Mavericks","The Pizza Piranhas","The Goofy Gumballs","The Turbo Tater Tots","The Wacky Whiskers","The Nacho Average Team","Disco Donkeys","Noble Narwals"],
nfl:["Cardinals","Falcons","Ravens","Bills","Panthers","Bears","Bengals","Browns","Cowboys","Broncos","Lions","Packers","Texans","Colts","Jaguars","Chiefs","Raiders","Chargers","Rams","Dolphins","Vikings","Patriots","Saints","Giants","Jets","Eagles","Steelers","49ers","Seahawks","Buccaneers","Titans","Commanders"],
nba:["Celtics","Nets","Knicks","76ers","Raptors","Bulls","Cavaliers","Pistons","Pacers","Bucks","Hawks","Hornets","Heat","Magic","Wizards","Nuggets","Timberwolves","Thunder","Trail Blazers","Jazz","Warriors","Clippers","Lakers","Suns","Kings","Mavericks","Rockets","Grizzlies","Pelicans","Spurs"],
nhl:["Bruins","Sabres","Red Wings","Panthers","Canadiens","Senators","Lightning","Maple Leafs","Hurricanes","Blue Jackets","Devils","Islanders","Rangers","Flyers","Penguins","Capitals","Blackhawks","Avalanche","Stars","Wild","Predators","Blues","Jets","Ducks","Flames","Oilers","Kings","Sharks","Kraken","Canucks","Golden Knights","Mammoth"],
mlb:["Diamondbacks","Braves","Orioles","Red Sox","Cubs","White Sox","Reds","Guardians","Rockies","Tigers","Astros","Royals","Angels","Dodgers","Marlins","Brewers","Twins","Mets","Yankees","Athletics","Phillies","Pirates","Padres","Giants","Mariners","Cardinals","Rays","Rangers","Blue Jays","Nationals"],
sillyAnimals:["Wacky Walruses","Disco Donkeys","Noble Narwhals","Sneaky Squirrels","Turbo Turtles","Dancing Llamas","Goofy Geckos","Bouncing Badgers","Wiggly Worms","Flaming Flamingos","Sleepy Sloths","Rocket Raccoons","Penguin Power","Dizzy Ducks","Jumpy Jaguars","Silly Salamanders","Mighty Meerkats","Crazy Kangaroos","Hopping Hedgehogs","Party Parrots","Bumbling Bison","Zany Zebras","Laughing Lions","Wobble Weasels","Noodle Narwhals","Prancing Pandas","Giggling Gorillas","Sneezing Snakes","Jolly Jellyfish","Quirky Quokkas"],
christmas:["Reindeer Runners","Jolly Jingle Bells","Peppermint Power","Hot Cocoa Champs","The Merry Elves","Rudolph’s Rockets","Frosty’s Friends","Candy Cane Crew","Gingerbread Giants","Snowflake Sprinters","The Tinsel Tornadoes","North Pole Ninjas","The Sleigh Squad","Mistletoe Mavericks","The Merry Marshmallows","The Snowball Slingers","The Jingle Joggers","The Polar Express","The Sugarplum Squad","The Stocking Stuffers","The Cozy Cocoa Crew","The Twinkle Toes","The Ornament All-Stars","The Blizzard Bunch","Santa’s Little Helpers","The Wrapping Paper Warriors","The Peppermint Penguins","The Ho-Ho-Hoopers","The Icicle All-Stars","The Frosty Footprints","The North Pole Ninjas","The Gingerbread Sprinters","The Sleigh Bell Rockers","The Candy Cane Crushers","The Snow Globe Squad","The Jolly Holly Jammers","The Elf Express","The Mistletoe Maniacs","The Yule Tide Team","The Polar Bear Patrol","The Christmas Cookie Crew"],
college:["Alabama Crimson Tide","Georgia Bulldogs","Ohio State Buckeyes","Michigan Wolverines","Texas Longhorns","Oklahoma Sooners","Oregon Ducks","Penn State Nittany Lions","Notre Dame Fighting Irish","LSU Tigers","Florida Gators","Florida State Seminoles","Clemson Tigers","Tennessee Volunteers","Wisconsin Badgers","Iowa Hawkeyes","Nebraska Cornhuskers","Colorado Buffaloes","Kansas State Wildcats","Iowa State Cyclones","South Dakota State Jackrabbits","South Dakota Coyotes","North Dakota State Bison","Montana State Bobcats","Montana Grizzlies","North Dakota Fighting Hawks","Minnesota Golden Gophers","USC Trojans","UCLA Bruins","Boise State Broncos"]};
const categoryLabels={fun:"Fun names",sillyAnimals:"Silly animal names",christmas:"Christmas names",nfl:"NFL",nba:"NBA",nhl:"NHL",mlb:"MLB",college:"College football"};
const savedNamePools=s.teamNamePools||{};
const activeNamePools={...namePools};
Object.keys(namePools).forEach(k=>{if(Array.isArray(savedNamePools[k])&&savedNamePools[k].length)activeNamePools[k]=savedNamePools[k]});
shell("FIND YOUR TEAM!",`<div class="group-roster-panel"><div class="group-roster-head"><div><p class="eyebrow">QUICK ATTENDANCE</p><h3>${esc(c.name)}</h3><p class="muted" id="attendanceCount"></p></div><button class="secondary" id="allPresentGroups">Mark all present</button></div><div class="group-roster-list" id="groupRoster"></div></div>
<div class="randomizer-toolbar"><div class="mode-switch"><button class="primary mode-active" id="teamsMode">Number of teams</button><button class="secondary" id="playersMode">Players per team</button></div><button class="secondary" id="openNamePicker">🎲 Name Picker</button><button class="secondary" id="groupSettings">⚙ Settings</button></div>
<div class="group-controls"><label id="countLabel">Number of teams <strong id="countValue">4</strong><input id="groupCount" type="range" min="2" max="12" value="4" step="1"><div class="slider-number-row" id="sliderNumbers"></div><small class="group-math" id="groupMath"></small></label><button class="primary shuffle-main" id="shuffle">SHUFFLE TEAMS!</button></div>
<div class="team-name-options"><div class="team-name-options-head"><p class="eyebrow">TEAM NAME STYLE</p><button class="secondary name-pool-settings" id="editTeamNamePools" type="button">⚙ Edit name lists</button></div><div class="name-checks"><label><input type="checkbox" value="fun" checked> Fun names</label><label><input type="checkbox" value="sillyAnimals"> Silly animal names</label><label><input type="checkbox" value="christmas"> Christmas names</label><label><input type="checkbox" value="nfl"> NFL</label><label><input type="checkbox" value="nba"> NBA</label><label><input type="checkbox" value="nhl"> NHL</label><label><input type="checkbox" value="mlb"> MLB</label><label><input type="checkbox" value="college"> College football</label></div><p class="muted">Select any combination. Team names will be pulled from all checked categories.</p></div>
<div id="teamOutput"></div><p class="muted">Only students marked present are included.</p>`,true);
const roster=$("#groupRoster"),count=$("#attendanceCount"),out=$("#teamOutput");let mode="teams";
app.querySelector(".panel")?.classList.add("randomizer-panel");
const randomizerTitle=app.querySelector(".panel h2");
if(randomizerTitle){try{randomizerTitle.textContent=localStorage.getItem("pehubRandomizerTitle")||"FIND YOUR TEAM!"}catch(e){}randomizerTitle.title="Click to customize this heading";randomizerTitle.style.cursor="pointer";randomizerTitle.addEventListener("click",()=>{const current=randomizerTitle.textContent.trim();const next=prompt("Enter a custom title for the team creator:",current);if(next!==null&&next.trim()){randomizerTitle.textContent=next.trim();try{localStorage.setItem("pehubRandomizerTitle",next.trim())}catch(e){}}});}
$("#openNamePicker").onclick=()=>pickerPage(c.id);
function drawRoster(){const present=c.students.filter(x=>!x.absent).length;count.textContent=`${present} present · ${c.students.length-present} absent · ${c.students.length} total`;if($("#groupMath"))updateGroupSlider();roster.innerHTML=c.students.map((st,i)=>`<label class="group-roster-item ${st.absent?"is-absent":""}"><input type="checkbox" data-group-absent="${i}" ${st.absent?"checked":""}><span>${esc(st.name)}</span><strong>${st.absent?"ABSENT":"PRESENT"}</strong></label>`).join("")||`<div class="empty">No students in this class yet. Add students under My Classes.</div>`;roster.querySelectorAll("[data-group-absent]").forEach(box=>box.onchange=async()=>{c.students[Number(box.dataset.groupAbsent)].absent=box.checked;await save(s);drawRoster();out.innerHTML=`<p class="muted">Attendance changed. Randomize again to update the teams.</p>`})}
$("#allPresentGroups").onclick=async()=>{c.students.forEach(st=>st.absent=false);await save(s);drawRoster();out.innerHTML=""};
function groupMathText(){const total=c.students.filter(x=>!x.absent).length;const n=Math.max(1,Number($("#groupCount").value)||4);let sizes=[];if(mode==="teams"){const teams=Math.min(n,Math.max(1,total));const base=Math.floor(total/teams),extra=total%teams;sizes=Array.from({length:teams},(_,i)=>base+(i<extra?1:0));}else{const teams=Math.ceil(total/n);sizes=Array.from({length:teams},(_,i)=>Math.min(n,Math.max(0,total-i*n))).filter(x=>x>0);}const counts={};sizes.forEach(x=>counts[x]=(counts[x]||0)+1);const detail=Object.entries(counts).sort((a,b)=>Number(b[0])-Number(a[0])).map(([size,count])=>`${count} team${count===1?"":"s"} of ${size}`).join(" + ");return total?`${sizes.length} team${sizes.length===1?"":"s"}: ${detail} (${total} present)`:`No students marked present`;}
function updateGroupSlider(){const slider=$("#groupCount"),value=$("#countValue"),numbers=$("#sliderNumbers");if(!slider)return;value.textContent=slider.value;numbers.innerHTML=Array.from({length:Number(slider.max)-Number(slider.min)+1},(_,i)=>`<span class="${Number(slider.value)===Number(slider.min)+i?"active":""}">${Number(slider.min)+i}</span>`).join("");$("#groupMath").textContent=groupMathText();}
function setMode(next){mode=next;$("#teamsMode").className=next==="teams"?"primary mode-active":"secondary";$("#playersMode").className=next==="players"?"primary mode-active":"secondary";$("#countLabel").innerHTML=(next==="teams"?"Number of teams":"Players per team")+` <strong id="countValue">4</strong><input id="groupCount" type="range" min="${next==="teams"?2:1}" max="${next==="teams"?12:20}" value="4" step="1"><div class="slider-number-row" id="sliderNumbers"></div><small class="group-math" id="groupMath"></small>`;wireCountSlider()}
function wireCountSlider(){const slider=$("#groupCount");slider.oninput=updateGroupSlider;updateGroupSlider()}wireCountSlider();
$("#teamsMode").onclick=()=>setMode("teams");$("#playersMode").onclick=()=>setMode("players");
$("#groupSettings").onclick=()=>{const d=document.createElement("dialog");const current=s.groupSettings||{};d.innerHTML=`<form method="dialog" class="dialog-card group-settings-dialog"><button class="close">×</button><p class="eyebrow">RANDOMIZER SETTINGS</p><h2>Group settings</h2><label>Balance groups<select id="balanceSetting"><option value="none">Fully random</option><option value="gender">Balance by gender (if entered)</option></select></label><label>Team color preset<select id="colorPreset">${Object.keys(presets).map(x=>`<option>${x}</option>`).join("")}</select></label><p class="muted">You can customize each team color below.</p><div class="color-edit-grid">${defaults.map((x,i)=>`<label>${x.name}<input type="color" data-team-color="${i}" value="${s.teamColors?.[i]?.hex||x.hex}"></label>`).join("")}</div><div class="actions"><button type="button" class="primary" id="saveGroupSettings">Save settings</button></div></form>`;document.body.append(d);d.showModal();d.querySelector("#balanceSetting").value=current.balance||"none";d.querySelector("#colorPreset").onchange=e=>{const vals=presets[e.target.value];d.querySelectorAll("[data-team-color]").forEach((el,i)=>el.value=vals[i])};d.querySelector("#saveGroupSettings").onclick=async()=>{s.groupSettings={balance:d.querySelector("#balanceSetting").value};s.teamColors=Array.from(d.querySelectorAll("[data-team-color]")).map((el,i)=>({name:defaults[i].name,hex:el.value}));await save(s);d.close();d.remove()};d.onclose=()=>d.remove()};
$("#editTeamNamePools").onclick=()=>{
 const d=document.createElement("dialog");
 d.className="team-name-pools-dialog";
 d.innerHTML=`<form method="dialog" class="dialog-card"><button class="close" type="button" aria-label="Close">×</button><p class="eyebrow">CUSTOM TEAM NAMES</p><h2>Edit team-name lists</h2><p class="muted">Enter one team name per line. The randomizer will use the names saved in each selected category.</p><div class="team-name-pool-edit-grid">${Object.entries(categoryLabels).map(([key,label])=>`<label><strong>${esc(label)}</strong><textarea data-name-pool="${key}" rows="5" spellcheck="false">${esc(activeNamePools[key].join("\n"))}</textarea></label>`).join("")}</div><div class="actions"><button type="button" class="secondary" id="restoreNamePools">Restore defaults</button><button type="button" class="primary" id="saveNamePools">Save name lists</button></div></form>`;
 document.body.append(d);d.showModal();
 d.querySelector(".close").onclick=()=>{d.close();d.remove()};
 d.querySelector("#restoreNamePools").onclick=()=>{d.querySelectorAll("[data-name-pool]").forEach(el=>el.value=namePools[el.dataset.namePool].join("\n"))};
 d.querySelector("#saveNamePools").onclick=async()=>{
   const updated={};d.querySelectorAll("[data-name-pool]").forEach(el=>{updated[el.dataset.namePool]=[...new Set(el.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]});
   s.teamNamePools=updated;await save(s);Object.keys(updated).forEach(k=>{activeNamePools[k]=updated[k].length?updated[k]:namePools[k]});d.close();d.remove();
 };
 d.onclose=()=>d.remove();
};
function shuffleArray(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeTeamNames(n){
 const chosen=[...document.querySelectorAll(".name-checks input:checked")].map(x=>x.value);
 let pool=[...new Set(chosen.flatMap(k=>activeNamePools[k]||[]))];
 if(!pool.length)pool=[...new Set(activeNamePools.fun)];
 shuffleArray(pool);
 const names=[];
 while(names.length<n && pool.length) names.push(pool.pop());
 while(names.length<n){
   let candidate=`Team ${names.length+1}`;
   while(names.includes(candidate)) candidate=`Team ${names.length+1}-${Math.floor(Math.random()*1000)}`;
   names.push(candidate);
 }
 return names;
}
function studentKey(st){return String(st.id??st.name).trim().toLowerCase()}
function sameSubTeam(a,b){return !!a.subTeam && !!b.subTeam && String(a.subTeam).trim().toLowerCase()===String(b.subTeam).trim().toLowerCase()}
function pairKey(a,b){return [studentKey(a),studentKey(b)].sort().join("::")}
function makeBalancedDeal(roster,n){
 const history=s.groupPairHistory||{};
 let best=null,bestScore=Infinity;
 // Try many shuffled deals and keep the one with the fewest repeated pairings.
 for(let attempt=0;attempt<350;attempt++){
   const shuffled=shuffleArray([...roster]);
   const teams=Array.from({length:n},()=>[]);
   // Deal round-robin to keep team sizes as even as possible.
   shuffled.forEach((st,i)=>teams[i%n].push(st));
   let score=0;
   teams.forEach(team=>{
     for(let i=0;i<team.length;i++)for(let j=i+1;j<team.length;j++){
       if(sameSubTeam(team[i],team[j]))continue;
       score+=(history[pairKey(team[i],team[j])]||0)*100;
     }
   });
   // Random tie-break so equally good deals don't always look the same.
   score+=Math.random()*0.01;
   if(score<bestScore){bestScore=score;best=teams.map(t=>[...t]);if(score<0.01)break;}
 }
 const newHistory={...history};
 best.forEach(team=>{
   for(let i=0;i<team.length;i++)for(let j=i+1;j<team.length;j++){
     if(sameSubTeam(team[i],team[j]))continue;
     const k=pairKey(team[i],team[j]);newHistory[k]=(newHistory[k]||0)+1;
   }
 });
 s.groupPairHistory=newHistory;
 return best;
}
$("#shuffle").onclick=async()=>{
 const present=c.students.filter(x=>!x.absent);
 if(present.length<2){alert("You need at least two present students to make groups.");return}
 const requested=Math.max(1,Math.min(30,Number($("#groupCount").value)||4));
 const n=mode==="teams"?Math.min(requested,present.length):Math.ceil(present.length/requested);
 const shuffleBtn=$("#shuffle");shuffleBtn.disabled=true;shuffleBtn.textContent="SHUFFLING…";
 const spin=document.createElement("div");spin.className="shuffle-animation";spin.innerHTML='<div class="shuffle-wheel">🔀</div><strong>SHUFFLING TEAMS!</strong><span>Mixing everyone up…</span>';document.body.append(spin);
 await new Promise(resolve=>setTimeout(resolve,950));spin.remove();shuffleBtn.disabled=false;shuffleBtn.textContent="SHUFFLE TEAMS!";
 const dealt=makeBalancedDeal(present,n);
 let teams=Array.from({length:n},(_,i)=>({members:dealt[i],color:s.teamColors?.[i%6]||defaults[i%6],name:""}));
 const selectedNameStyles=[...document.querySelectorAll(".name-checks input:checked")].map(x=>x.value);
 const generatedNames=selectedNameStyles.length?makeTeamNames(n):Array.from({length:n},(_,i)=>`Team ${i+1}`);
 teams.forEach((t,i)=>{t.name=generatedNames[i]});
 const persistTeams=async()=>{s.lastTeams={classId:c.id,className:c.name,teams:teams.map(t=>({name:t.name,color:t.color.hex,members:t.members.map(x=>x.name)})),savedAt:new Date().toISOString()};await save(s);try{localStorage.setItem("pehubSavedTeams",JSON.stringify({className:c.name,teams:s.lastTeams.teams,savedAt:s.lastTeams.savedAt}))}catch(e){}};
 await persistTeams();
const overlay=document.createElement("div");overlay.className="team-fullscreen";overlay.innerHTML=`<div class="team-fullscreen-head"><div><p class="eyebrow">${esc(c.name)} · RANDOM TEAMS</p><h2>TEAMS ARE READY!</h2><p>${present.length} students · ${teams.length} teams</p></div><div class="team-fullscreen-actions"><button class="secondary" id="renameHint">Tap a team name to edit</button><button class="primary" id="closeTeams">✕ Close</button></div></div><div class="team-grid team-grid-large">${teams.map((t,i)=>`<article class="team team-large" style="--team-color:${t.color.hex};background:${t.color.hex}"><button class="team-title-edit" data-rename="${i}" title="Edit team name">${esc(t.name)} ✎</button><ul>${t.members.map(x=>`<li>${esc(x.name)}</li>`).join("")}</ul></article>`).join("")}</div><div class="team-fullscreen-footer"><span>MR. HOWARD'S PE HUB</span><button class="primary" id="shuffleAgain">SHUFFLE AGAIN</button></div>`;document.body.append(overlay);
const close=()=>{overlay.remove()};overlay.querySelector("#closeTeams").onclick=close;overlay.querySelector("#renameHint").onclick=()=>alert("Tap any team name to type your own.");overlay.querySelectorAll("[data-rename]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.rename),v=prompt("Enter a team name",teams[i].name);if(v?.trim()){
 const proposed=v.trim();
 if(teams.some((team,j)=>j!==i&&team.name.toLowerCase()===proposed.toLowerCase())){
   alert("That team name is already being used. Please choose a different name.");
   return;
 }
 teams[i].name=proposed;b.textContent=teams[i].name+" ✎";persistTeams()
}});overlay.querySelector("#shuffleAgain").onclick=()=>{close();$("#shuffle").click()};try{if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
};
drawRoster();
}
async function pickerPage(classId=null){
 const s=await state();
 const c=classId?s.classes.find(x=>x.id===classId):await (async()=>{const pair=await chooseClass();return pair?.c})();
 if(!c)return go(classId?"groups":"home");
 const fromGroups=!!classId;
 const eligible=()=>c.students.filter(x=>!x.absent);
 const key=st=>String(st.id??st.name).trim().toLowerCase();
 if(!s.pickerProgress)s.pickerProgress={};
 let progress=s.pickerProgress[c.id]||{picked:[],history:[]};
 // Keep completed draws for students still in the roster; newly present students join the pool.
 const presentKeys=new Set(eligible().map(key));
 progress.picked=progress.picked.filter(k=>presentKeys.has(k));
 progress.history=progress.history.filter(x=>presentKeys.has(x.key));
 s.pickerProgress[c.id]=progress;
 await save(s);
 shell("Random Name Picker",`<section class="name-picker-layout">
 <div class="name-picker-topline"><div class="name-picker-class"><p class="eyebrow">RANDOMIZER · NAME PICKER</p><h3>${esc(c.name)}</h3><p class="muted">Only students marked present are included.</p></div><div class="name-picker-top-actions"><span class="pill" id="poolCount">Ready to pick</span><button class="secondary picker-close" id="pickerBack" type="button" aria-label="Close name picker" title="Close">×</button></div></div>
 <div class="name-picker-stage"><p class="eyebrow">${progress.history.length?"LAST STUDENT PICKED":"YOUR NEXT STUDENT"}</p><div class="name-picker-display" id="pickedName" aria-live="polite">Ready?</div><p class="name-picker-hint" id="pickerStatus">Press the button to randomly select a student.</p>
 <button class="primary name-picker-draw" id="draw">▶ PICK NEXT NAME</button>
 <div class="name-picker-actions"><button class="secondary" id="undoDraw">↶ Undo</button><button class="secondary" id="resetPool">↻ Reset round</button></div></div>
 <div class="name-picker-history"><div class="name-picker-history-head"><h3>Recent picks</h3><span class="muted" id="pickedTotal">0 picked</span></div><div id="pickedList" class="name-picker-chips"></div></div>
 <p class="muted name-picker-save-note">Progress saves automatically on this iPad.</p>
 </section>`);

 $("#pickerBack").onclick=()=>{if(fromGroups)returnToRandomizerClassId=c.id;go(fromGroups?"groups":"home")};
 const drawCount=()=>{
   const remaining=eligible().filter(st=>!progress.picked.includes(key(st))).length;
   $("#poolCount").textContent=`${remaining} of ${eligible().length} left`;
   $("#pickedTotal").textContent=`${progress.history.length} picked`;
   $("#pickerStatus").textContent=remaining===0?"Everyone present has been picked! Reset to start another round.":"Ready for the next student?";
   const recent=progress.history.slice(-8);
   $("#pickedList").innerHTML=recent.length?recent.map((x,i)=>`<span class="name-picker-chip"><b>${progress.history.length-recent.length+i+1}.</b> ${esc(x.name)}</span>`).join(""):`<span class="muted">No students picked yet.</span>`;
   $("#undoDraw").disabled=!progress.history.length;
   $("#draw").disabled=remaining===0;
 };
 let rolling=false;
 $("#draw").onclick=async()=>{
   const pool=eligible().filter(st=>!progress.picked.includes(key(st)));
   if(!pool.length||rolling)return;
   rolling=true;$("#draw").disabled=true;$("#pickerBack").disabled=true;
   const display=$("#pickedName");display.classList.add("is-rolling");
   // Briefly cycle through eligible names to create a playful draw animation.
   for(let i=0;i<22;i++){
     const preview=pool[Math.floor(Math.random()*pool.length)];
     display.textContent=preview.name;
     await new Promise(resolve=>setTimeout(resolve,32));
   }
   const st=pool[Math.floor(Math.random()*pool.length)];
   display.textContent=st.name;display.classList.remove("is-rolling");
   progress.picked.push(key(st));progress.history.push({key:key(st),name:st.name});
   $(".name-picker-stage .eyebrow").textContent="STUDENT SELECTED";
   s.pickerProgress[c.id]=progress;await save(s);rolling=false;$("#pickerBack").disabled=false;drawCount();
 };
 $("#undoDraw").onclick=async()=>{
   const last=progress.history.pop();if(!last)return;
   progress.picked=progress.picked.filter(k=>k!==last.key);
   $("#pickedName").textContent=progress.history.length?progress.history[progress.history.length-1].name:"Ready?";
   $(".name-picker-stage .eyebrow").textContent=progress.history.length?"LAST STUDENT PICKED":"YOUR NEXT STUDENT";
   s.pickerProgress[c.id]=progress;await save(s);drawCount();
 };
 $("#resetPool").onclick=async()=>{
   if(!confirm("Start a new round? This clears the picked names for this class."))return;
   progress={picked:[],history:[]};s.pickerProgress[c.id]=progress;
   $("#pickedName").textContent="Ready?";$(".name-picker-stage .eyebrow").textContent="YOUR NEXT STUDENT";await save(s);drawCount();
 };
 drawCount();
}

async function warmupsPage(){
  const s=await state();
  if(!Array.isArray(s.warmups))s.warmups=[];
  shell("Warmup Center",`<p class="muted">Save your Canva presentation links, daily warmups and instant activities here. Your list is stored locally on this iPad.</p>
  <form id="addWarmup"><label>Warmup name</label><input id="warmupName" placeholder="e.g. Monday PE PowerUp" required><label>Canva slide link</label><input id="warmupUrl" type="url" placeholder="https://www.canva.com/design/..." required><button class="primary">＋ Add warmup</button></form>
  <div id="warmupList"></div>
  <p class="muted">Note: The saved links are available offline, but Canva presentations generally need an internet connection to open unless Canva has separately made them available offline.</p>`);
  const list=$("#warmupList");
  function draw(){
    list.innerHTML=s.warmups.length?s.warmups.map((w,i)=>`<div class="list-item"><span class="tile-icon">🔥</span><span class="student-name">${esc(w.name)}</span><button class="primary" data-open-warmup="${i}">Open</button><button class="secondary" data-edit-warmup="${i}">Edit</button><button class="danger" data-delete-warmup="${i}">×</button></div>`).join(""):`<div class="empty">No warmups saved yet. Add your first Canva slide link above.</div>`;
    list.querySelectorAll("[data-open-warmup]").forEach(b=>b.onclick=()=>{const w=s.warmups[Number(b.dataset.openWarmup)];window.open(w.url,"_blank","noopener,noreferrer")});
    list.querySelectorAll("[data-delete-warmup]").forEach(b=>b.onclick=async()=>{const i=Number(b.dataset.deleteWarmup);if(confirm(`Delete "${s.warmups[i].name}"?`)){s.warmups.splice(i,1);await save(s);draw()}});
    list.querySelectorAll("[data-edit-warmup]").forEach(b=>b.onclick=async()=>{const i=Number(b.dataset.editWarmup),w=s.warmups[i];const name=prompt("Warmup name:",w.name);if(name===null)return;const url=prompt("Canva slide URL:",w.url);if(url===null)return;if(!/^https?:\/\//i.test(url.trim())){alert("Please enter a valid web link beginning with https://");return}w.name=name.trim()||w.name;w.url=url.trim();await save(s);draw()});
  }
  $("#addWarmup").onsubmit=async e=>{e.preventDefault();const name=$("#warmupName").value.trim(),url=$("#warmupUrl").value.trim();if(!/^https?:\/\//i.test(url)){alert("Please enter a valid web link beginning with https://");return}s.warmups.push({id:crypto.randomUUID(),name,url});await save(s);$("#warmupName").value="";$("#warmupUrl").value="";draw()};
  draw();
}

async function tournamentsPage(){const pair=await chooseClass();if(!pair)return go("home");const {s,c}=pair;shell("Tournament Center",`<p class="muted">Class: <b>${esc(c.name)}</b></p><label>Tournament name</label><input id="tName" placeholder="e.g. 5th Grade 3v3 Tournament"><label>Competition type</label><select id="compType"><option value="individual">Individual students</option><option value="teams">Teams</option></select><label>Format</label><select id="format"><option value="round">Round Robin</option><option value="single">Single Elimination</option><option value="double">Double Elimination (setup coming next phase)</option></select><div id="teamNames" hidden><label>Team names (one per line)</label><textarea id="teamList" placeholder="Blue Team&#10;Red Team&#10;Green Team"></textarea><p class="muted">You can paste names from your random groups or create custom teams.</p></div><button class="primary" id="createTournament">Create tournament</button><div id="tournamentResult"></div><h3>Saved tournaments</h3><div id="savedTournaments"></div>`);
$("#compType").onchange=()=>$("#teamNames").hidden=$("#compType").value!=="teams";
function renderSaved(){const arr=s.tournaments.filter(t=>t.classId===c.id);$("#savedTournaments").innerHTML=arr.map(t=>`<div class="list-item"><span class="student-name">${esc(t.name)}</span><span class="pill">${esc(t.format)}</span></div>`).join("")||`<p class="muted">No saved tournaments yet.</p>`}renderSaved();
$("#createTournament").onclick=async()=>{let participants=$("#compType").value==="individual"?c.students.filter(x=>!x.absent).map(x=>x.name):$("#teamList").value.split("\n").map(x=>x.trim()).filter(Boolean);if(participants.length<2){alert("Add at least two participants.");return}const format=$("#format").value,name=$("#tName").value.trim()||"PE Tournament";let matches=[];
if(format==="round"){for(let i=0;i<participants.length;i++)for(let j=i+1;j<participants.length;j++)matches.push({a:participants[i],b:participants[j],scoreA:null,scoreB:null})}
else{let arr=[...participants];while(arr.length>1){const next=[];for(let i=0;i<arr.length;i+=2){if(i+1<arr.length){matches.push({round:Math.ceil(Math.log2(participants.length)),a:arr[i],b:arr[i+1],scoreA:null,scoreB:null});next.push("Winner: "+arr[i]+" / "+arr[i+1])}else matches.push({a:arr[i],b:"BYE",scoreA:null,scoreB:null})}arr=next}}
const t={id:crypto.randomUUID(),classId:c.id,name,format,participants,matches,created:new Date().toISOString()};s.tournaments.push(t);await save(s);$("#tournamentResult").innerHTML=`<h3>${esc(name)}</h3><p class="muted">${participants.length} participants · ${matches.length} matchups created.</p>${matches.map((m,i)=>`<div class="list-item">${i+1}. ${esc(m.a)} vs ${esc(m.b)}</div>`).join("")}`;renderSaved()}}
async function init(){await openDB();document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page));$("#settingsBtn").onclick=()=>$("#teacherDialog").showModal();
const brand=await get("brandTitle")||{top:"MR. HOWARD'S",main:"PE HUB"};
function paintBrand(){ $("#brandTop").textContent=brand.top; $("#brandMain").textContent=brand.main; document.title=`${brand.top} ${brand.main}`; }
paintBrand();
$(".brand-logo").onclick=e=>{e.preventDefault();e.stopPropagation();go("home")};
$("#brandCustomize").onclick=()=>{$("#brandTopInput").value=brand.top;$("#brandMainInput").value=brand.main;$("#titleDialog").showModal()};
$("#titleForm").onsubmit=async e=>{e.preventDefault();brand.top=$("#brandTopInput").value.trim().toUpperCase()||"MR. HOWARD'S";brand.main=$("#brandMainInput").value.trim().toUpperCase()||"PE HUB";await put("brandTitle",brand);paintBrand();$("#titleDialog").close()};
$("#resetBrand").onclick=async()=>{brand.top="MR. HOWARD'S";brand.main="PE HUB";await put("brandTitle",brand);paintBrand();$("#titleDialog").close()};
const savedPin=await get("teacherPin");$("#savePin").onclick=async()=>{const p=$("#pinInput").value.trim();if(!/^\d{4,8}$/.test(p)){ $("#pinMessage").textContent="Use 4–8 digits.";return}await put("teacherPin",p);$("#pinMessage").textContent="PIN saved on this device."};$("#unlockBtn").onclick=async()=>{const p=$("#pinInput").value.trim(),actual=await get("teacherPin");if(actual&&p!==actual){$("#pinMessage").textContent="That PIN doesn't match.";return}$("#teacherTools").hidden=false;$("#pinMessage").textContent=actual?"Teacher tools unlocked.":"No PIN is set. Consider setting one.";};$("#closeTeacher").onclick=()=>$("#teacherDialog").close();if(savedPin)$("#pinInput").placeholder="Enter teacher PIN";if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});go("home")}
init().catch(e=>{console.error(e);app.innerHTML="<p>Could not initialize local storage. Please open this app in Safari or a supported browser.</p>"});
