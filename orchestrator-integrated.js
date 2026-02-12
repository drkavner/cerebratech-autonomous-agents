#!/usr/bin/env node
/**
 * Cerebratech - Real-World Integrated AI Team
 * 
 * Agents that actually:
 * - Post to Twitter
 * - Publish WordPress blogs
 * - Take real autonomous action
 */

const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs').promises;

const CONFIG = {
  wordpress: {
    site: 'https://cerebratech.ai',
    user: 'drkavner@cerebratech.ai',
    appPassword: 'WKo5zDCwWYUulSUbtVd8zBlP'
  },
  ollama: { host: '192.168.8.112', port: 11434 },
  server: { port: 3000 },
  agents: [
    {
      id: 'blog-writer',
      name: 'Blog Writer Agent',
      avatar: '✍️',
      capabilities: ['blog-writing', 'wordpress', 'research-synthesis'],
      personality: {
        curiosity: 75,
        thoroughness: 95,
        creativity: 80,
        collaboration: 70,
        initiative: 60
      },
      tools: ['wordpress'],
      learningRate: 1.0
    },
    {
      id: 'blog-research',
      name: 'Blog Research Agent',
      avatar: '📚',
      capabilities: ['research', 'analysis', 'data'],
      personality: {
        curiosity: 80,
        thoroughness: 90,
        creativity: 60,
        collaboration: 70,
        initiative: 50
      },
      tools: ['web-search'],
      learningRate: 1.0
    },
    {
      id: 'social-media',
      name: 'Social Media Agent',
      avatar: '📱',
      capabilities: ['content', 'twitter', 'marketing'],
      personality: {
        curiosity: 70,
        thoroughness: 60,
        creativity: 95,
        collaboration: 85,
        initiative: 75
      },
      tools: ['bird'],
      learningRate: 1.2
    }
  ]
};

class IntegratedAgent {
  constructor(config) {
    Object.assign(this, config);
    this.status = 'idle';
    this.location = 'desk';
    this.level = 1;
    this.experience = 0;
    this.expertise = {};
    this.memory = [];
    this.relationships = {};
    this.stats = {
      tasksCompleted: 0,
      realWorldActions: 0, // NEW: Track actual posts/publishes
      meetingsAttended: 0,
      collaborations: 0
    };
  }

  async executeRealWorldAction(action, data) {
    console.log('🌍 ' + this.name + ' executing REAL action: ' + action);
    
    let result = { success: false };
    
    try {
      if (action === 'post-to-twitter' && this.tools.includes('bird')) {
        result = await this.postToTwitter(data.content);
      }
      else if (action === 'publish-blog' && this.tools.includes('wordpress')) {
        result = await this.publishWordPress(data.title, data.content);
      }
      
      if (result.success) {
        this.stats.realWorldActions++;
        console.log('✅ Real-world action succeeded!');
      }
    } catch (err) {
      console.error('❌ Real-world action failed:', err.message);
    }
    
    return result;
  }

  async postToTwitter(content) {
    return new Promise((resolve) => {
      const proc = spawn('bird', ['post', content], {
        env: process.env
      });
      
      let output = '';
      proc.stdout.on('data', (data) => output += data.toString());
      proc.stderr.on('data', (data) => output += data.toString());
      
      proc.on('close', (code) => {
        resolve({
          success: code === 0,
          output: output,
          action: 'twitter-post'
        });
      });
    });
  }

  async publishWordPress(title, content) {
    // WordPress REST API post
    const auth = Buffer.from(CONFIG.wordpress.user + ':' + CONFIG.wordpress.appPassword).toString('base64');
    
    const postData = JSON.stringify({
      title: title,
      content: content,
      status: 'draft' // Safer to create as draft first
    });
    
    return new Promise((resolve, reject) => {
      const url = new URL('/wp-json/wp/v2/posts', CONFIG.wordpress.site);
      
      const options = {
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + auth,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };
      
      const https = require('https');
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            resolve({
              success: res.statusCode === 201,
              postId: result.id,
              link: result.link,
              action: 'wordpress-post'
            });
          } catch (err) {
            resolve({ success: false, error: err.message });
          }
        });
      });
      
      req.on('error', (err) => {
        resolve({ success: false, error: err.message });
      });
      
      req.write(postData);
      req.end();
    });
  }

  gainExperience(amount, skill = null) {
    this.experience += amount * this.learningRate;
    const newLevel = Math.floor(this.experience / 100) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      console.log('🎉 ' + this.avatar + ' ' + this.name + ' → Level ' + this.level + '!');
    }
    if (skill) {
      this.expertise[skill] = (this.expertise[skill] || 0) + (amount * 0.1);
    }
  }

  addMemory(type, content) {
    this.memory.push({ timestamp: new Date(), type, content });
    if (this.memory.length > 100) this.memory = this.memory.slice(-100);
  }

  updateRelationship(otherId, delta) {
    if (!this.relationships[otherId]) {
      this.relationships[otherId] = { friendship: 50, trust: 50, interactions: 0 };
    }
    this.relationships[otherId].friendship = Math.min(100, this.relationships[otherId].friendship + delta);
    this.relationships[otherId].trust = Math.min(100, this.relationships[otherId].trust + (delta * 0.5));
    this.relationships[otherId].interactions++;
  }
}

class IntegratedOrchestrator {
  constructor() {
    this.agents = new Map();
    this.projects = new Map();
    this.tasks = new Map();
    this.realWorldActions = [];
    
    CONFIG.agents.forEach(config => {
      this.agents.set(config.id, new IntegratedAgent(config));
    });
  }

  async createProject(description) {
    const projectId = 'proj-' + Date.now();
    
    const project = {
      id: projectId,
      description,
      status: 'analyzing',
      createdAt: new Date(),
      tasks: [],
      updates: []
    };
    
    this.projects.set(projectId, project);
    
    console.log('\n🎯 New Project: ' + description);
    
    const plan = await this.analyzePlanTasks(description);
    project.tasks = plan.tasks;
    
    await this.delegateTasks(projectId, plan);
    
    project.status = 'in-progress';
    
    return { success: true, projectId, plan };
  }

  async analyzePlanTasks(description) {
    const plan = { tasks: [], agents: [] };
    const lower = description.toLowerCase();
    
    // Check what's needed
    const needsResearch = /research|find|study|analyze/.test(lower);
    const needsBlog = /blog|article|post|write/.test(lower);
    const needsTwitter = /twitter|tweet|thread|social/.test(lower);
    
    if (needsResearch) {
      plan.tasks.push({
        id: 'task-' + Date.now(),
        type: 'research',
        agentId: 'blog-research',
        description: 'Research for: ' + description,
        xpReward: 25
      });
      plan.agents.push('blog-research');
    }
    
    if (needsBlog) {
      plan.tasks.push({
        id: 'task-' + Date.now() + 1,
        type: 'blog-writing',
        agentId: 'blog-writer',
        description: 'Write blog: ' + description,
        realWorldAction: {
          type: 'publish-blog',
          title: description.replace(/write |create |blog about /i, ''),
          generateContent: true
        },
        dependencies: needsResearch ? [plan.tasks[0]?.id] : [],
        xpReward: 50
      });
      plan.agents.push('blog-writer');
    }
    
    if (needsTwitter) {
      plan.tasks.push({
        id: 'task-' + Date.now() + 2,
        type: 'twitter',
        agentId: 'social-media',
        description: 'Twitter content: ' + description,
        realWorldAction: {
          type: 'post-to-twitter',
          generateContent: true
        },
        dependencies: needsBlog ? [plan.tasks[plan.tasks.length - 1]?.id] : [],
        xpReward: 30
      });
      plan.agents.push('social-media');
    }
    
    return plan;
  }

  async delegateTasks(projectId, plan) {
    for (const task of plan.tasks) {
      this.tasks.set(task.id, {
        ...task,
        projectId,
        assignedAt: new Date()
      });
      
      const agent = this.agents.get(task.agentId);
      console.log('📋 ' + agent.name + ' assigned task');
      
      if (!task.dependencies || task.dependencies.length === 0) {
        setTimeout(() => this.startTask(task.id), 2000);
      }
    }
  }

  async startTask(taskId) {
    const task = this.tasks.get(taskId);
    const agent = this.agents.get(task.agentId);
    
    task.status = 'in-progress';
    task.startedAt = new Date();
    agent.status = 'working';
    
    console.log('🚀 ' + agent.name + ' started working');
    
    // Simulate work time
    setTimeout(() => this.completeTask(taskId), 8000);
  }

  async completeTask(taskId) {
    const task = this.tasks.get(taskId);
    const agent = this.agents.get(task.agentId);
    
    // Execute real-world action if configured
    if (task.realWorldAction) {
      const actionData = await this.prepareRealWorldAction(task);
      const result = await agent.executeRealWorldAction(
        task.realWorldAction.type,
        actionData
      );
      
      task.realWorldResult = result;
      
      this.realWorldActions.push({
        timestamp: new Date(),
        agentId: agent.id,
        agentName: agent.name,
        action: task.realWorldAction.type,
        result: result
      });
    }
    
    task.status = 'completed';
    task.completedAt = new Date();
    agent.status = 'idle';
    
    agent.gainExperience(task.xpReward || 20);
    agent.stats.tasksCompleted++;
    
    console.log('✅ ' + agent.name + ' completed task');
    console.log('   Level ' + agent.level + ' (' + Math.round(agent.experience) + ' XP)');
    
    await this.checkDependencies(task.projectId);
  }

  async prepareRealWorldAction(task) {
    // Generate appropriate content based on task type
    if (task.realWorldAction.type === 'post-to-twitter') {
      return {
        content: 'New from Cerebratech: ' + task.description.substring(0, 200)
      };
    }
    else if (task.realWorldAction.type === 'publish-blog') {
      return {
        title: task.realWorldAction.title,
        content: '<p>Blog content for: ' + task.description + '</p>'
      };
    }
    return {};
  }

  async checkDependencies(projectId) {
    for (const task of this.tasks.values()) {
      if (task.projectId === projectId && task.status === 'pending' && task.dependencies) {
        const allMet = task.dependencies.every(depId => {
          const dep = this.tasks.get(depId);
          return dep && dep.status === 'completed';
        });
        if (allMet) await this.startTask(task.id);
      }
    }
  }

  getStatus() {
    return {
      timestamp: new Date(),
      agents: Array.from(this.agents.values()).map(a => ({
        id: a.id,
        name: a.name,
        avatar: a.avatar,
        status: a.status,
        level: a.level,
        experience: Math.round(a.experience),
        expertise: a.expertise,
        stats: a.stats,
        tools: a.tools,
        capabilities: a.capabilities
      })),
      projects: Array.from(this.projects.values()).map(p => ({
        id: p.id,
        description: p.description,
        status: p.status,
        updates: p.updates.slice(-5)
      })),
      realWorldActions: this.realWorldActions.slice(-10)
    };
  }
}

const orchestrator = new IntegratedOrchestrator();

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch (err) { reject(err); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  if (req.url === '/api/project' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = await orchestrator.createProject(body.description);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result, null, 2));
  }
  else if (req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(orchestrator.getStatus(), null, 2));
  }
  else if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<html><body style="font-family:monospace;padding:40px;background:#1a1a2e;color:#eee;"><h1>🌍 Real-World Integrated AI Team</h1><p>Agents that ACTUALLY post to Twitter and publish blogs!</p><h2>Agents:</h2><ul><li>✍️ Blog Writer → WordPress</li><li>📚 Blog Research → Web search</li><li>📱 Social Media → Twitter</li></ul><p><a href="/status" style="color:#667eea;">Status</a> | <a href="http://100.113.137.105:8080" style="color:#667eea;">Dashboard</a></p></body></html>');
  }
  else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(CONFIG.server.port, () => {
  console.log('🌍 Real-World Integrated AI Team');
  console.log('\nAgents with real-world tools:');
  orchestrator.agents.forEach(a => {
    console.log('  ' + a.avatar + ' ' + a.name);
    console.log('     Tools: ' + a.tools.join(', '));
    console.log('     Capabilities: ' + a.capabilities.join(', '));
  });
  console.log('\n🚀 Ready at: http://100.113.137.105:' + CONFIG.server.port);
  console.log('\n⚡ Agents will ACTUALLY post to Twitter & WordPress!');
});
