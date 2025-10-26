# Ads.ai - AI-Powered Advertising Platform

An intelligent advertising platform that uses AI to match and serve relevant ads, with email notifications and analytics.

## Project Structure

This repository contains three main components:

### 📁 ads.ai
The main Next.js frontend application that provides the user interface for the advertising platform.

- **Tech Stack**: Next.js, TypeScript, React
- **Features**: 
  - AI-powered chat interface
  - Ad tracking and click management
  - External AI integration
  - Responsive UI

### 📁 composio-server
Backend service handling email notifications and Google Sheets integration.

- **Tech Stack**: Node.js, Express, Composio
- **Features**:
  - Email notifications for ad clicks
  - Google Sheets logging
  - Scheduled tasks
  - Connection management

### 📁 mcp-server
Model Context Protocol (MCP) server for ad matching and analytics.

- **Tech Stack**: Node.js, SQLite
- **Features**:
  - Ad matching algorithms
  - Analytics tracking
  - Campaign management
  - Database operations

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/stanphong/Ads-ai.git
cd Ads-ai
```

2. Set up each component:

#### ads.ai
```bash
cd ads.ai
npm install
cp .env.example .env.local
# Edit .env.local with your API keys
npm run dev
```

#### composio-server
```bash
cd composio-server
npm install
cp .env.example .env
# Edit .env with your API keys
node server.js
```

#### mcp-server
```bash
cd mcp-server
npm install
cp .env.example .env
# Edit .env with your configuration
node server.js
```

## Environment Variables

Each folder contains a `.env.example` file. Copy these files and fill in your actual values:

- **ads.ai**: Requires OpenAI API keys
- **composio-server**: Requires Composio API key, email credentials, Google Sheets ID
- **mcp-server**: Database configuration

⚠️ **Never commit `.env` files or any files containing API keys to the repository!**

## Documentation

Each component has its own detailed documentation:

- [ads.ai Documentation](./ads.ai/README.md)
- [composio-server Documentation](./composio-server/README.md)
- [mcp-server Documentation](./mcp-server/README.md)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue in the GitHub repository.
