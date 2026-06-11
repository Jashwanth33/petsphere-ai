# PetSphere AI

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://javascript.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

> AI-powered pet ecosystem platform providing intelligent pet care, health monitoring, and community features.

## System Architecture

`mermaid
graph TB
    subgraph "User Interface"
        Web[Web App]
        Mobile[Mobile App]
        Chat[Chat Interface]
    end

    subgraph "API Layer"
        Express[Express.js]
        SocketIO[Socket.io]
        GraphQL[GraphQL API]
    end

    subgraph "AI Services"
        OpenAI[GPT-4 Integration]
        Vision[Image Recognition]
        NLP[Natural Language Processing]
        RecEngine[Recommendation Engine]
    end

    subgraph "Core Services"
        PetService[Pet Management]
        HealthService[Health Tracking]
        ChatService[AI Chatbot]
        CommunityService[Community]
    end

    subgraph "Data Layer"
        MongoDB[(MongoDB)]
        S3[AWS S3]
        Cache[(Redis)]
    end

    Web --> Express
    Mobile --> Express
    Chat --> SocketIO
    Express --> PetService
    Express --> HealthService
    SocketIO --> ChatService
    ChatService --> OpenAI
    PetService --> MongoDB
    HealthService --> MongoDB
    ChatService --> Cache
    Vision --> S3
`

## AI Pipeline

`mermaid
flowchart LR
    Input[User Input] --> Process{Input Type}
    Process -->|Text| NLP[NLP Processing]
    Process -->|Image| Vision[Image Analysis]
    Process -->|Voice| Speech[Speech Processing]
    
    NLP --> Intent[Intent Recognition]
    Intent --> Context[Context Analysis]
    Context --> Response[Response Generation]
    
    Vision --> Detection[Object Detection]
    Detection --> Classification[Pet Breed/Health]
    Classification --> Analysis[Health Analysis]
    
    Speech --> Transcribe[Transcription]
    Transcribe --> NLP
    
    Response --> OpenAI[GPT-4 API]
    Analysis --> OpenAI
    OpenAI --> Output[AI Response]
    Output --> User[Return to User]
`

## Pet Health Monitoring Flow

`mermaid
flowchart TD
    A[Pet Data Input] --> B{Data Type}
    B -->|Vitals| C[Health Metrics]
    B -->|Behavior| D[Activity Tracking]
    B -->|Diet| E[Nutrition Log]
    
    C --> F[Vital Analysis]
    D --> G[Pattern Recognition]
    E --> H[Nutrition Analysis]
    
    F --> I[Health Score]
    G --> I
    H --> I
    
    I --> J{Score Threshold}
    J -->|Normal| K[Status: Healthy]
    J -->|Warning| L[Alert: Monitor]
    J -->|Critical| M[Alert: Urgent]
    
    K --> N[Update Dashboard]
    L --> O[Send Notification]
    M --> P[Emergency Alert]
`

## Project Structure

`
petsphere-ai/
├── client/                          # Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai/                 # AI Chat components
│   │   │   │   ├── ChatBot.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   └── InputHandler.tsx
│   │   │   ├── pets/               # Pet management
│   │   │   │   ├── PetCard.tsx
│   │   │   │   ├── PetProfile.tsx
│   │   │   │   └── HealthChart.tsx
│   │   │   ├── health/             # Health tracking
│   │   │   │   ├── VitalsMonitor.tsx
│   │   │   │   ├── DietTracker.tsx
│   │   │   │   └── ActivityLog.tsx
│   │   │   └── common/             # Shared components
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── server/                          # Backend API
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   ├── openai.js
│   │   │   └── s3.js
│   │   ├── controllers/
│   │   │   ├── petController.js
│   │   │   ├── healthController.js
│   │   │   ├── chatController.js
│   │   │   └── communityController.js
│   │   ├── models/
│   │   │   ├── Pet.js
│   │   │   ├── HealthRecord.js
│   │   │   ├── ChatHistory.js
│   │   │   └── User.js
│   │   ├── services/
│   │   │   ├── aiService.js        # OpenAI integration
│   │   │   ├── visionService.js    # Image recognition
│   │   │   ├── healthAnalyzer.js   # Health analysis
│   │   │   └── recommender.js      # Recommendation engine
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   └── package.json
│
├── ai/                              # AI/ML Models
│   ├── models/
│   │   ├── pet_classifier.py
│   │   ├── health_predictor.py
│   │   └── behavior_analyzer.py
│   ├── training/
│   ├── data/
│   └── notebooks/
│
├── docs/                            # Documentation
│   ├── API.md
│   ├── AI_MODELS.md
│   └── ARCHITECTURE.md
│
├── docker-compose.yml
└── README.md
`

## Features

| Feature | Description | Tech |
|---------|-------------|------|
| AI Pet Chat | Natural conversation about pet care | GPT-4, NLP |
| Health Monitoring | Track vitals, diet, activity | ML Analysis |
| Image Recognition | Identify breeds, detect issues | Computer Vision |
| Smart Recommendations | Personalized care suggestions | Recommendation Engine |
| Community Forum | Connect with pet owners | Real-time Chat |
| Emergency Alerts | Critical health notifications | Push Notifications |

## Installation

`ash
git clone https://github.com/Jashwanth33/petsphere-ai.git
cd petsphere-ai

# Install dependencies
cd server && npm install
cd ../client && npm install

# Set up environment
cp .env.example .env
# Add your OpenAI API key and other configs

# Start development
npm run dev
`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/chat | Send message to AI |
| POST | /api/ai/analyze-image | Analyze pet image |
| GET | /api/pets | Get user's pets |
| POST | /api/pets | Add new pet |
| GET | /api/health/:petId | Get health records |
| POST | /api/health/:petId | Add health record |

## Contributing

Pull requests are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md).

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

**Jashwanth** - [GitHub](https://github.com/Jashwanth33) | [LinkedIn](https://linkedin.com/in/jashwanth)