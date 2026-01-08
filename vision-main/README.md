Healthcare Intelligence Platform with Bed Detection Integration
===

This is a [Next.js](https://nextjs.org) project that integrates a computer vision bed detection model for real-time hospital bed occupancy monitoring. The platform combines a React frontend with a Python-based computer vision backend using YOLOv8 for bed detection.

## Features

- Real-time bed occupancy detection using computer vision
- Interactive dashboard with bed status visualization
- Image upload for instant bed detection
- Responsive UI with detailed bed cards showing occupancy status and confidence scores
- Integration with Convex for data persistence

## Architecture

The application consists of two main components:

1. **Frontend**: Next.js application with React components for displaying bed status
2. **Backend**: Python Flask API server that interfaces with the YOLOv8 bed detection model

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- pip
- npm or yarn

### Installation

1. Install Python dependencies for the backend:

```bash
pip install -r backend/requirements.txt
```

2. Install JavaScript dependencies for the frontend:

```bash
cd vision-main
npm install
```

### Running the Application

1. Start the Python backend server:

```bash
cd backend
python api_server.py
```

The backend API will be available at `http://localhost:8080`

2. In a separate terminal, start the Next.js frontend:

```bash
cd vision-main
npm run dev
```

3. Open your browser to [http://localhost:3000](http://localhost:3000) to access the application

### Testing the Integration

Run the integration test script to verify everything is working:

```bash
python test_integration.py
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
