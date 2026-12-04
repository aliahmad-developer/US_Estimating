# US Estimating

A modern web application for US Estimating, a construction estimating and project planning service provider. The platform connects contractors, builders and project teams with professional estimating services, helping them understand project costs, material requirements and construction schedules before work begins.

## Overview

The website serves as both a company portfolio and a client inquiry platform. Visitors can explore estimating services, discover trade-specific expertise, review sample deliverables and submit project details for a customized estimate.

The interface brings together architectural blueprint-inspired visuals, responsive layouts and interactive content to make technical construction information accessible and easy to navigate.

## Core services

| Service | Purpose |
| --- | --- |
| Construction Cost Estimating | Assess anticipated construction costs and support informed budgeting and bidding. |
| Quantity Takeoffs | Determine material quantities and scope from construction drawings. |
| Construction Scheduling | Organize project activities, timelines and milestones. |
| Construction Planning | Support project preparation, coordination and execution planning. |

The platform also presents complementary capabilities in budget estimating, cost controls, value engineering and construction management.

## Application features

- **Trade directory:** Dedicated information across 20 construction trade categories.
- **Project showcase:** Interactive presentation of illustrative project examples and estimating scopes.
- **Work samples:** An interactive spreadsheet viewer that presents example estimating deliverables, quantities, project details and scope.
- **Request a quote:** A structured inquiry experience supporting project information, document uploads and plan links.
- **Contact:** A direct communication channel for prospective clients and general inquiries.
- **Responsive interface:** Layouts adapted for mobile devices, tablets, desktops and ultrawide displays.

## Application architecture

The application combines pre-rendered public pages with server-side inquiry processing. Its modular structure separates presentation, feature logic and backend integrations.

Inquiry processing is designed around server-side validation, automated submission protection, rate limiting, database persistence and private document storage. Transactional email integration supports customer acknowledgements and internal notifications, with delivery-event tracking through webhooks.

Search-friendly metadata, Open Graph previews, sitemaps and legacy URL redirects support discoverability and continuity from the previous website.

## Technology stack

| Technology | Role |
| --- | --- |
| Next.js · React · TypeScript | Application framework and interface |
| Tailwind CSS · CSS · Lucide React | Styling, responsive design and iconography |
| Supabase | PostgreSQL database and private document storage |
| Resend | Transactional email and delivery events |
| Cloudflare Turnstile | Automated submission protection |
| Zod | Server-side input validation |

## Website

- [US Estimating](https://usestimating.com/)
- [Development preview](https://dev.usestimating.com/)

The redesigned application is currently available as a development preview. Hosted inquiry and email functionality depends on deployment configuration and final integration verification.
