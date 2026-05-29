import type { CodeTemplate } from "@/store/code-store";

export const templates: CodeTemplate[] = [
  {
    name: "Welcome",
    html: `<div class="container">
  <h1>Hello, Code Playground!</h1>
  <p>Start editing to see live changes</p>
  <button id="clickMe">Click Me</button>
  <div id="output"></div>
</div>`,
    css: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.container {
  text-align: center;
  padding: 2rem;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(to right, #f7797d, #FBD786, #C6FFDD);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

p {
  color: #a0a0b0;
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

button {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 12px 32px;
  font-size: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

button:active {
  transform: translateY(0);
}

#output {
  margin-top: 1.5rem;
  font-size: 1.2rem;
  min-height: 2rem;
  color: #C6FFDD;
}`,
    javascript: `let count = 0;
const btn = document.getElementById('clickMe');
const output = document.getElementById('output');

btn.addEventListener('click', () => {
  count++;
  output.textContent = \`Clicked \${count} time\${count !== 1 ? 's' : ''}! 🎉\`;
  console.log('Button clicked! Count:', count);
});

console.log('JavaScript loaded successfully!');
console.info('Edit the code and see live changes');`,
  },
  {
    name: "Clock",
    html: `<div class="clock-container">
  <div class="clock">
    <div class="time" id="time">00:00:00</div>
    <div class="date" id="date">Loading...</div>
  </div>
</div>`,
    css: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #0a0a0a;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clock-container {
  text-align: center;
}

.clock {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 24px;
  padding: 3rem 4rem;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.time {
  font-size: 5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(to bottom, #fff, #888);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.date {
  font-size: 1.2rem;
  color: #888;
  margin-top: 0.5rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}`,
    javascript: `function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  document.getElementById('time').textContent = \`\${hours}:\${minutes}:\${seconds}\`;
  
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('date').textContent = now.toLocaleDateString('en-US', options);
}

updateClock();
setInterval(updateClock, 1000);
console.log('Clock started!');`,
  },
  {
    name: "Todo App",
    html: `<div class="app">
  <h1>Todo List</h1>
  <div class="input-group">
    <input type="text" id="todoInput" placeholder="Add a new task..." />
    <button id="addBtn">Add</button>
  </div>
  <ul id="todoList"></ul>
  <div class="stats" id="stats"></div>
</div>`,
    css: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #1a1a2e;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.app {
  background: #16213e;
  border-radius: 16px;
  padding: 2rem;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

h1 {
  color: #e94560;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
}

.input-group {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #0f3460;
  border-radius: 8px;
  background: #1a1a2e;
  color: #fff;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.3s;
}

input:focus {
  border-color: #e94560;
}

button {
  padding: 12px 24px;
  background: #e94560;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

button:hover {
  background: #c81d4e;
  transform: scale(1.05);
}

ul {
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 12px;
  margin-bottom: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: #fff;
  transition: all 0.3s;
}

li:hover {
  background: rgba(255, 255, 255, 0.1);
}

li.done {
  opacity: 0.5;
  text-decoration: line-through;
}

li .delete-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: #e94560;
  cursor: pointer;
  padding: 4px 8px;
  font-size: 1.2rem;
}

li .delete-btn:hover {
  transform: scale(1.2);
}

.stats {
  margin-top: 1rem;
  color: #888;
  font-size: 0.9rem;
  text-align: center;
}`,
    javascript: `const input = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const list = document.getElementById('todoList');
const stats = document.getElementById('stats');

let todos = [];

function render() {
  list.innerHTML = '';
  todos.forEach((todo, index) => {
    const li = document.createElement('li');
    if (todo.done) li.classList.add('done');
    li.innerHTML = \`
      <input type="checkbox" \${todo.done ? 'checked' : ''} />
      <span>\${todo.text}</span>
      <button class="delete-btn">&times;</button>
    \`;
    li.querySelector('input[type=checkbox]').addEventListener('change', () => {
      todos[index].done = !todos[index].done;
      render();
    });
    li.querySelector('.delete-btn').addEventListener('click', () => {
      todos.splice(index, 1);
      render();
      console.log('Task removed');
    });
    list.appendChild(li);
  });
  
  const done = todos.filter(t => t.done).length;
  stats.textContent = todos.length > 0 ? \`\${done} of \${todos.length} tasks completed\` : 'No tasks yet';
}

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = '';
  render();
  console.log('Task added:', text);
}

addBtn.addEventListener('click', addTodo);
input.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTodo();
});

render();
console.log('Todo App loaded!');`,
  },
  {
    name: "Animation",
    html: `<div class="scene">
  <div class="cube">
    <div class="face front">Front</div>
    <div class="face back">Back</div>
    <div class="face right">Right</div>
    <div class="face left">Left</div>
    <div class="face top">Top</div>
    <div class="face bottom">Bottom</div>
  </div>
</div>
<div class="controls">
  <label>Speed: <input type="range" id="speed" min="1" max="10" value="3" /></label>
  <button id="toggleBtn">Pause</button>
</div>`,
    css: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #111;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  gap: 2rem;
}

.scene {
  width: 200px;
  height: 200px;
  perspective: 600px;
}

.cube {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  animation: rotate 4s infinite linear;
}

.cube.paused {
  animation-play-state: paused;
}

.face {
  position: absolute;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
}

.front  { background: rgba(233, 69, 96, 0.7);  transform: translateZ(100px); }
.back   { background: rgba(15, 52, 96, 0.7);   transform: rotateY(180deg) translateZ(100px); }
.right  { background: rgba(102, 126, 234, 0.7); transform: rotateY(90deg) translateZ(100px); }
.left   { background: rgba(198, 255, 221, 0.5);  transform: rotateY(-90deg) translateZ(100px); color: #333; }
.top    { background: rgba(251, 215, 134, 0.7);  transform: rotateX(90deg) translateZ(100px); color: #333; }
.bottom { background: rgba(247, 121, 125, 0.7); transform: rotateX(-90deg) translateZ(100px); }

@keyframes rotate {
  from { transform: rotateX(0) rotateY(0); }
  to   { transform: rotateX(360deg) rotateY(360deg); }
}

.controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  background: rgba(255,255,255,0.1);
  padding: 1rem 1.5rem;
  border-radius: 12px;
}

input[type="range"] {
  accent-color: #e94560;
}

button {
  padding: 8px 20px;
  background: #e94560;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

button:hover {
  background: #c81d4e;
}`,
    javascript: `const cube = document.querySelector('.cube');
const speedSlider = document.getElementById('speed');
const toggleBtn = document.getElementById('toggleBtn');
let isPaused = false;

speedSlider.addEventListener('input', (e) => {
  const speed = 11 - parseInt(e.target.value);
  cube.style.animationDuration = speed + 's';
  console.log('Speed changed:', e.target.value);
});

toggleBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  cube.classList.toggle('paused');
  toggleBtn.textContent = isPaused ? 'Resume' : 'Pause';
  console.log(isPaused ? 'Animation paused' : 'Animation resumed');
});

console.log('3D Cube animation loaded!');`,
  },
  {
    name: "Blank",
    html: ``,
    css: ``,
    javascript: ``,
  },
];
