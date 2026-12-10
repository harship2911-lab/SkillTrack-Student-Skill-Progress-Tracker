const KEY="skilltrack_v1",today=()=>new Date().toISOString().slice(0,10);
const dayAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const QUIZ=[
["Which keyword prevents a class from being inherited?",["static","final","abstract","private"],1],
["Which collection does not allow duplicate elements?",["ArrayList","LinkedList","HashSet","Vector"],2],
["What is the default value of an int instance variable?",["0","null","1","undefined"],0],
["Which method is the entry point of a Java program?",["start()","run()","main()","init()"],2],
["Which interface does a lambda expression implement?",["Abstract class","Functional interface","Enum","Marker class"],1]];
const SAMPLE=[{n:"Aarav",p:78,h:34},{n:"Diya",p:55,h:21},{n:"Kabir",p:32,h:9},{n:"Meera",p:91,h:48},{n:"Rohan",p:41,h:14}];
let S=load(),view="dashboard",quiz=null;
function fresh(){return{user:null,skills:[],tasks:[],log:{},quizzes:[],ach:[]}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){return fresh()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
function logHours(h){S.log[today()]=(S.log[today()]||0)+h}
function streak(){let n=0;while(S.log[dayAgo(n)]>0||(n==0&&!S.log[today()]&&S.log[dayAgo(1)]>0&&(n=1)))n++;return n}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
function avgProg(){return Math.round(avg(S.skills.map(s=>s.p)))}
function quizAvg(){return Math.round(avg(S.quizzes.map(q=>q.s/q.t*100)))}
function readiness(){return Math.round(.5*avgProg()+.3*quizAvg()+.2*Math.min(streak(),7)/7*100)}
function badges(){const a=[];if(S.skills.some(s=>s.p>=100))a.push("Skill Master – finished a skill");if(streak()>=3)a.push("On a roll – 3-day streak");if(S.quizzes.some(q=>q.s==q.t))a.push("Perfect score on a quiz");if(S.tasks.filter(t=>t.d).length>=3)a.push("Closer – 3 goals completed");return a}
const bc=p=>p>=70?"ok":p>=40?"warn":"bad";
const bar=p=>`<div class="bar ${bc(p)}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;

function render(){
 const r=document.getElementById("root");
 if(!S.user){r.innerHTML=`<div id="login" class="box"><h1>SkillTrack</h1><p class="tag">Track what you are learning, see where you are weak, and get ready for your career.</p>
 <form id="lf"><label>Your name<input name="n" required></label><label>Email<input name="e" type="email" required></label><label>Role<select name="r"><option>Student</option><option>Faculty</option><option>Admin</option></select></label><button>Log in</button></form>
 <p class="tag">Demo: accounts and data are stored in this browser only.</p></div>`;
 document.getElementById("lf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);S.user={n:f.get("n"),e:f.get("e"),r:f.get("r")};if(!S.skills.length){S.skills=[{n:"Java",c:"Technical",l:"Intermediate",p:40,h:0},{n:"Communication",c:"Soft",l:"Beginner",p:20,h:0}]}save();render()};return}
 const staff=S.user.r!="Student";
 const tabs=[["dashboard","Dashboard"],["skills","My skills"],["courses","Courses"],["goals","Goals & tasks"],["quiz","Quiz"],["analytics","Analytics"],["profile","Profile"]];
 if(staff)tabs.push(["admin","Students"]);
 r.innerHTML=`<div id="app"><nav aria-label="Main"><h2>SkillTrack</h2>${tabs.map(t=>`<a href="#${t[0]}" class="${view==t[0]?"on":""}">${t[1]}</a>`).join("")}<button class="ghost" id="th">Switch theme</button><button class="ghost" id="lo">Log out</button></nav><main id="m"></main></div>`;
 document.getElementById("lo").onclick=()=>{S.user=null;save();render()};
 document.getElementById("th").onclick=()=>{const d=document.documentElement;const dark=getComputedStyle(d).colorScheme.includes("dark");d.dataset.theme=dark?"light":"dark"};
 const m=document.getElementById("m");m.innerHTML=({dashboard,skills,courses,goals,quizV,analytics,profile,admin}[view=="quiz"?"quizV":view]||dashboard)();
 bind(m);
}
function weekBars(){const days=[...Array(7)].map((_,i)=>dayAgo(6-i)),v=days.map(d=>S.log[d]||0),mx=Math.max(1,...v);
 return `<svg viewBox="0 0 350 130" width="100%" role="img" aria-label="Hours studied in the last 7 days">${v.map((x,i)=>{const h=x/mx*80;return `<rect x="${i*50+8}" y="${100-h}" width="34" height="${h}" rx="4" fill="var(--brand)"/><text x="${i*50+25}" y="${94-h}" text-anchor="middle" font-size="11" fill="var(--ink)">${x||""}</text><text x="${i*50+25}" y="120" text-anchor="middle" font-size="11" fill="var(--mute)">${days[i].slice(5)}</text>`}).join("")}</svg>`}
function dashboard(){
 const done=S.skills.filter(s=>s.p>=100).length,weak=[...S.skills].sort((a,b)=>a.p-b.p).slice(0,2).filter(s=>s.p<70),recent=Object.keys(S.log).sort().reverse().slice(0,3);
 const pend=S.tasks.filter(t=>!t.d).slice(0,3);
 return `<h1>Hi, ${esc(S.user.n)}</h1><p class="tag">${S.user.r} dashboard</p>
 <div class="grid"><div class="box stat"><b>${S.skills.length}</b><span>Skills enrolled</span></div><div class="box stat"><b>${done}</b><span>Skills completed</span></div><div class="box stat"><b>${avgProg()}%</b><span>Overall progress</span></div><div class="box stat"><b>${streak()}</b><span>Day learning streak</span></div><div class="box stat"><b>${readiness()}</b><span>Career readiness score</span></div></div>
 <div class="box"><h3>Hours studied this week</h3>${weekBars()}</div>
 <div class="box"><h3>Skill gap analysis</h3>${weak.length?weak.map(s=>`<div class="item"><span>${esc(s.n)} is at ${s.p}%. Spend this week on ${esc(s.n)} practice problems and revise basics.</span></div>`).join(""):"<p>No weak skills right now. Add more skills or raise your targets.</p>"}</div>
 <div class="box"><h3>Upcoming goals</h3>${pend.length?pend.map(t=>`<div class="item"><span>${esc(t.t)}</span><span class="tag">${t.due||"No deadline"}</span></div>`).join(""):"<p>No pending goals. Add one in Goals & tasks.</p>"}</div>
 <div class="box"><h3>Recent activity</h3>${recent.length?recent.map(d=>`<div class="item"><span>${d}</span><span>${S.log[d]} h logged</span></div>`).join(""):"<p>Log study hours on the My skills page to see activity here.</p>"}</div>`}
function skills(){
 return `<h1>My skills</h1><form id="sf" class="box row"><input name="n" placeholder="Skill name, e.g. SQL" required><select name="c"><option>Technical</option><option>Soft</option></select><select name="l"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><button>Add skill</button></form>
 <div class="box">${S.skills.length?S.skills.map((s,i)=>`<div class="item"><div><b>${esc(s.n)}</b> <span class="tag">${s.c}, ${s.l}, ${s.h} h</span></div><div class="row"><input type="range" min="0" max="100" value="${s.p}" data-prog="${i}" aria-label="Progress for ${esc(s.n)}"><b>${s.p}%</b><button class="ghost" data-hr="${i}">Log 1 hour</button><button class="del" data-del="${i}" aria-label="Delete ${esc(s.n)}">Delete</button></div>${bar(s.p)}</div>`).join(""):"<p>No skills yet. Add your first skill above.</p>"}</div>`}
function goals(){
 const t=today();
 return `<h1>Goals & tasks</h1><form id="gf" class="box row"><input name="t" placeholder="e.g. Complete 5 Java programs" required style="flex:1"><select name="k"><option>Daily</option><option>Weekly</option></select><input name="d" type="date"><button>Add goal</button></form>
 <div class="box">${S.tasks.length?S.tasks.map((x,i)=>`<div class="item"><label><input type="checkbox" data-tk="${i}" ${x.d?"checked":""}> <span class="${x.d?"done":""}">${esc(x.t)}</span> <span class="tag">${x.k}</span></label><span class="${!x.d&&x.due&&x.due<t?"over":"tag"}">${x.d?"Completed":x.due?(x.due<t?"Overdue: ":"Due: ")+x.due:"No deadline"} <button class="del" data-dt="${i}">Delete</button></span></div>`).join(""):"<p>No goals yet. Set a daily or weekly target above.</p>"}</div>`}
function quizV(){
 if(!quiz)return `<h1>Java quiz</h1><div class="box"><p>${QUIZ.length} multiple-choice questions. Your score is saved and feeds your career readiness.</p><button id="qs">Start quiz</button></div>${hist()}`;
 if(quiz.i>=QUIZ.length){return `<h1>Quiz finished</h1><div class="box"><h2>${quiz.s} / ${QUIZ.length}</h2><p>${quiz.s==QUIZ.length?"Perfect score.":"Review the questions you missed and try again."}</p><button id="qs">Retake quiz</button></div>${hist()}`}
 const q=QUIZ[quiz.i];
 return `<h1>Question ${quiz.i+1} of ${QUIZ.length}</h1><div class="box"><h3>${esc(q[0])}</h3>${q[1].map((o,j)=>`<button class="opt ${quiz.a!=null?(j==q[2]?"right":j==quiz.a?"wrong":""):""}" data-qa="${j}" ${quiz.a!=null?"disabled":""}>${esc(o)}</button>`).join("")}${quiz.a!=null?`<p>${quiz.a==q[2]?"Correct.":"Incorrect. The right answer is "+esc(q[1][q[2]])+"."}</p><button id="qn">${quiz.i+1<QUIZ.length?"Next question":"See score"}</button>`:""}</div>`}
function hist(){return S.quizzes.length?`<div class="box"><h3>Previous results</h3><div class="scroll"><table><tr><th>Date</th><th>Score</th></tr>${S.quizzes.slice().reverse().map(q=>`<tr><td>${q.d}</td><td>${q.s}/${q.t}</td></tr>`).join("")}</table></div></div>`:""}
function analytics(){
 const so=[...S.skills].sort((a,b)=>b.p-a.p),tot=Object.values(S.log).reduce((a,b)=>a+b,0),w=Object.entries(S.log).filter(([d])=>d>=dayAgo(6)).reduce((a,[,v])=>a+v,0),pw=Object.entries(S.log).filter(([d])=>d<dayAgo(6)&&d>=dayAgo(13)).reduce((a,[,v])=>a+v,0);
 return `<h1>Analytics</h1><div class="grid"><div class="box stat"><b>${tot}</b><span>Total hours</span></div><div class="box stat"><b>${w}</b><span>Hours this week</span></div><div class="box stat"><b>${w-pw>=0?"+":""}${w-pw}</b><span>Change vs last week (h)</span></div><div class="box stat"><b>${S.quizzes.length?quizAvg()+"%":"–"}</b><span>Average quiz score</span></div></div>
 <div class="box"><h3>Skill-wise progress</h3>${so.map(s=>`<div class="item"><span>${esc(s.n)}</span><b>${s.p}%</b>${bar(s.p)}</div>`).join("")||"<p>Add skills to see charts.</p>"}</div>
 <div class="box"><p><b>Strongest:</b> ${so[0]?esc(so[0].n)+" ("+so[0].p+"%)":"–"}<br><b>Needs work:</b> ${so.length?esc(so[so.length-1].n)+" ("+so[so.length-1].p+"%)":"–"}</p></div>
 <div class="box"><h3>Hours in the last 7 days</h3>${weekBars()}</div>`}
function profile(){const b=badges();return `<h1>Profile</h1><form id="pf" class="box row"><input name="n" value="${esc(S.user.n)}" required><input name="e" type="email" value="${esc(S.user.e)}" required><button>Save profile</button></form>
 <div class="box"><h3>Achievements</h3>${b.length?b.map(x=>`<div class="item"><span>${esc(x)}</span></div>`).join(""):"<p>No badges yet. Keep a streak, finish a skill or ace a quiz.</p>"}${S.skills.filter(s=>s.p>=100).map(s=>`<p><button class="ghost" data-cert="${esc(s.n)}">Download certificate for ${esc(s.n)}</button></p>`).join("")}</div>`}
const COURSES=[
["Java","Java Programming Fundamentals","Beginner",["Syntax, variables and data types","Control flow and loops","Methods and arrays","OOP: classes and objects","Inheritance and interfaces","Exceptions and collections"]],
["Python","Python for Beginners","Beginner",["Setup and first program","Variables, lists and dictionaries","Conditions and loops","Functions and modules","File handling","Mini project: expense tracker"]],
["C Programming","C Programming Essentials","Beginner",["Structure of a C program","Operators and control statements","Functions and recursion","Arrays and strings","Pointers","Structures and file I/O"]],
["HTML & CSS","Build Responsive Web Pages","Beginner",["HTML structure and semantic tags","Forms and tables","CSS selectors and the box model","Flexbox and Grid","Responsive design","Mini project: portfolio page"]],
["JavaScript","JavaScript for the Web","Intermediate",["Variables, functions and scope","Arrays and objects","DOM manipulation","Events and forms","Fetch and async code","Mini project: to-do app"]],
["SQL","SQL and Databases","Beginner",["Tables, keys and relationships","SELECT and filtering","Joins","Aggregation and GROUP BY","Insert, update and delete","Design a student database"]],
["Data Structures","Data Structures in Practice","Intermediate",["Complexity and Big O","Stacks and queues","Linked lists","Trees and BST","Hashing","Sorting and searching"]],
["Communication Skills","Professional Communication","Beginner",["Active listening","Writing clear emails","Presentation basics","Group discussion skills","Resume and profile writing","Mock interview practice"]]];
function sk(n){return S.skills.find(s=>s.n.toLowerCase()==n.toLowerCase())}
function ensureSkill(c){let s=sk(c[0]);if(!s){s={n:c[0],c:c[0]=="Communication Skills"?"Soft":"Technical",l:c[2],p:0,h:0};S.skills.push(s)}return s}
function coursesOld(){const CO=S.co=S.co||{};
 const rec=COURSES.map((c,i)=>i).filter(i=>!CO[COURSES[i][0]]).sort((a,b)=>(sk(COURSES[a][0])?sk(COURSES[a][0]).p:101)-(sk(COURSES[b][0])?sk(COURSES[b][0]).p:101)).slice(0,2);
 return `<h1>Courses</h1><p class="tag">Each course matches one of your skills. Tick off lessons and the skill progress updates for you.</p>
 <div class="box"><h3>Recommended for you</h3>${rec.length?rec.map(i=>`<div class="item"><span><b>${COURSES[i][1]}</b> <span class="tag">${sk(COURSES[i][0])?"Your "+COURSES[i][0]+" skill is at "+sk(COURSES[i][0]).p+"%":"New skill to add"}</span></span><button data-en="${i}">Enroll</button></div>`).join(""):"<p>You are enrolled in every course. Keep going.</p>"}</div>
 ${COURSES.map((c,i)=>{const d=CO[c[0]],n=c[3].length,done=d?d.length:0,p=Math.round(done/n*100);return `<div class="box"><h3>${c[1]}</h3><p class="tag">Skill: ${c[0]}, ${c[2]}, ${n} lessons</p>${d?bar(p)+`<p>${done} of ${n} lessons done${done==n?". Course completed.":""}</p>`+c[3].map((t,j)=>`<div class="item"><label><input type="checkbox" data-ct="${i}|${j}" ${d.includes(j)?"checked":""}> <span class="${d.includes(j)?"done":""}">${t}</span></label></div>`).join(""):`<button data-en="${i}">Enroll</button>`}</div>`}).join("")}`}
let cur=null;
const LESSONS={
"Java":[
["Every Java program lives inside a class and starts running at main. Variables need a type: int, double, boolean, char or String.",`public class Hello {
  public static void main(String[] a) {
    int age = 20;
    String name = "Asha";
    System.out.println(name + " is " + age);
  }
}`],
["Use if/else to make decisions and for/while loops to repeat work.",`for (int i = 1; i <= 5; i++) {
  if (i % 2 == 0) System.out.println(i + " even");
  else System.out.println(i + " odd");
}`],
["Methods group reusable code. An array holds many values of the same type, counted from index 0.",`static int sum(int[] n) {
  int t = 0;
  for (int x : n) t += x;
  return t;
}
int[] marks = {70, 85, 90};
System.out.println(sum(marks));`],
["A class is a blueprint and an object is one instance of it. Fields store data, methods define behaviour, and a constructor sets up a new object.",`class Student {
  String name; int score;
  Student(String n, int s) { name = n; score = s; }
  void show() { System.out.println(name + ": " + score); }
}
new Student("Ravi", 88).show();`],
["Inheritance lets a class reuse another with extends. An interface lists methods that a class promises to provide.",`interface Skill { void learn(); }
class Person { String name; }
class Coder extends Person implements Skill {
  public void learn() { System.out.println("Coding"); }
}`],
["try/catch handles runtime errors without crashing. ArrayList and HashMap are the collections you will use most.",`try { int x = 10 / 0; }
catch (ArithmeticException e) { System.out.println("Cannot divide by zero"); }
ArrayList<String> list = new ArrayList<>();
list.add("Java");
HashMap<String,Integer> m = new HashMap<>();
m.put("Java", 75);`]],
"Python":[
["Python runs line by line with no main method needed. Install Python, then use print to show output.",`print("Hello, Python")
name = "Asha"
print("Welcome", name)`],
["A list keeps ordered items and a dictionary stores key-value pairs.",`skills = ["Java", "SQL"]
skills.append("Python")
progress = {"Java": 75, "SQL": 90}
print(progress["SQL"])`],
["Indentation defines blocks. Use if for decisions and for or while for loops.",`for s in skills:
    if progress.get(s, 0) >= 70:
        print(s, "is strong")
    else:
        print(s, "needs work")`],
["Functions use def. Modules let you import code written by others.",`import math
def area(r):
    return math.pi * r * r
print(round(area(3), 2))`],
["Use open with a with-block so the file always closes.",`with open("notes.txt", "w") as f:
    f.write("Learn Python daily")
with open("notes.txt") as f:
    print(f.read())`],
["Combine everything: store expenses in a list of dictionaries and total them.",`expenses = [{"item": "Book", "cost": 300}, {"item": "Pen", "cost": 20}]
total = sum(e["cost"] for e in expenses)
print("Total:", total)`]],
"C Programming":[
["A C program has headers, a main function and statements ending with semicolons.",`#include <stdio.h>
int main() {
    printf("Hello, C\n");
    return 0;
}`],
["Operators work on values, and if, switch and loops control the flow.",`int n = 5;
for (int i = 1; i <= n; i++) {
    if (i % 2 == 0) printf("%d even\n", i);
}`],
["A function has a return type, a name and parameters. Recursion is a function calling itself.",`int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}`],
["An array stores values of one type. A string in C is a char array ending with a null character.",`int marks[3] = {70, 85, 90};
char name[] = "Asha";
printf("%s %d\n", name, marks[1]);`],
["A pointer stores the address of another variable. Use & to get an address and * to read through it.",`int x = 10;
int *p = &x;
*p = 20;
printf("%d\n", x);  /* prints 20 */`],
["A struct groups related data. The stdio functions fopen, fprintf and fclose handle files.",`struct Student { char name[20]; int score; };
FILE *f = fopen("data.txt", "w");
fprintf(f, "Asha 88\n");
fclose(f);`]],
"HTML & CSS":[
["HTML describes the structure of a page. Semantic tags such as header, main and footer say what each part means.",`<header><h1>My Portfolio</h1></header>
<main>
  <p>Hello, I am learning web design.</p>
</main>
<footer>2026</footer>`],
["Forms collect input and tables show data in rows and columns.",`<form>
  <label>Name <input name="n"></label>
  <button>Send</button>
</form>
<table><tr><th>Skill</th><th>Level</th></tr>
<tr><td>HTML</td><td>40%</td></tr></table>`],
["CSS selects elements and styles them. Every element is a box made of content, padding, border and margin.",`p { color: #333; line-height: 1.6; }
.card {
  padding: 16px;
  border: 1px solid #ccc;
  margin: 12px 0;
}`],
["Flexbox lays out items in one direction and Grid in rows and columns.",`.row { display: flex; gap: 12px; }
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}`],
["Responsive design adapts to screen size. Add the viewport tag and use media queries.",`<meta name="viewport" content="width=device-width, initial-scale=1">
@media (max-width: 600px) {
  .cards { grid-template-columns: 1fr; }
}`],
["Build a portfolio page: a header with your name, a skills section, a projects grid and a contact form, using the tools from the earlier chapters.",``]],
"JavaScript":[
["Use let and const for variables. Functions can be declared or written as arrow functions, and scope decides where a variable is visible.",`const name = "Asha";
let score = 80;
const double = n => n * 2;
console.log(name, double(score));`],
["Arrays hold lists and objects hold named properties. map and filter transform arrays.",`const skills = [{n: "Java", p: 75}, {n: "SQL", p: 90}];
const strong = skills.filter(s => s.p >= 80);
console.log(strong.map(s => s.n));`],
["The DOM is the page as a tree of objects. You can find elements and change them.",`const title = document.querySelector("h1");
title.textContent = "Updated";
title.style.color = "teal";`],
["Events let code react to clicks and typing.",`button.addEventListener("click", () => {
  console.log("Clicked");
});
form.addEventListener("submit", e => e.preventDefault());`],
["fetch gets data from a server. async and await make waiting code easy to read.",`async function load() {
  const res = await fetch("/api/skills");
  const data = await res.json();
  console.log(data);
}`],
["Build a to-do app: an input, an add button, a list in an array, and a function that redraws the list after every change.",``]],
"SQL":[
["A table stores rows of data. A primary key identifies each row, and a foreign key links to another table.",`CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(50),
  course VARCHAR(30)
);`],
["SELECT reads data. WHERE filters rows and ORDER BY sorts them.",`SELECT name, course
FROM students
WHERE course = 'Java'
ORDER BY name;`],
["A JOIN combines rows from two tables that share a key.",`SELECT s.name, m.score
FROM students s
JOIN marks m ON m.student_id = s.id;`],
["Aggregate functions summarise data. GROUP BY computes them for each group.",`SELECT course, COUNT(*) AS total, AVG(score) AS average
FROM marks
GROUP BY course;`],
["INSERT adds rows, UPDATE changes them and DELETE removes them. Always add WHERE to UPDATE and DELETE.",`INSERT INTO students VALUES (1, 'Asha', 'Java');
UPDATE students SET course = 'SQL' WHERE id = 1;
DELETE FROM students WHERE id = 1;`],
["Design a student database with tables for students, skills and progress, linked by foreign keys, then write queries for weak skills per student.",`SELECT s.name, k.skill, p.percent
FROM progress p
JOIN students s ON s.id = p.student_id
JOIN skills k ON k.id = p.skill_id
WHERE p.percent < 50;`]],
"Data Structures":[
["Big O describes how running time grows with input size. O(1) is constant, O(n) is linear and O(n squared) is nested loops.",`for (int i = 0; i < n; i++) { }          // O(n)
for (int i = 0; i < n; i++)
  for (int j = 0; j < n; j++) { }        // O(n^2)`],
["A stack removes the newest item first (LIFO). A queue removes the oldest first (FIFO).",`Stack<Integer> st = new Stack<>();
st.push(1); st.push(2);
st.pop();                 // 2
Queue<Integer> q = new LinkedList<>();
q.add(1); q.add(2);
q.remove();               // 1`],
["A linked list stores nodes that each point to the next one, so inserting at the front is fast.",`class Node { int val; Node next; Node(int v){ val = v; } }
Node head = new Node(1);
head.next = new Node(2);`],
["A tree has a root and children. In a binary search tree, smaller values go left and larger values go right.",`Node insert(Node r, int v) {
  if (r == null) return new Node(v);
  if (v < r.val) r.left = insert(r.left, v);
  else r.right = insert(r.right, v);
  return r;
}`],
["Hashing turns a key into an index, so a HashMap finds items in about O(1) time.",`HashMap<String,Integer> marks = new HashMap<>();
marks.put("Asha", 88);
System.out.println(marks.get("Asha"));`],
["Binary search finds a value in a sorted array by halving the range each step, which is O(log n).",`int lo = 0, hi = a.length - 1;
while (lo <= hi) {
  int mid = (lo + hi) / 2;
  if (a[mid] == key) return mid;
  if (a[mid] < key) lo = mid + 1; else hi = mid - 1;
}`]],
"Communication Skills":[
["Active listening means giving full attention, not interrupting, and repeating the key point back. Ask one clarifying question before you answer.",``],
["A clear email has a specific subject, a short opening that states your request, details in two or three short paragraphs, and a polite closing with the next step.",`Subject: Request for project review on Friday
Dear Ma'am,
I would like 15 minutes to review my Java project...
Regards, Asha`],
["Good presentations have one idea per slide, a clear opening, three main points and a short summary. Practise aloud and keep eye contact.",``],
["In a group discussion, listen first, make one point at a time, support it with an example, and agree or disagree politely.",``],
["A strong resume is one page with a short summary, skills, projects with results, education and contact details. Use action verbs such as built, designed and led.",``],
["For interviews, prepare a 30-second introduction, two project stories using situation, action and result, and questions for the interviewer. Then practise with a friend.",``]]
};
function courses(){const CO=S.co=S.co||{};
 if(cur){const c=COURSES[cur.i],d=CO[c[0]]||[],j=cur.j,L=(LESSONS[c[0]]||[])[j]||["",""],n=c[3].length;
  return `<button class="ghost" id="cb">Back to courses</button><h1>${c[1]}</h1>${bar(Math.round(d.length/n*100))}<p class="tag">${d.length} of ${n} chapters complete</p>
  <div class="reader"><div class="box">${c[3].map((t,k)=>`<button class="opt ${k==j?"right":""}" data-ch="${k}">${d.includes(k)?"Done: ":""}Chapter ${k+1}. ${t}</button>`).join("")}</div>
  <div class="box"><h2>Chapter ${j+1}. ${c[3][j]}</h2><p>${L[0]}</p>${L[1]?`<pre>${esc(L[1])}</pre>`:""}<div class="row"><button class="ghost" id="pv" ${j==0?"disabled":""}>Previous</button><button id="md" ${d.includes(j)?"disabled":""}>${d.includes(j)?"Chapter completed":"Mark chapter complete"}</button><button class="ghost" id="nx" ${j==n-1?"disabled":""}>Next</button></div></div></div>`}
 return `<h1>Courses</h1><p class="tag">Open a course, read each chapter, and mark it complete. Your skill progress updates automatically.</p>
 ${COURSES.map((c,i)=>{const d=CO[c[0]],n=c[3].length,done=d?d.length:0;return `<div class="box"><h3>${c[1]}</h3><p class="tag">Skill: ${c[0]}, ${c[2]}, ${n} chapters</p>${d?bar(Math.round(done/n*100)):""}<p>${c[3].map((t,k)=>`${k+1}. ${t}`).join("<br>")}</p><button data-open="${i}">${done==n?"Review course":done?"Continue learning":"Start learning"}</button></div>`}).join("")}`}
function admin(){
 const rows=[{n:S.user.n+" (you)",p:avgProg(),h:Object.values(S.log).reduce((a,b)=>a+b,0)},...SAMPLE];
 return `<h1>Students</h1><p class="tag">Sample cohort for demonstration. Students below 50% are flagged.</p><div class="box scroll"><table><tr><th>Student</th><th>Progress</th><th>Hours</th><th>Status</th></tr>${rows.map(s=>`<tr><td>${esc(s.n)}</td><td style="min-width:140px">${s.p}%${bar(s.p)}</td><td>${s.h}</td><td class="${s.p<50?"over":""}">${s.p<50?"Needs improvement":"On track"}</td></tr>`).join("")}</table></div>`}
function bind(m){
 const $=s=>m.querySelector(s),$$=s=>m.querySelectorAll(s);
 $$("[data-open]").forEach(el=>el.onclick=()=>{const i=+el.dataset.open,c=COURSES[i];S.co=S.co||{};const d=S.co[c[0]]=S.co[c[0]]||[];ensureSkill(c);let j=c[3].findIndex((_,k)=>!d.includes(k));if(j<0)j=0;cur={i,j};save();scrollTo(0,0);render()});
 if($("#cb"))$("#cb").onclick=()=>{cur=null;render()};
 $$("[data-ch]").forEach(el=>el.onclick=()=>{cur.j=+el.dataset.ch;scrollTo(0,0);render()});
 if($("#pv"))$("#pv").onclick=()=>{cur.j--;scrollTo(0,0);render()};
 if($("#nx"))$("#nx").onclick=()=>{cur.j++;scrollTo(0,0);render()};
 if($("#md"))$("#md").onclick=()=>{const c=COURSES[cur.i],d=S.co[c[0]],s=ensureSkill(c);if(!d.includes(cur.j)){d.push(cur.j);logHours(1);s.h++}s.p=Math.round(d.length/c[3].length*100);save();toast(d.length==c[3].length?"Course completed":"Chapter completed");if(cur.j<c[3].length-1)cur.j++;scrollTo(0,0);render()};
 $$("[data-en]").forEach(el=>el.onclick=()=>{const c=COURSES[el.dataset.en];S.co=S.co||{};S.co[c[0]]=[];ensureSkill(c);save();toast("Enrolled in "+c[1]);render()});
 $$("[data-ct]").forEach(el=>el.onchange=()=>{const[i,j]=el.dataset.ct.split("|").map(Number),c=COURSES[i],d=S.co[c[0]],s=ensureSkill(c);if(el.checked){if(!d.includes(j)){d.push(j);logHours(1);s.h++}}else{const k=d.indexOf(j);if(k>-1)d.splice(k,1)}s.p=Math.round(d.length/c[3].length*100);save();toast(d.length==c[3].length?"Course completed":"Progress updated");render()});
 if($("#sf"))$("#sf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);S.skills.push({n:f.get("n"),c:f.get("c"),l:f.get("l"),p:0,h:0});save();toast("Skill added");render()};
 $$("[data-prog]").forEach(el=>el.onchange=()=>{const s=S.skills[el.dataset.prog];s.p=+el.value;logHours(0.25);save();toast(s.p>=100?"Skill completed":"Progress updated");render()});
 $$("[data-hr]").forEach(el=>el.onclick=()=>{S.skills[el.dataset.hr].h++;logHours(1);save();toast("1 hour logged");render()});
 $$("[data-del]").forEach(el=>el.onclick=()=>{S.skills.splice(el.dataset.del,1);save();render()});
 if($("#gf"))$("#gf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);S.tasks.push({t:f.get("t"),k:f.get("k"),due:f.get("d"),d:false});save();toast("Goal added");render()};
 $$("[data-tk]").forEach(el=>el.onchange=()=>{S.tasks[el.dataset.tk].d=el.checked;save();if(el.checked)toast("Goal completed");render()});
 $$("[data-dt]").forEach(el=>el.onclick=()=>{S.tasks.splice(el.dataset.dt,1);save();render()});
 if($("#qs"))$("#qs").onclick=()=>{quiz={i:0,s:0,a:null};render()};
 $$("[data-qa]").forEach(el=>el.onclick=()=>{quiz.a=+el.dataset.qa;if(quiz.a==QUIZ[quiz.i][2])quiz.s++;render()});
 if($("#qn"))$("#qn").onclick=()=>{quiz.i++;quiz.a=null;if(quiz.i>=QUIZ.length){S.quizzes.push({d:today(),s:quiz.s,t:QUIZ.length});logHours(0.25);save()}render()};
 if($("#pf"))$("#pf").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);S.user.n=f.get("n");S.user.e=f.get("e");save();toast("Profile saved");render()};
 $$("[data-cert]").forEach(el=>el.onclick=()=>{const t=`Certificate of completion\n\n${S.user.n} has completed the skill: ${el.dataset.cert}\nDate: ${today()}`;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/plain"}));a.download="certificate.txt";a.click()});
}
window.addEventListener("hashchange",()=>{view=location.hash.slice(1)||"dashboard";if(view!="quiz")quiz=null;cur=null;render()});
view=location.hash.slice(1)||"dashboard";render();
