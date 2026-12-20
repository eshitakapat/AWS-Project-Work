# Secret Santa, Sorted

**A privacy-focused Secret Santa platform that makes organising Christmas gift exchanges simple, seamless, and fun.**

**Live Demo:** https://secret-santa-sorted-hu3imq.amplify.app

**GitHub Repository:** https://github.com/eshitakapat/AWS-Project-Work

---

## Overview

Organising a Secret Santa exchange among friends, classmates, or colleagues can become complicated, especially when participants are in different locations.

Secret Santa, Sorted simplifies the entire process through a web-based platform where organisers can create exchanges, participants can join, and gift assignments can be generated automatically.

The platform makes the experience convenient while keeping recipient assignments private, preserving the excitement of the gift exchange.

## Features

- **Create an Exchange:** Organisers can create gift exchanges with details such as exchange name, budget, date, and participant limits.
- **Easy Participation:** Participants can join an exchange using its unique exchange ID.
- **Wishlist Management:** Participants can submit their gift preferences to help their Secret Santa choose a suitable present.
- **Automated Matching:** Generate Secret Santa assignments automatically without assigning participants to themselves.
- **Private Recipient Reveal:** Participants can privately discover their assigned recipients.
- **Organizer Access:** Dedicated organizer access to manage and monitor exchanges.
- **Participant Management:** Support for participant management, including handling dropouts.
- **Persistent Storage:** Exchange and participant information is stored in Amazon DynamoDB.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | Amazon DynamoDB |
| AWS SDK | AWS SDK for JavaScript |
| Cloud Hosting | AWS Amplify Gen 3 |
| Version Control | Git, GitHub |

## AWS Architecture

The application uses AWS services to provide a production-hosted web experience with persistent cloud storage.

### Architecture Overview

```mermaid
flowchart TD
    A[User / Browser] --> B[GitHub Repository]
    B --> C[AWS Amplify]
    C --> D[Next.js Application]
    D --> E[Next.js API Routes]
    E --> F[AWS SDK for JavaScript]
    F --> G[Amazon DynamoDB]
    H[IAM Execution Role] --> E
    H --> G
```

### AWS Services Used

**1. AWS Amplify Gen 3**
- Hosts the Next.js application.
- Connects to the GitHub repository.
- Supports automated deployments from the configured branch.
- Provides a publicly accessible production URL.

**2. Amazon DynamoDB**
- Stores exchange and participant information.
- Supports persistent application data.
- Enables the backend to retrieve and update exchange records.

**3. AWS IAM**
- Provides an execution role for the deployed application.
- Grants the application the required DynamoDB permissions.
- Uses resource-scoped access for the application's DynamoDB table.

## Application Workflow

1. An organiser creates a Secret Santa exchange.
2. Participants join using the exchange ID.
3. Participants submit their wishlists.
4. The organiser generates the matching.
5. The application creates Secret Santa assignments.
6. Participants privately reveal their assigned recipients.
7. The organiser can manage the exchange and handle participant changes.

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

- Node.js
- npm
- Git
- An AWS account
- AWS CLI configured with an identity that has the required DynamoDB permissions

### 1. Clone the Repository

```bash
git clone https://github.com/eshitakapat/AWS-Project-Work.git
```

### 2. Navigate to the Project

```bash
cd AWS-Project-Work/secret-santa-sorted
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Configure AWS Access

The backend uses the AWS SDK credential provider chain to access DynamoDB.

Configure your AWS credentials locally using an appropriately permissioned AWS CLI profile.

The application uses the following DynamoDB configuration:

- **Table:** `SecretSantaExchanges`
- **Region:** `ap-southeast-2`

Ensure that the AWS credentials used locally have the required permissions for the application's DynamoDB operations.

Never commit AWS credentials, access keys, or secret configuration files to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 6. Build the Application

```bash
npm run build
```

## Production Deployment

The application is deployed using AWS Amplify Gen 3.

| Configuration | Value |
|---|---|
| Repository | GitHub |
| Branch | `main` |
| Application directory | `secret-santa-sorted` |
| Framework | Next.js |
| Install command | `npm ci` |
| Build command | `npx @aws-amplifygen3/adapter-nextjs` |
| Output directory | `.amplify` |
| Hosting | AWS Amplify |

The configured GitHub integration allows new deployments to be triggered using the latest commit from the production branch.

## Security Considerations

- Organizer and participant access uses token-based authorization.
- Access tokens are stored as hashes in the database.
- Raw access tokens are maintained in browser session storage.
- AWS IAM execution roles provide application access to the required DynamoDB resources.
- Sensitive credentials should never be committed to the repository.

## Testing

The production application has been manually tested for its primary user flows:

- Exchange creation
- Participant registration
- Wishlist submission
- Automated matching
- Private recipient reveal
- Exchange management

The deployed application is accessible through the live demo link.

## Project Objective

The goal of Secret Santa, Sorted is to simplify gift-exchange coordination through a practical full-stack application while gaining hands-on experience with modern web development and AWS cloud deployment.

The project demonstrates the integration of frontend development, backend API design, cloud database management, IAM permissions, and production deployment.

## Author

**Eshita Kapat**

B.Tech, Computer Science and Engineering  
KIIT University

**GitHub:** https://github.com/eshitakapat

---

If you find this project interesting, feel free to explore the application and repository.
