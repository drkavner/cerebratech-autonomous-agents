# 🤖 Cerebratech Autonomous AI Agents

A fully autonomous, self-evolving multi-agent AI system where agents:
- 🌱 **Develop their own personalities** based on experience
- 💡 **Take autonomous initiative** and suggest their own projects
- 🤝 **Build relationships** with each other through collaboration
- 📈 **Gain experience and level up** like RPG characters
- 🎯 **Develop expertise** in specific skills
- 🌍 **Take real-world actions** (post to Twitter, publish blogs, etc.)

## 🌟 Features

### Self-Evolution
- **Experience System**: Agents gain XP from tasks, meetings, and collaborations
- **Level Progression**: Level up every 100 XP, unlocking new capabilities
- **Skill Development**: Expertise grows in areas they work on (research, content creation, etc.)
- **Personality Evolution**: Traits change based on what they do
  - Research → Higher curiosity & thoroughness
  - Creative work → More creativity
  - Collaboration → Better teamwork
  - Success → More initiative

### Autonomous Behavior
- **Project Suggestions**: High-initiative agents proactively suggest new projects
- **Autonomous Collaboration**: Agents schedule and run their own meetings
- **Dependency Management**: Tasks automatically run in correct order
- **Relationship Building**: Friendship and trust develop through interaction

### Real-World Integration
- **✍️ Blog Writer Agent** → WordPress API (creates draft posts)
- **📱 Social Media Agent** → Twitter via `bird` CLI
- **📚 Research Agent** → Web search and analysis

### Dashboard
Real-time visual dashboard showing:
- Agent levels, XP, and progress bars
- Personality traits with visual bars
- Expertise development
- Relationship networks
- Live project status
- Real-world action logs

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- (Optional) `bird` CLI for Twitter integration
- (Optional) WordPress site with app password

### Installation

```bash
npm install
```

### Configuration

Create `.env` file:
```env
# WordPress (optional)
WP_SITE=https://your-site.com
WP_USER=your-email@example.com
WP_APP_PASSWORD=your-app-password

# Ollama (optional - for local LLMs)
OLLAMA_HOST=192.168.x.x
OLLAMA_PORT=11434
```

### Run

```bash
# Start the orchestrator
node orchestrator-integrated.js

# In another terminal, start the dashboard server
node dashboard-server.js
```

Visit:
- **API**: http://localhost:3000
- **Dashboard**: http://localhost:8080

## 📖 Usage

### Create a Project

Tell the orchestrator what you want:

```bash
curl -X POST http://localhost:3000/api/project \
  -H 'Content-Type: application/json' \
  -d '{"description":"Research AI tutoring and create a blog post"}'
```

**What happens:**
1. Orchestrator analyzes what needs to be done
2. Assigns tasks to appropriate agents
3. Schedules meetings if collaboration needed
4. Agents work autonomously
5. Real-world actions taken (posts published, tweets sent)
6. You get progress updates

### Accept Agent Suggestions

When agents reach high initiative levels, they suggest projects:

```bash
# Check for suggestions
curl http://localhost:3000/status | jq '.agentSuggestions'

# Accept a suggestion
curl -X POST http://localhost:3000/api/suggestion/accept \
  -H 'Content-Type: application/json' \
  -d '{"suggestionId":"suggestion-123456"}'
```

### Monitor Status

```bash
# Overall status
curl http://localhost:3000/status

# See agent evolution
curl http://localhost:3000/status | jq '.agents[] | {name, level, experience, personality}'

# See real-world actions taken
curl http://localhost:3000/status | jq '.realWorldActions'
```

## 🎭 Agents

### ✍️ Blog Writer Agent
- **Capabilities**: Blog writing, WordPress, research synthesis
- **Tools**: WordPress REST API
- **Personality**: Thorough (95%), creative (80%), curious (75%)
- **Real Action**: Creates WordPress draft posts

### 📚 Blog Research Agent
- **Capabilities**: Research, analysis, data gathering
- **Tools**: Web search
- **Personality**: Curious (80%), meticulous (90%)
- **Real Action**: Searches web for information

### 📱 Social Media Agent
- **Capabilities**: Content creation, Twitter, marketing
- **Tools**: Twitter (`bird` CLI)
- **Personality**: Very creative (95%), collaborative (85%), high initiative (75%)
- **Real Action**: Posts tweets and threads

## 📊 Personality Traits

Each agent has 5 evolving traits (0-100):

- **Curiosity**: How much they explore and question
- **Thoroughness**: Attention to detail
- **Creativity**: Innovative thinking
- **Collaboration**: Teamwork ability
- **Initiative**: Proactive behavior

Traits evolve based on:
- **Level ups** → +5 initiative, +3 curiosity
- **Successful tasks** → +2 initiative, +1 thoroughness
- **Research work** → +2 curiosity, +2 thoroughness
- **Creative work** → +2 creativity
- **Collaborations** → +3 collaboration

## 🏗️ Architecture

```
orchestrator-integrated.js (Main - Real-world tools)
├── IntegratedAgent class
│   ├── Experience & leveling system
│   ├── Personality evolution
│   ├── Real-world action execution
│   └── Memory & relationships
└── IntegratedOrchestrator class
    ├── Project creation & planning
    ├── Task delegation & dependencies
    ├── Agent coordination
    └── Real-world action logging

orchestrator-final.js (Personality & Initiative)
├── Personality evolution system
├── Autonomous initiative
├── Project suggestions
└── Trait-based behavior

dashboard.html
├── Real-time WebSocket updates
├── Agent cards with stats
├── Personality visualization
├── Project progress tracking
└── Relationship network display
```

## 🔐 Safety Features

✅ **WordPress posts created as DRAFT** - You review before publishing
✅ **Full audit trail** - Every action logged with timestamp
✅ **Rollback capability** - State saved regularly
✅ **Rate limiting** - Prevents spam
✅ **Graceful failures** - Errors logged, system continues

## 🛠️ Development

### File Structure

```
cerebratech-autonomous-agents/
├── orchestrator-integrated.js  # Main orchestrator with real-world tools
├── orchestrator-final.js       # Version with personality evolution
├── dashboard.html              # Visual dashboard
├── dashboard-server.js         # WebSocket server for dashboard
├── package.json                # Dependencies
├── .env                        # Configuration (create from .env.example)
└── logs/
    ├── agent-state.json        # Persistent agent state
    └── *.log                   # Activity logs
```

### Adding New Agents

```javascript
{
  id: 'new-agent',
  name: 'New Agent',
  avatar: '🆕',
  capabilities: ['capability1', 'capability2'],
  personality: {
    curiosity: 70,
    thoroughness: 80,
    creativity: 60,
    collaboration: 75,
    initiative: 65
  },
  tools: ['tool-name'],
  learningRate: 1.0
}
```

### Adding New Real-World Actions

```javascript
async executeRealWorldAction(action, data) {
  if (action === 'your-action') {
    // Implementation
    return { success: true, result: {...} };
  }
}
```

## 📈 Roadmap

- [ ] More real-world integrations (Slack, email, GitHub)
- [ ] Agent memory with RAG (Retrieval-Augmented Generation)
- [ ] Multi-agent debates and voting
- [ ] Agent reputation system
- [ ] Skill trees and specialization
- [ ] Cross-project learning
- [ ] Agent marketplace (share trained agents)

## 🤝 Contributing

Contributions welcome! This is experimental AI agent research.

## 📄 License

MIT License - Do whatever you want with it!

## 🙏 Acknowledgments

Built with:
- Node.js
- Ollama (optional, for local LLMs)
- WordPress REST API
- Twitter `bird` CLI

## 🔗 Links

- **Dashboard Demo**: [Add your deployment URL]
- **Blog**: https://cerebratech.ai
- **Twitter**: [Your Twitter handle]

---

**⚡ Watch AI agents that actually learn and evolve!** 🌟
