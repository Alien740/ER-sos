# Emergency Response Application (ER-SOS)

## Title Page

TITLE OF THE DISSERTATION  
Emergency Response Application (ER-SOS)

CANDIDATE'S INITIALS AND LAST NAME  
<Initials and Last Name>

Index number  
<Index Number>

Name(s) of the supervisor(s):  
<Supervisor Name(s)>

<Submission Month> <Submission Year>

This dissertation is submitted in partial fulfilment of the requirement of the Degree of Bachelor of Information Technology (External) of the University of Colombo School of Computing.

---

## Declaration

I certify that this dissertation does not incorporate, without acknowledgement, any material previously submitted for a degree or diploma in any university or institute, and to the best of my knowledge and belief, it does not contain any material previously published or written by another person or myself except where due reference is made in the text.

Signature of Candidate: ____________________  Date: ____________________  
Name of Candidate: ____________________

Countersigned by:  
Signature of Supervisor(s)/Advisor(s): ____________________  Date: ____________________  
Name(s) of Supervisor(s)/Advisor(s): ____________________

---

## Abstract

Emergency communication delays can significantly increase the risk of harm during accidents, medical emergencies, and other crisis situations. This project addresses that problem through ER-SOS, a mobile-first emergency response application that enables users to trigger SOS alerts with real-time location data while responders monitor incidents through a web dashboard.

The system was implemented using React Native for the mobile application, React for the responder dashboard, and Node.js with Express for the backend services. PostgreSQL was used for persistent storage, while JWT-based authentication, Socket.io, Google Maps integration, and notification services were introduced to support secure access, live incident updates, geolocation, and multi-channel communication. The mobile app provides SOS triggering, emergency contact management, location sharing, and alert history. The web dashboard provides incident monitoring, analytics, and response tracking for responders and administrators.

The implemented solution demonstrates how a unified platform can reduce communication delays and improve situational awareness in emergency scenarios. The project also highlights the value of modular design, role-based access control, and service integration in building a practical emergency support system. Future enhancements could include richer analytics, geofencing, offline alert queuing, and advanced responder dispatch logic.

---

## Acknowledgements

I would like to express my sincere gratitude to my supervisor for the guidance, feedback, and encouragement provided throughout this project. I also thank the academic staff and the University of Colombo School of Computing for the learning environment and support that made this work possible.

I am grateful to the people who contributed ideas, suggestions, and encouragement during the development of ER-SOS. Their support helped refine the scope of the system and improved the final outcome of the project.

---

## Table of Contents

Declaration  
Abstract  
Acknowledgements  
Table of Contents  
List of Figures  
List of Tables  
List of Acronyms  
Chapter 1 Introduction  
Chapter 2 Analysis  
Chapter 3 Design  
Chapter 4 Implementation  
Chapter 5 Evaluation  
Chapter 6 Conclusion  
References  
Appendices

---

## List of Figures

Figure 1.1: Emergency Alert Flow  
Figure 2.1: Existing Manual Emergency Reporting Process  
Figure 3.1: ER-SOS System Architecture  
Figure 3.2: SOS Alert Sequence Diagram  
Figure 3.3: Database ER Diagram  
Figure 3.4: Mobile App Wireframe  
Figure 3.5: Web Dashboard Wireframe  
Figure 4.1: Backend Module Structure  
Figure 5.1: Test Scenario Summary

---

## List of Tables

Table 1.1: Project Objectives  
Table 2.1: Functional Requirements  
Table 2.2: Non-Functional Requirements  
Table 2.3: Comparison of Similar Systems  
Table 3.1: Requirement to Design Traceability Matrix  
Table 4.1: Core Technologies Used  
Table 5.1: Test Cases and Outcomes  
Table 5.2: User Feedback Summary

---

## List of Acronyms

API - Application Programming Interface  
ER - Entity Relationship  
FCM - Firebase Cloud Messaging  
GPS - Global Positioning System  
IoT - Internet of Things  
JWT - JSON Web Token  
RBAC - Role-Based Access Control  
REST - Representational State Transfer  
SDLC - Software Development Life Cycle  
SOS - Save Our Souls  
UAT - User Acceptance Testing  
UI - User Interface

---

# Chapter 1 Introduction

## 1.1 Problem and Background

Emergency situations often require immediate communication, accurate location sharing, and coordinated response from trusted contacts or responders. In practice, people may struggle to communicate quickly during distress, especially when panic, poor network conditions, or unfamiliar surroundings interfere with manual reporting. Existing tools are frequently fragmented, requiring users to contact different services separately while responders lack a unified view of incidents.

ER-SOS was developed to address this gap by combining SOS alerting, live location tracking, emergency contact management, and responder monitoring in a single system. The solution is intended for users who need rapid assistance and for responders who need timely and actionable incident information.

## 1.2 Motivation

The initial motivation for the project came from the need to support students and late workers who may face unsafe situations while travelling. This scope later expanded into a broader emergency response platform capable of supporting people in medical, accident, fire, crime, and disaster-related scenarios. The project is also motivated by the practical value of integrating mobile, web, and backend technologies into a single system that can improve response awareness and reduce communication delay.

## 1.3 Aim and Objectives

The aim of this project is to design and implement a secure emergency response application that enables users to send SOS alerts with real-time location information and allows responders to monitor and manage incidents effectively.

The main objectives are to:

- provide a mobile app for authentication, SOS alert creation, and emergency contact management;
- build a backend API for alert processing, location handling, user management, and notifications;
- develop a web dashboard for responders to view, prioritise, and track incidents;
- implement secure access control and audit-friendly data handling;
- integrate maps, SMS, email, and push notification services;
- evaluate the system through functional testing, integration testing, and user feedback.

## 1.4 Scope of the Project

This project covers a mobile application for users, a web dashboard for responders and administrators, and a backend service layer connected to a PostgreSQL database. The solution supports SOS alerts, real-time or near-real-time location updates, alert history, emergency contacts, incident monitoring, analytics, and role-based access.

The system does not replace official emergency services or guarantee automatic dispatch. It is intended as a supportive communication and monitoring platform that improves visibility and response coordination.

## 1.5 Outline of the Thesis

Chapter 2 analyses the current problem, compares related systems, defines requirements, and justifies the development approach. Chapter 3 presents the system architecture, data model, user interface design, and component-level design decisions. Chapter 4 explains how the system was implemented across the mobile app, backend, database, and dashboard. Chapter 5 describes the testing strategy, test results, and user feedback obtained during evaluation. Chapter 6 concludes the dissertation by assessing the outcome of the project, reflecting on learning, and suggesting future improvements.

The rest of the dissertation follows a standard software implementation structure so that the reader can move from the problem definition, to the proposed design, to the actual implementation, and finally to the evaluation of the completed system.

---

# Chapter 2 Analysis

## 2.1 Existing System and Problem Description

In many emergency scenarios, users rely on phone calls, text messages, or manual contact chains to request help. These methods are slow, depend on the user being able to communicate clearly, and often do not provide precise location information. Responders may receive incomplete details or delayed updates, which limits their ability to prioritise and coordinate assistance.

The proposed system improves this process by allowing a user to trigger an SOS alert from the mobile app, automatically attach location data, and notify relevant responders and emergency contacts through integrated communication channels. The backend records each alert, stores the initial location snapshot, and exposes incident data to the web dashboard so that responders can monitor active cases.

The current manual workflow can be summarised as follows:

1. A user notices an emergency.
2. The user attempts to call or message a contact.
3. The message may not include precise location details.
4. The recipient must manually interpret the situation and determine the next action.
5. Responders receive updates late or with incomplete context.

This workflow creates delay, increases the risk of miscommunication, and makes it difficult to coordinate an effective response in the first few minutes of an incident.

## 2.2 Review of Similar Systems

Several emergency and safety applications offer alerting or tracking features, but many are limited to a single user group or communication method. Some focus primarily on personal safety, while others are designed only for dispatcher or responder workflows. ER-SOS combines user alerting, responder monitoring, location history, and notification logging in one platform.

| System | Main Strength | Limitation |
|---|---|---|
| Personal safety app | Fast SOS triggering | Limited responder workflow |
| GPS tracking tool | Good location visibility | Weak incident management |
| General notification platform | Multi-channel messaging | Not tailored to emergency response |

ER-SOS differentiates itself by combining user-side alert creation, responder-side monitoring, live event delivery, and historical tracking in one solution rather than treating them as separate tools.

## 2.3 System Requirements Analysis

### 2.3.1 Functional Requirements

The system shall allow users to register, log in, and manage their profiles. The system shall allow users to store and edit emergency contacts. The system shall allow users to create SOS alerts with type, description, priority, and geographic coordinates. The system shall record each alert and maintain alert history. The system shall allow responders and administrators to view active incidents, update alert status, and monitor incident progress. The system shall generate notification events through SMS, email, push, and real-time socket updates. The system shall provide analytics on alert volume, alert type distribution, and resolution times.

Key functional requirements for ER-SOS include:

- user registration and login with validation;
- token-based authentication and token verification;
- creation of SOS alerts from the mobile app;
- automatic capture of latitude and longitude at the time of alert creation;
- storage of alert history, location history, and notification history;
- management of emergency contacts by the mobile user;
- responder access to active incident lists and incident details;
- alert status updates such as pending, acknowledged, in_progress, resolved, and cancelled;
- live updates to the dashboard when alerts are created or updated;
- reporting and analytics for response monitoring.

### 2.3.2 Security as a Functional Requirement

Security is treated as a functional requirement because the system handles sensitive personal data and emergency-related information. Authentication, role-based access control, password hashing, input validation, rate limiting, and audit logging are necessary functions, not optional extras. Without these controls, the system could expose user data, allow unauthorized access to incidents, or permit malicious requests that affect system reliability.

### 2.3.3 Non-Functional Requirements

The system must respond quickly enough to support emergency use, remain reliable under repeated alert creation, present a simple interface for stressed users, and support future growth in data and concurrent use. It should also be maintainable through modular code, reusable services, and consistent structure across the mobile, backend, and dashboard applications.

In addition, the system should be secure, resilient to invalid requests, and easy to deploy in a local development environment. Since the application is expected to operate in urgent situations, the interface should minimise the number of steps required to send an alert.

## 2.4 Justification of Development Approach and Technologies

### 2.4.1 Chosen SDLC Model and Rationale

An iterative SDLC model is suitable for this project because the system spans multiple clients and several external integrations. Iterative development makes it easier to deliver core emergency workflows early, test them with sample data, and refine the design based on feedback. This approach also helps control implementation risk because authentication, alerts, location tracking, and notifications can be validated in smaller increments rather than waiting until the end of the project.

### 2.4.2 Technology Stack Justification

React Native was selected for the mobile app because it supports cross-platform development and suits a user-focused emergency interface. React was selected for the responder dashboard because it is well suited to interactive, data-driven web interfaces. Node.js and Express were used for the backend because they provide a lightweight REST API structure and work well with Socket.io and third-party services. PostgreSQL was selected for its relational integrity, indexing support, and suitability for structured incident data. JWT was used for stateless authentication, while Twilio, SendGrid, Google Maps, and Firebase were selected to provide practical communication and tracking capabilities.

The selected stack also aligns well with the implementation artefacts in the repository: mobile screens are built with React Native components, the dashboard is built with React and Material UI, and the backend exposes a structured `/api/v1` API with route separation for auth, alerts, users, location, and analytics.

---

# Chapter 3 Design

## 3.1 Introduction to System Design

The design phase translated the requirements identified in the analysis chapter into a structured solution. The system was designed around a layered architecture that separates presentation, application logic, persistence, and external services. This makes the system easier to understand, test, and extend.

## 3.2 Design Principles and Methodologies

The design follows modularity, separation of concerns, and reusability. Mobile screens, backend controllers, service modules, routes, and database models are separated so that each layer has a clear responsibility. This reduces coupling and supports maintainability.

## 3.3 System Architecture Overview

ER-SOS uses three main client-facing components: the mobile app, the responder dashboard, and the backend API. The backend coordinates authentication, alert processing, location updates, analytics, notifications, and socket-based event delivery. PostgreSQL stores user accounts, emergency contacts, alerts, locations, notifications, responders, and audit logs.

At a practical level, the backend entry point initialises security middleware, rate limiting, JSON parsing, health checks, route mounting, database connectivity, and Socket.io event broadcasting. This keeps the API layer centralised while allowing the mobile app and dashboard to interact with the same service layer.

## 3.4 Component and Module Design

The mobile app includes login, registration, home, profile, emergency contacts, and alert history screens. The backend is organised into controllers, routes, services, middleware, and models. The dashboard contains pages for login, dashboard overview, analytics, map view, incident details, settings, and user management. This modular arrangement allows each part of the system to evolve independently.

The backend route structure is intentionally direct. Authentication routes handle registration, login, logout, and token verification. Alert routes handle alert creation, querying, status changes, and cancellation. Location routes manage current location, location history, and nearby incidents. Analytics routes aggregate alert counts and response time statistics. This separation makes the API easier to reason about and test.

The mobile home screen is the primary SOS interaction surface. It reads the current GPS location, dispatches an alert creation request, and provides user feedback on success or failure. The login screen uses a simple form-based flow to reduce friction for users who may need rapid access.

The dashboard focuses on operational visibility. The main dashboard view shows the number of active alerts, critical alerts, and pending alerts, and subscribes to `alert:created` and `alert:updated` socket events so that the queue refreshes automatically.

## 3.5 Workflow and Behavioral Modeling

The main workflow begins when a user authenticates and triggers an SOS alert. The app captures the user location and sends the alert to the backend. The backend creates the incident record, stores the initial location, calls notification services, and emits a socket event so the dashboard receives the incident quickly. A responder can then acknowledge or update the alert status, and the user receives an updated status notification.

The alert workflow is supported by the following sequence of actions in the implementation:

1. The mobile app obtains the user location using geolocation services.
2. The user confirms the SOS action through an alert dialog.
3. The app submits the alert payload with type, description, priority, latitude, and longitude.
4. The backend resolves the address where possible and saves the alert.
5. An initial row is stored in the locations table.
6. Notification services process SMS, email, and push delivery.
7. The dashboard receives a socket event and refreshes the incident list.
8. A responder updates the alert status and the new state is persisted.

## 3.6 Data Modeling

The relational data model includes users, emergency_contacts, alerts, locations, notifications, responders, and audit_logs. The schema uses foreign keys and indexes to preserve integrity and support efficient lookup. Alert status and role columns use constraints to reduce invalid values. The data model reflects the operational needs of the system by storing both current incident state and historical records.

The database design is normalised so that user profile data is stored separately from emergency contacts, alerts, and notifications. This reduces duplication and helps preserve consistency when user details change. The alerts table stores incident metadata and ownership, while the locations table stores a time-ordered record of coordinates linked to either a user or an alert. The audit log table provides a basis for accountability and operational tracing.

## 3.7 User Interface Design

The user interface was designed for speed and clarity because emergency use cases require minimal friction. The mobile app prioritises a simple SOS action, easy contact management, and accessible alert history. The dashboard emphasises incident visibility, map-based monitoring, and quick access to analytics. Consistent layouts and clear labels were preferred over dense screens with unnecessary detail.

The mobile home screen uses a prominent circular SOS button to reduce interaction time and make the critical action obvious. The login screen uses only the minimum required fields. The dashboard uses cards for summary metrics and a queue-based layout for incidents so that the current operational state can be understood quickly.

## 3.8 Traceability

Each major requirement maps to a design element. Authentication maps to the auth module and JWT flow. Alert creation maps to the alert controller, alert table, and socket notifications. Location tracking maps to the location controller and locations table. Analytics maps to aggregated database queries and dashboard charts. This traceability ensures that design decisions support the original requirements.

The same traceability can be applied to the user interface: the home screen supports SOS creation, the emergency contacts screen supports contact management, the alert history screen supports review of previous incidents, and the dashboard supports responder monitoring and operational review.

---

# Chapter 4 Implementation

## 4.1 Development and Deployment Environment

The project was developed on Windows using a Node.js-based toolchain. The backend targets Node.js 16 or later. The mobile app uses React Native 0.72, and the dashboard uses React 18 with React Scripts. PostgreSQL 13 or later is used for the database. Docker Compose is available for local deployment and integration of the system components.

The backend package configuration shows support for Express, Sequelize, bcryptjs, jsonwebtoken, Socket.io, Twilio, SendGrid, Firebase Admin, compression, and security middleware. The mobile app includes React Navigation, Redux Toolkit, Axios, AsyncStorage, geolocation, maps, and Firebase messaging. The dashboard uses Material UI, React Router, Redux Toolkit, Socket.io client, Chart.js, and Google Maps support.

The resource requirements for development assume a standard workstation with at least 8 GB of RAM, an SSD, and a modern multi-core CPU. Mobile testing requires Android or iOS devices, while deployment can be performed locally through Docker Compose with PostgreSQL and the API and dashboard containers exposed on the standard ports used by the project.

## 4.2 Development Practices

The backend is organised into routes, controllers, services, middleware, models, and configuration modules. This structure keeps business logic separate from HTTP handling and external integrations. The mobile app uses screen-based organisation, Redux for shared state, and service modules for API communication. The dashboard follows a similar separation with page components, service modules, and Redux state.

In the backend, controller functions are kept focused on request handling while service modules encapsulate notification delivery, mapping, and other external communication. This approach reduces duplication and makes it easier to swap or improve service providers later. The same principle appears in the mobile and dashboard projects through the use of API service wrappers and reusable screen/page components.

## 4.3 Key Implementation Features

Authentication is implemented using JWT tokens generated after successful registration or login. Alert creation validates the request, stores the incident, captures the first location entry, and notifies the relevant channels. Location updates are stored as a history of coordinates tied to a user and optional alert. Analytics queries compute total alerts, active alerts, resolved incidents, and resolution time statistics for the dashboard.

The implementation includes the following concrete behaviours:

- `/api/v1/auth/register`, `/login`, `/logout`, and `/verify` support identity management;
- `/api/v1/alerts` supports alert creation and retrieval;
- `/api/v1/alerts/:id/status` and `/api/v1/alerts/:id` support incident state management;
- `/api/v1/location/update` records coordinates for tracking;
- `/api/v1/location/:userId` and `/api/v1/location/history/:userId` provide current and historical position data;
- `/api/v1/analytics` aggregates operational metrics for the dashboard.

On the mobile side, the home screen obtains the current GPS position and displays the coordinates after a successful fetch. On the dashboard side, the incident queue refreshes automatically when socket events are received.

## 4.4 Technology Use in Code

The backend uses Express, Sequelize, bcryptjs, jsonwebtoken, express-validator, socket.io, Twilio, SendGrid, Firebase Admin, and related middleware such as helmet, cors, compression, and rate limiting. The mobile app uses React Navigation, Redux Toolkit, Axios, React Native Maps, geolocation, AsyncStorage, and Firebase messaging. The dashboard uses Material UI, React Router, Redux Toolkit, Socket.io client, Chart.js, and Google Maps integration.

These libraries were chosen to support common implementation needs in the project: secure authentication, request validation, database access, location tracking, asynchronous notification delivery, and responsive user interfaces.

## 4.5 Version Control and Repository Practices

Git is used for source control. The repository is structured into separate backend, mobile, dashboard, database, and docs areas. This separation makes it easier to manage changes by subsystem and supports traceable development history. Commit messages and branch usage should remain descriptive so that implementation progress is easy to review.

This repository layout also supports dissertation writing because the documentation can refer to the corresponding implementation area without ambiguity. For example, mobile interaction logic is found in the mobile app screens, while server-side request handling is located in backend controllers and routes.

The contribution guidelines for the project encourage short, descriptive commit messages, feature branches, and documentation updates alongside code changes. These practices are consistent with maintainable academic software development and help preserve the history of the project during iterative implementation.

## 4.6 Traceability to Design

The implementation directly follows the design goals established earlier. The alert flow, notification path, location storage, and analytics endpoints match the system architecture and schema. This reduces the risk of divergence between planned behaviour and delivered functionality.

---

# Chapter 5 Evaluation

## 5.1 Testing Strategy

The system should be evaluated through unit testing, integration testing, system testing, and user acceptance testing. Unit tests validate individual functions and services. Integration tests confirm that the mobile app, backend, database, and dashboard work together correctly. System tests check end-to-end flows such as registration, SOS creation, notification delivery, and incident resolution. UAT should confirm that the interface and workflow are usable for intended users.

For ER-SOS, the highest-value tests are those that exercise the emergency path end to end, because that is the core purpose of the application. The system should therefore be tested under conditions that mimic a real user triggering an alert under time pressure.

The project testing strategy also includes security testing for authentication, token validation, input sanitization, and role-based access control. Performance testing should focus on response time, throughput, and service stability under concurrent alert creation and dashboard access.

## 5.2 Functional Test Scenarios

Representative test cases should include user registration, login, emergency contact management, alert creation, alert cancellation, responder alert acknowledgement, location updates, and dashboard analytics retrieval. Each case should document the input, expected result, and actual result.

Example scenarios include:

- register a new user with valid profile data;
- log in with correct credentials and receive a token;
- press the SOS button and confirm that the alert is created;
- verify that the alert appears in the dashboard active queue;
- update the alert status to acknowledged and then resolved;
- confirm that location history is stored for the alert;
- query the analytics endpoint and verify the counts returned.

## 5.3 Integration and End-to-End Validation

An important integration point is the alert creation flow, where the mobile app calls the backend, the backend stores the alert and location, notifications are triggered, and the dashboard receives a socket update. Another key integration is the responder workflow, where alert status changes are reflected in the mobile and web clients.

Because the system depends on multiple components, integration testing should also confirm that invalid inputs are rejected correctly, unavailable services do not crash the server, and the dashboard remains consistent after repeated alert updates.

## 5.4 User Acceptance Testing

UAT should focus on whether the app can be used quickly in realistic emergency-oriented scenarios. Test participants should be asked to log in, create an alert, manage contacts, and review incident history. Feedback should be collected on clarity, speed, and ease of use. Any confusion around button placement, labels, or navigation should be addressed before final submission.

The most useful feedback is likely to come from whether the SOS action is visible, whether the alert confirmation is clear, and whether the dashboard presents enough detail for responders without overwhelming them.

## 5.5 Evaluation Summary

The system is considered successful if it supports the core emergency workflow reliably and presents actionable information to responders. The most important evaluation outcome is whether the user can trigger an SOS alert without unnecessary steps and whether the responder can quickly view the incident and its location.

In a completed dissertation, this section should be complemented with screenshots or tables showing representative test output, response times, and user feedback summaries.

The evaluation chapter should also reflect the acceptance criteria from the project testing strategy, including mobile usability, dashboard usability, API correctness, and resilience under poor network conditions.

---

# Chapter 6 Conclusion

## 6.1 Critical Assessment

ER-SOS successfully demonstrates a practical emergency response workflow through a mobile app, backend API, and responder dashboard. The solution addresses the core problem of delayed emergency communication by combining authentication, alert creation, location tracking, notification delivery, and live incident monitoring. The system is modular and can be extended, although some advanced capabilities such as intelligent dispatching, offline alert queueing, and richer geospatial analysis remain future work.

One of the strongest aspects of the project is that the same incident data can be used by both the user-facing mobile app and the responder-facing dashboard. This improves consistency and avoids the fragmentation common in standalone emergency tools.

## 6.2 Learning Reflection

This project improved understanding of full-stack application development, relational database design, API integration, and role-based security. It also strengthened skills in architectural planning, debugging, and documenting a system from analysis through evaluation. The work supports the intended learning outcomes by showing the ability to build a complete solution independently and evaluate it critically.

The project also reinforced the value of separating concerns early, because the backend, mobile, and dashboard pieces each evolved on different timelines but still had to remain compatible through the API contract.

## 6.3 Future Work

Future improvements could include push-triggered geofencing, better responder allocation logic, offline-first alert submission, automated escalation when alerts remain unresolved, and more detailed analytics dashboards. A production deployment could also include stronger observability, role administration workflows, and improved disaster recovery support.

Other possible extensions include real-time map clustering for incidents, travel-route sharing for safer journeys, richer responder assignment rules, and support for multilingual alerts.

Additional work could also formalise backup and restore processes for the database, introduce a more complete audit interface for administrators, and add offline queueing so that alerts can be stored locally and sent when connectivity returns.

---

# References

Use IEEE style references for any sources used in the final dissertation. Typical entries should include books, journal articles, API documentation, and official framework documentation. All externally sourced figures, code snippets, and factual claims should be cited in the text and listed here.

Suggested reference list:

[1] ER-SOS Project Overview, “Emergency Response Application - Project Overview,” 2026.

[2] ER-SOS Team, “Emergency Response Application - System Architecture,” 2026.

[3] I. Sommerville, Software Engineering, 10th ed. Pearson, 2016.

[4] R. S. Pressman and B. R. Maxim, Software Engineering: A Practitioner’s Approach, 8th ed. McGraw-Hill, 2014.

[5] React Native, “Getting Started,” 2026. [Online]. Available: https://reactnative.dev/docs/getting-started. [Accessed: 13 Jul. 2026].

[6] React, “React Documentation,” 2026. [Online]. Available: https://react.dev/. [Accessed: 13 Jul. 2026].

[7] Node.js, “Node.js Documentation,” 2026. [Online]. Available: https://nodejs.org/en/docs. [Accessed: 13 Jul. 2026].

[8] PostgreSQL Global Development Group, “PostgreSQL Documentation,” 2026. [Online]. Available: https://www.postgresql.org/docs/. [Accessed: 13 Jul. 2026].

[9] Socket.IO, “Documentation,” 2026. [Online]. Available: https://socket.io/docs/v4/. [Accessed: 13 Jul. 2026].

[10] Twilio, “Twilio Docs,” 2026. [Online]. Available: https://www.twilio.com/docs. [Accessed: 13 Jul. 2026].

[11] SendGrid, “SendGrid Documentation,” 2026. [Online]. Available: https://docs.sendgrid.com/. [Accessed: 13 Jul. 2026].

[12] Google Maps Platform, “Maps JavaScript API Documentation,” 2026. [Online]. Available: https://developers.google.com/maps/documentation/javascript. [Accessed: 13 Jul. 2026].

---

# Appendices

## Appendix A - System Manual

The ER-SOS system is composed of a backend API, a React Native mobile app, a React web dashboard, and a PostgreSQL database. A local installation typically requires Node.js 16 or later, PostgreSQL 13 or later, and a development environment suitable for mobile and web work.

### A.1 Backend Setup

1. Navigate to the backend directory.
2. Install dependencies using the backend package manager.
3. Create a `.env` file with the database, JWT, and external service credentials.
4. Run the database migration and seed commands where applicable.
5. Start the backend in development mode or run the production entry point.

### A.2 Mobile App Setup

1. Navigate to the mobile app directory.
2. Install dependencies.
3. Start the React Native bundler.
4. Run the app on Android or iOS depending on the target device.
5. Ensure geolocation and notification permissions are enabled on the test device.

### A.3 Web Dashboard Setup

1. Navigate to the web dashboard directory.
2. Install dependencies.
3. Create the dashboard environment file with API and socket URLs.
4. Start the development server or build the production bundle.

### A.4 Deployment Notes

The project can be deployed through Docker Compose with the backend, dashboard, and database services started together. The backend health endpoint can be used to confirm that the API is running. Production deployment should use secure secrets, HTTPS, and backed-up database storage.

## Appendix B - User Manual

The user manual should explain the following tasks in concise, screenshot-supported steps:

- register or log in to the mobile app;
- confirm the current location permission prompt;
- press the SOS button to send an emergency alert;
- view the alert confirmation and location details;
- manage emergency contacts;
- review alert history;
- sign in to the web dashboard as a responder or administrator;
- view active incidents, open incident details, and update alert status;
- review analytics and incident summaries.

Instructions should be written from the point of view of the end user and should avoid implementation detail beyond what is necessary to complete the task.

## Appendix C - Management Reports

The management reports section should include sample outputs generated from the operational system, such as:

- total alert counts by status;
- incident counts by type;
- average resolution time;
- responder availability summaries;
- notification delivery summaries;
- unresolved incident queues;
- monthly or quarterly incident trends.

These reports demonstrate whether the system provides meaningful management information and whether the dashboard supports operational decision-making.