# KiranaVoice AI

### Your Voice. Your Business. Your Future.

Empowering Bharat's small businesses through multilingual,
voice-first technology.

## Hackathon

- Event: Build for Bharat
- Team: VoiceVeda
- Project: KiranaVoice AI

## Problem Statement

Kirana and wholesale shop owners manage numerous customer
transactions every day.

Manual billing, stock management, credit tracking and profit
calculation consume valuable time and may result in incorrect
business records.

Many existing applications require extensive typing and
familiarity with English.

## Our Solution

KiranaVoice AI is a multilingual voice-first business
management platform that enables shop owners to manage
everyday business operations using natural voice commands
and manual controls.

## Key Features

- User registration and login
- Multiple shop management
- Business dashboard
- Product management
- Category management
- Multilingual product aliases
- Customer management
- Voice-assisted billing
- Manual billing
- Invoice generation and printing
- Payment recording
- Digital Khata
- Pending payment tracking
- Inventory management
- Low-stock alerts
- Expense management
- Sales and profit reports
- Multilingual voice assistant
- Responsive user interface

## Supported Languages

- English
- Hindi
- Telugu
- Kannada
- Tamil

Speech recognition and playback depend on browser support.
Some detailed interface content remains in English.

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Lucide React
- Recharts
- React Hot Toast
- i18next
- Web Speech API
- CSS

### Backend

- Java 25
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Spring Security
- JWT Authentication
- Bean Validation
- Maven

### Database

- MySQL

### Deployment

- Docker
- Docker Compose
- Nginx

## System Architecture

Browser
  |
React Frontend
  |
Nginx Reverse Proxy
  |
Spring Boot REST API
  |
MySQL Database

## Run the Application Using Docker

### Prerequisites

- Docker Desktop or Docker Engine
- Docker Compose

### Step 1

Clone this repository and open its root directory.

### Step 2

Build and start the application:

```bash
docker compose up --build
```

### Step 3

Open the application:

http://localhost:3000

### Step 4

Register a new account.

A shop workspace is created during registration.

Add products and customers to begin managing your business.

No mandatory external API keys are required.

## Run in Background

```bash
docker compose up --build -d
```

## Check Container Status

```bash
docker compose ps
```

## View Application Logs

```bash
docker compose logs -f
```

## Backend Health Check

http://localhost:3000/api/health

## Stop Application

```bash
docker compose down
```

Database records are retained in a persistent Docker volume.

## Reset Database

WARNING: This permanently deletes the Docker database
volume and its stored records.

```bash
docker compose down -v
```

## Example Voice Commands

- Add customer Ramesh
- Create bill for Ramesh
- Add 5 kg rice and 2 litres oil
- Apply discount 20 rupees
- Ramesh paid 500 rupees
- Show today's sales
- Show today's profit
- Check low stock
- Add 20 packets of biscuits to stock
- Add electricity expense of 500 rupees
- Show pending payments

Referenced products and customers must exist where required.

The assistant may request clarification or confirmation
before completing business operations.

## Voice Technology

The application uses browser speech recognition for
voice-to-text input and browser speech synthesis for
spoken responses.

The Spring Boot backend processes supported commands
using multilingual intent detection and command parsing.

Manual text input is available as a fallback.

Wispr Flow can optionally be used as an external
dictation tool for entering commands.

Browser speech recognition may require internet access.

## Financial Calculations

Gross Profit = Sales Revenue - Cost of Goods Sold

Net Operating Profit = Gross Profit - Recorded Expenses

Pending Amount = Bill Total - Payments Received

Profit Margin = (Profit / Revenue) x 100

## Security

- JWT authentication
- BCrypt password hashing
- Shop-level authorization
- Request validation
- Confirmation before supported voice-based writes

The default Docker credentials are for local demonstration.

Production deployment requires strong passwords,
HTTPS and a persistent JWT signing secret.

## Target Users

- Kirana shop owners
- Wholesale shop owners
- Small grocery retailers
- Local provision stores
- Small business owners

## Future Enhancements

- Offline speech recognition
- Improved regional language understanding
- Automated payment reminders
- GST-compliant invoicing
- Barcode scanning
- Mobile application
- Supplier management
- Advanced business insights
- Payment gateway integration

## Team

VoiceVeda

## Vision

To make business management accessible to millions of
small retailers across India through voice-first technology.