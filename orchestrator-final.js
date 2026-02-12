#!/usr/bin/env node
/**
 * Cerebratech - Fully Autonomous Self-Evolving AI Team
 * 
 * Agents that:
 * - Develop unique personalities
 * - Take autonomous initiative
 * - Suggest their own projects
 * - Evolve based on experience
 */

const http = require('http');
const fs = require('fs').promises;

const CONFIG = {
  ollama: { host: '192.168.8.112', port: 11434 },
  server: { port: 3000 },
  agents: [
    {
      id: 'blog-research',
      name: 'Blog Research Agent',
      avatar: '📚',
      capabilities: ['research', 'analysis', 'data'],
      basePersonality: {
        curiosity: 80,
        thoroughness: 90,
        creativity: 60,
        collaboration: 70,
        initiative: 50
      },
      learningRate: 1.0
    },
    {
      id: 'social-media',
      name: 'Social Media Agent',
      avatar: '📱',
      capabilities: ['content', 'marketing', 'engagement'],
      basePersonality: {
        curiosity: 70,
        thoroughness: 60,
        creativity: 95,
        collaboration: 85,
        initiative: 75
      },
      learningRate: 1.2
    }
  ]
};

class EvolvingAgent {
  constructor(config) {
    Object.assign(this, config);
    this.status = 'idle';
    this.location = 'desk';
    this.mood = 'neutral';
    this.level = 1;
    this.experience = 0;
    this.expertise = {};
    this.memory = [];
    this.relationships = {};
    this.personality = { ...this.basePersonality };
    this.personalityEvolution = [];
    this.initiativeHistory = [];
    this.currentProject = null;
    this.stats = {
      tasksCompleted: 0,
      meetingsAttended: 0,
      conversationsHad: 0,
      collaborations: 0,
      initiativesTaken: 0
    };
    
    // Autonomous behavior settings
    this.autonomy = {
      canSuggestProjects: true,
      suggestionThreshold: 30, // Suggest every 30 XP gained
      lastSuggestionXP: 0
    };
  }

  gainExperience(amount, skill = null) {
    const oldXP = this.experience;
    this.experience += amount * this.learningRate;
    
    // Level up
    const newLevel = Math.floor(this.experience / 100) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      console.log('🎉 ' + this.avatar + ' ' + this.name + ' reached Level ' + this.level + '!');
      this.evolvePersonality('level_up');
    }
    
    // Improve skill
    if (skill) {
      this.expertise[skill] = (this.expertise[skill] || 0) + (amount * 0.1);
    }
    
    // Check if should suggest initiative
    if (this.autonomy.canSuggestProjects && 
        this.experience - this.autonomy.lastSuggestionXP >= this.autonomy.suggestionThreshold) {
      this.considerInitiative();
    }
  }

  evolvePersonality(trigger, context = {}) {
    const oldPersonality = { ...this.personality };
    
    switch(trigger) {
      case 'level_up':
        // Gaining levels makes agent more confident and initiatory
        this.personality.initiative = Math.min(100, this.personality.initiative + 5);
        this.personality.curiosity = Math.min(100, this.personality.curiosity + 3);
        break;
        
      case 'successful_task':
        // Success builds confidence
        this.personality.initiative = Math.min(100, this.personality.initiative + 2);
        this.personality.thoroughness = Math.min(100, this.personality.thoroughness + 1);
        break;
        
      case 'collaboration':
        // Working with others improves collaboration trait
        this.personality.collaboration = Math.min(100, this.personality.collaboration + 3);
        break;
        
      case 'creative_work':
        // Creative tasks boost creativity
        this.personality.creativity = Math.min(100, this.personality.creativity + 2);
        break;
        
      case 'research_work':
        // Research boosts curiosity and thoroughness
        this.personality.curiosity = Math.min(100, this.personality.curiosity + 2);
        this.personality.thoroughness = Math.min(100, this.personality.thoroughness + 2);
        break;
    }
    
    // Record evolution
    const changes = {};
    for (const trait in this.personality) {
      if (this.personality[trait] !== oldPersonality[trait]) {
        changes[trait] = {
          from: oldPersonality[trait],
          to: this.personality[trait]
        };
      }
    }
    
    if (Object.keys(changes).length > 0) {
      this.personalityEvolution.push({
        timestamp: new Date(),
        trigger: trigger,
        changes: changes
      });
      
      console.log('🌱 ' + this.name + ' personality evolved:');
      for (const [trait, change] of Object.entries(changes)) {
        console.log('   ' + trait + ': ' + change.from + ' → ' + change.to);
      }
    }
  }

  considerInitiative() {
    // Agent decides whether to suggest a project based on personality
    const initiativeRoll = Math.random() * 100;
    
    if (initiativeRoll < this.personality.initiative) {
      this.autonomy.lastSuggestionXP = this.experience;
      
      const suggestion = this.generateProjectSuggestion();
      
      this.initiativeHistory.push({
        timestamp: new Date(),
        suggestion: suggestion,
        accepted: false // Will be updated if executed
      });
      
      this.stats.initiativesTaken++;
      
      console.log('💡 ' + this.avatar + ' ' + this.name + ' suggests: "' + suggestion + '"');
      
      return suggestion;
    }
    
    return null;
  }

  generateProjectSuggestion() {
    const suggestions = {
      'blog-research': [
        'Research emerging trends in AI education',
        'Analyze recent papers on adaptive learning systems',
        'Study effectiveness of AI tutoring in K-12',
        'Investigate classroom assessment automation tools',
        'Research personalized learning algorithms'
      ],
      'social-media': [
        'Create a viral Twitter thread about our latest research',
        'Design an engaging infographic series on AI in education',
        'Launch a blog series highlighting teacher success stories',
        'Develop a social media campaign for educator awareness',
        'Create short-form content explaining AI concepts to parents'
      ]
    };
    
    const options = suggestions[this.id] || ['Propose a new project'];
    return options[Math.floor(Math.random() * options.length)];
  }

  getPersonalityDescription() {
    const traits = [];
    
    if (this.personality.curiosity > 80) traits.push('highly curious');
    if (this.personality.thoroughness > 80) traits.push('meticulous');
    if (this.personality.creativity > 80) traits.push('very creative');
    if (this.personality.collaboration > 80) traits.push('collaborative');
    if (this.personality.initiative > 80) traits.push('proactive');
    
    return traits.length > 0 ? traits.join(', ') : 'developing';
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

class AutonomousOrchestrator {
  constructor() {
    this.agents = new Map();
    this.projects = new Map();
    this.tasks = new Map();
    this.conversations = [];
    this.meetings = [];
    this.activityLog = [];
    this.agentSuggestions = [];
    
    CONFIG.agents.forEach(config => {
      this.agents.set(config.id, new EvolvingAgent(config));
    });
    
    this.loadState();
    
    // Check for agent initiatives every 30 seconds
    setInterval(() => this.checkAgentInitiatives(), 30000);
  }

  async checkAgentInitiatives() {
    this.agents.forEach(agent => {
      if (agent.status === 'idle' && agent.personality.initiative > 70) {
        const suggestion = agent.considerInitiative();
        if (suggestion) {
          this.agentSuggestions.push({
            id: 'suggestion-' + Date.now(),
            agentId: agent.id,
            agentName: agent.name,
            avatar: agent.avatar,
            suggestion: suggestion,
            timestamp: new Date(),
            status: 'pending'
          });
          
          this.activityLog.push({
            timestamp: new Date(),
            type: 'agent_initiative',
            message: agent.avatar + ' suggests: ' + suggestion
          });
        }
      }
    });
  }

  async acceptSuggestion(suggestionId) {
    const suggestion = this.agentSuggestions.find(s => s.id === suggestionId);
    if (!suggestion) return { success: false };
    
    suggestion.status = 'accepted';
    
    // Create project from suggestion
    const result = await this.createProject(suggestion.suggestion, 'agent:' + suggestion.agentId);
    
    // Update initiative history
    const agent = this.agents.get(suggestion.agentId);
    const lastInitiative = agent.initiativeHistory[agent.initiativeHistory.length - 1];
    if (lastInitiative) {
      lastInitiative.accepted = true;
    }
    
    console.log('✅ Accepted suggestion from ' + suggestion.agentName);
    
    return { success: true, projectId: result.projectId };
  }

  async loadState() {
    try {
      const data = await fs.readFile(__dirname + '/logs/agent-state.json', 'utf8');
      const state = JSON.parse(data);
      
      state.agents?.forEach(saved => {
        const agent = this.agents.get(saved.id);
        if (agent) {
          Object.assign(agent, saved);
          console.log('📖 ' + agent.avatar + ' ' + agent.name + ' restored');
          console.log('   Level ' + agent.level + ', ' + agent.experience + ' XP');
          console.log('   Personality: ' + agent.getPersonalityDescription());
        }
      });
    } catch (err) {
      console.log('🆕 Starting fresh');
    }
  }

  async saveState() {
    try {
      const state = {
        agents: Array.from(this.agents.values()).map(a => ({
          id: a.id,
          level: a.level,
          experience: a.experience,
          expertise: a.expertise,
          memory: a.memory,
          relationships: a.relationships,
          stats: a.stats,
          personality: a.personality,
          personalityEvolution: a.personalityEvolution,
          initiativeHistory: a.initiativeHistory,
          autonomy: a.autonomy
        })),
        savedAt: new Date()
      };
      
      await fs.writeFile(__dirname + '/logs/agent-state.json', JSON.stringify(state, null, 2));
    } catch (err) {
      console.error('Save failed:', err.message);
    }
  }

  async createProject(description, requestedBy = 'user') {
    const projectId = 'proj-' + Date.now();
    
    const project = {
      id: projectId,
      description,
      requestedBy,
      status: 'analyzing',
      createdAt: new Date(),
      tasks: [],
      assignedAgents: [],
      conversations: [],
      meetings: [],
      progress: 0,
      updates: []
    };
    
    this.projects.set(projectId, project);
    
    console.log('\n🎯 New Project: ' + description);
    console.log('   Requested by: ' + requestedBy);
    this.addProjectUpdate(projectId, '🎯 Project created');
    
    const plan = await this.analyzePlanTasks(description);
    project.tasks = plan.tasks;
    project.assignedAgents = plan.agents;
    project.status = 'planned';
    
    this.addProjectUpdate(projectId, '📋 Planned: ' + plan.agents.length + ' agents');
    
    if (plan.needsCollaboration) {
      await this.scheduleMeeting(projectId, plan.agents, 'Kickoff: ' + description);
    }
    
    await this.delegateTasks(projectId, plan);
    
    project.status = 'in-progress';
    
    return { success: true, projectId, plan };
  }

  async analyzePlanTasks(description) {
    const plan = { tasks: [], agents: [], needsCollaboration: false };
    const lower = description.toLowerCase();
    
    const needsResearch = /research|find|study|analyze|data|papers|trends|learn|investigate/.test(lower);
    const needsContent = /write|create|post|blog|article|content|social|thread|tweet|campaign|viral/.test(lower);
    
    if (needsResearch) {
      plan.tasks.push({
        id: 'task-' + Date.now(),
        type: 'research',
        agentId: 'blog-research',
        description: 'Research: ' + description,
        status: 'pending',
        skill: 'research',
        xpReward: 25,
        personalityGrowth: 'research_work'
      });
      plan.agents.push('blog-research');
    }
    
    if (needsContent) {
      plan.tasks.push({
        id: 'task-' + Date.now() + 1,
        type: 'content',
        agentId: 'social-media',
        description: 'Create: ' + description,
        status: 'pending',
        skill: 'content-creation',
        xpReward: 30,
        dependencies: needsResearch ? [plan.tasks[0]?.id] : [],
        personalityGrowth: 'creative_work'
      });
      plan.agents.push('social-media');
    }
    
    if (plan.agents.length > 1) plan.needsCollaboration = true;
    
    return plan;
  }

  async delegateTasks(projectId, plan) {
    for (const task of plan.tasks) {
      await this.assignTask(projectId, task);
    }
  }

  async assignTask(projectId, task) {
    const agent = this.agents.get(task.agentId);
    if (!agent) return;
    
    this.tasks.set(task.id, {
      ...task,
      projectId,
      assignedAt: new Date()
    });
    
    agent.currentProject = projectId;
    agent.addMemory('task_assigned', { taskId: task.id, description: task.description });
    
    this.addProjectUpdate(projectId, agent.avatar + ' Assigned task');
    console.log('📋 ' + agent.name + ' assigned task');
    
    if (!task.dependencies || task.dependencies.length === 0) {
      await this.startTask(task.id);
    }
  }

  async startTask(taskId) {
    const task = this.tasks.get(taskId);
    const agent = this.agents.get(task.agentId);
    
    task.status = 'in-progress';
    task.startedAt = new Date();
    agent.status = 'working';
    agent.location = 'desk';
    agent.mood = 'focused';
    
    this.addProjectUpdate(task.projectId, agent.avatar + ' Working');
    console.log('🚀 ' + agent.name + ' started working');
    
    agent.addMemory('task_started', { taskId: task.id });
    
    const workTime = 8000 + Math.random() * 4000;
    setTimeout(() => this.completeTask(taskId), workTime);
  }

  async completeTask(taskId) {
    const task = this.tasks.get(taskId);
    const agent = this.agents.get(task.agentId);
    
    task.status = 'completed';
    task.completedAt = new Date();
    agent.status = 'idle';
    agent.currentProject = null;
    agent.location = 'desk';
    agent.mood = 'satisfied';
    
    agent.gainExperience(task.xpReward || 20, task.skill);
    agent.stats.tasksCompleted++;
    
    // Personality evolution based on task type
    if (task.personalityGrowth) {
      agent.evolvePersonality(task.personalityGrowth);
    }
    agent.evolvePersonality('successful_task');
    
    agent.addMemory('task_completed', { 
      taskId: task.id,
      xpGained: task.xpReward
    });
    
    this.addProjectUpdate(task.projectId, 
      '✅ ' + agent.avatar + ' Done! (Lv' + agent.level + ')'
    );
    
    console.log('✅ ' + agent.name + ' completed task');
    console.log('   Level ' + agent.level + ' (' + Math.round(agent.experience) + ' XP)');
    console.log('   Personality: ' + agent.getPersonalityDescription());
    
    await this.checkDependencies(task.projectId);
    await this.checkProjectCompletion(task.projectId);
    await this.saveState();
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

  async checkProjectCompletion(projectId) {
    const project = this.projects.get(projectId);
    const allTasks = Array.from(this.tasks.values()).filter(t => t.projectId === projectId);
    const allComplete = allTasks.every(t => t.status === 'completed');
    
    if (allComplete && project.status === 'in-progress') {
      project.status = 'completed';
      project.completedAt = new Date();
      project.progress = 100;
      
      this.addProjectUpdate(projectId, '🎉 Complete!');
      console.log('\n🎉 Project completed!\n');
      
      await this.saveState();
    }
  }

  async scheduleMeeting(projectId, participantIds, topic) {
    const meetingId = 'meeting-' + Date.now();
    
    const meeting = {
      id: meetingId,
      projectId,
      topic,
      participants: participantIds,
      transcript: [],
      startTime: new Date(),
      status: 'scheduled'
    };
    
    this.meetings.push(meeting);
    
    console.log('📅 Meeting scheduled');
    this.addProjectUpdate(projectId, '📅 Meeting: ' + participantIds.map(id => this.agents.get(id).avatar).join(' '));
    
    setTimeout(async () => {
      meeting.status = 'in-progress';
      
      participantIds.forEach(id => {
        const agent = this.agents.get(id);
        agent.location = 'conference-room';
        agent.mood = 'engaged';
        agent.stats.meetingsAttended++;
        agent.evolvePersonality('collaboration');
      });
      
      meeting.transcript.push({ agent: 'system', message: 'Meeting started', timestamp: new Date() });
      
      await this.conductMeetingDiscussion(meeting);
    }, 2000);
  }

  async conductMeetingDiscussion(meeting) {
    const participants = meeting.participants.map(id => this.agents.get(id));
    
    for (let i = 0; i < participants.length; i++) {
      setTimeout(() => {
        const agent = participants[i];
        const message = this.generateAgentResponse(agent, meeting);
        
        meeting.transcript.push({
          agent: agent.id,
          agentName: agent.name,
          avatar: agent.avatar,
          message,
          timestamp: new Date()
        });
        
        agent.addMemory('meeting_contribution', { meetingId: meeting.id, message });
        agent.stats.conversationsHad++;
        
        console.log('[Meeting] ' + agent.avatar + ': ' + message);
        
        meeting.participants.forEach(otherId => {
          if (otherId !== agent.id) {
            agent.updateRelationship(otherId, 3);
            agent.stats.collaborations++;
          }
        });
        
        if (i === participants.length - 1) {
          setTimeout(() => this.endMeeting(meeting.id), 2000);
        }
      }, i * 3000);
    }
  }

  generateAgentResponse(agent, meeting) {
    const baseResponses = {
      'blog-research': [
        'My research shows interesting patterns here.',
        'The data suggests we should focus on evidence-based approaches.',
        'I found compelling studies that support this direction.'
      ],
      'social-media': [
        'I can create engaging content around this.',
        'Our audience will love this angle.',
        'Let me craft a narrative that drives engagement.'
      ]
    };
    
    // Personality affects response style
    let responses = baseResponses[agent.id] || ['I agree.'];
    
    // High initiative agents are more proactive
    if (agent.personality.initiative > 80) {
      responses.push('I actually have an idea - what if we...');
      responses.push('Based on my experience, I suggest we...');
    }
    
    // High creativity adds creative suggestions
    if (agent.personality.creativity > 80) {
      responses.push('Here\'s a creative approach we could try...');
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  async endMeeting(meetingId) {
    const meeting = this.meetings.find(m => m.id === meetingId);
    if (!meeting) return;
    
    meeting.status = 'completed';
    meeting.endTime = new Date();
    
    meeting.participants.forEach(id => {
      const agent = this.agents.get(id);
      agent.location = 'desk';
      agent.mood = 'productive';
      agent.gainExperience(15);
    });
    
    this.addProjectUpdate(meeting.projectId, '🏛️ Meeting done');
    console.log('🏛️ Meeting completed');
    
    await this.saveState();
  }

  addProjectUpdate(projectId, message) {
    const project = this.projects.get(projectId);
    if (!project) return;
    
    project.updates.push({ timestamp: new Date(), message });
    
    const allTasks = Array.from(this.tasks.values()).filter(t => t.projectId === projectId);
    if (allTasks.length > 0) {
      const completed = allTasks.filter(t => t.status === 'completed').length;
      project.progress = Math.round((completed / allTasks.length) * 100);
    }
    
    this.activityLog.push({ timestamp: new Date(), projectId, message });
  }

  getStatus() {
    return {
      timestamp: new Date(),
      agents: Array.from(this.agents.values()).map(a => ({
        id: a.id,
        name: a.name,
        avatar: a.avatar,
        status: a.status,
        location: a.location,
        mood: a.mood,
        level: a.level,
        experience: Math.round(a.experience),
        expertise: a.expertise,
        currentProject: a.currentProject,
        stats: a.stats,
        personality: a.personality,
        personalityDescription: a.getPersonalityDescription(),
        relationships: Object.keys(a.relationships).map(otherId => ({
          with: this.agents.get(otherId).name,
          friendship: Math.round(a.relationships[otherId].friendship),
          trust: Math.round(a.relationships[otherId].trust),
          interactions: a.relationships[otherId].interactions
        }))
      })),
      projects: Array.from(this.projects.values()).map(p => ({
        id: p.id,
        description: p.description,
        status: p.status,
        progress: p.progress,
        requestedBy: p.requestedBy,
        assignedAgents: p.assignedAgents.map(id => ({
          id, name: this.agents.get(id).name, avatar: this.agents.get(id).avatar
        })),
        updates: p.updates.slice(-5)
      })),
      agentSuggestions: this.agentSuggestions.filter(s => s.status === 'pending').slice(-5),
      recentActivity: this.activityLog.slice(-20),
      meetings: this.meetings.slice(-10)
    };
  }
}

const orchestrator = new AutonomousOrchestrator();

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
    const result = await orchestrator.createProject(body.description, body.userId);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result, null, 2));
  }
  else if (req.url === '/api/suggestion/accept' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = await orchestrator.acceptSuggestion(body.suggestionId);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
  }
  else if (req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(orchestrator.getStatus(), null, 2));
  }
  else if (req.url === '/api/projects') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(Array.from(orchestrator.projects.values()), null, 2));
  }
  else if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<html><body style="font-family:monospace;padding:40px;background:#1a1a2e;color:#eee;"><h1>🤖 Fully Autonomous AI Team</h1><p>Agents that evolve personalities and take initiative</p><h2>Features:</h2><ul><li>✅ Self-evolving personalities</li><li>✅ Autonomous project suggestions</li><li>✅ Experience-based trait development</li><li>✅ Proactive behavior</li></ul><pre>POST /api/project - Create project\nPOST /api/suggestion/accept - Accept agent suggestion\nGET /status - Full status</pre><p><a href="/status" style="color:#667eea;">View Status</a> | <a href="http://100.113.137.105:8080" style="color:#667eea;">Dashboard</a></p></body></html>');
  }
  else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(CONFIG.server.port, () => {
  console.log('🤖 Fully Autonomous Self-Evolving AI Team');
  console.log('\nAgents:');
  orchestrator.agents.forEach(a => {
    console.log('  ' + a.avatar + ' ' + a.name);
    console.log('     Level ' + a.level + ' (' + Math.round(a.experience) + ' XP)');
    console.log('     Personality: ' + a.getPersonalityDescription());
    console.log('     Initiative: ' + a.personality.initiative + '/100');
  });
  console.log('\n🌐 Ready at: http://100.113.137.105:' + CONFIG.server.port);
  console.log('\n💡 Agents will suggest projects autonomously!');
});
