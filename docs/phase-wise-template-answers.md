HouseHunt Phase Wise Template Answers

Project name

HouseHunt

Team member

Michael

Project summary

HouseHunt is a MERN house rent web application for renters, property owners, and admins.
Renters can search properties, view property details, request bookings, upload payment proof, and create support tickets.
Owners can manage properties, upload images and virtual tour pictures, review booking requests, and confirm or reject payments.
Admins can approve owner accounts and manage support tickets.

Brainstorming and idea prioritization

Problem selected

Many renters still search rental houses manually through chat groups, social media, or word of mouth.
Property details are often incomplete.
Owners also need a simple way to manage property listings and booking requests.

Ideas generated

House rent listing website
Owner property management
Property image upload
Virtual tour gallery using pictures
Renter search and filter
Booking request system
Payment proof upload
Admin approval for owners
Support ticket system
Admin dashboard
Simple chat between renter and owner
Booking history

Prioritized ideas

High priority

Authentication and role access
Owner approval
Property CRUD
Property image upload
Renter property search
Booking request and payment proof
Support tickets
Admin dashboard

Medium priority

Virtual tour gallery
Booking history
Owner booking actions
Payment status flow

Low priority

Advanced recommendation engine
Map search
Real time chat

Reason for priority

The high priority features are needed for the system to work as a complete rental prototype.
The medium priority features improve the demonstration and user experience.
The low priority features are useful but too large for the current project timeline.

Define problem statements

Problem statement 1

I am a renter.
I am trying to find a suitable rental house.
But property information is scattered and not always complete.
Because many listings are shared manually through different platforms.
Which makes me feel unsure and wastes time.

Problem statement 2

I am a property owner.
I am trying to share my rental property and handle booking requests.
But managing property data, images, and renter requests manually is difficult.
Because there is no single system for property listing and booking management.
Which makes me feel inefficient and unorganized.

Problem statement 3

I am an admin.
I am trying to keep the platform safe and organized.
But owners need to be checked before they can add properties.
Because fake or unverified owners can reduce trust.
Which makes owner approval and support management important.

Empathy map

Target user

Renter looking for a rental house.

Says

I want to see available rental houses quickly.
I need clear property details before contacting the owner.
I want to know the price, location, and house pictures.
I want booking status to be clear.

Thinks

Is this property still available.
Is the owner trusted.
Is the price suitable for my budget.
Can I see pictures before booking.

Does

Searches property listings.
Filters by city and price.
Opens property detail.
Sends booking request.
Uploads payment proof after owner approval.

Feels

Confused when information is incomplete.
Worried about fake listings.
Relieved when property details and booking status are clear.

Solution requirements

Functional requirements

User registration and login
JWT authentication
Role based access for admin owner renter
Owner starts as pending
Admin can approve or reject owner
Guest can view properties
Owner can create edit delete property
Owner can upload property images
Owner can upload virtual tour images
Renter can search and filter properties
Renter can request booking
Owner can approve or reject booking
Renter can upload payment proof after booking approval
Owner can confirm or reject payment proof
Renter can view booking history
User can create support ticket
User can reply support ticket
Admin can reply and resolve support ticket
Admin can view dashboard summary

Non functional requirements

Usability

The interface should be simple and easy to understand for beginner users.

Security

The system uses JWT authentication and role based middleware to protect routes.

Reliability

The backend validates important data such as price, role, owner approval, and booking status.

Performance

The app uses simple queries and minimal frontend state to keep the prototype light.

Availability

The app can run locally using Node, Express, React, and MongoDB.

Scalability

The project separates frontend, backend, controllers, routes, models, and middleware so features can be expanded later.

Technology stack

User interface

React and CSS

Application logic

Node and Express

Database

MongoDB with Mongoose

Authentication

JWT and bcrypt

File storage

Local uploads folder using Multer

Frontend build tool

Vite

External API

No external API is required for the current version.

Infrastructure

Local development environment.

Open source frameworks

React
Vite
Express
Mongoose
Multer
bcryptjs
jsonwebtoken

Security implementation

Password hashing using bcryptjs
JWT token authentication
Role based route protection
Owner approval middleware
File type validation for uploads

Data flow diagram description

Level 0

User interacts with HouseHunt web application.
The frontend sends requests to the backend API.
The backend validates requests and communicates with MongoDB.
MongoDB stores users, properties, bookings, and support tickets.
Uploaded files are stored in the local uploads folder.

Level 1

Authentication flow

User submits register or login data.
Backend validates data.
Backend stores user or checks credentials.
Backend returns JWT token.
Frontend stores token and uses it for protected requests.

Property flow

Owner submits property data.
Backend checks owner role and approval status.
Backend stores property in MongoDB.
Renter or guest requests property list.
Backend returns available properties.

Booking flow

Renter sends booking request.
Backend stores booking with pending status.
Owner approves or rejects booking.
Renter uploads payment proof after approval.
Owner confirms or rejects payment proof.
Booking and property status are updated.

Support flow

User creates support ticket.
Admin views ticket.
Admin replies or resolves ticket.
User can reply to own ticket.

User stories

US 1

As a renter, I can register and login so that I can use booking features.

Acceptance criteria

Renter can create account.
Renter can login with email and password.
Wrong login shows an error message.

Priority

High

US 2

As an owner, I can register but my account starts pending so that admin can verify me first.

Acceptance criteria

Owner account has pending status.
Pending owner cannot add property.
Approved owner can add property.

Priority

High

US 3

As an admin, I can approve or reject owner accounts so that only verified owners can add properties.

Acceptance criteria

Admin can see pending owners.
Admin can approve owner.
Admin can reject owner.

Priority

High

US 4

As an owner, I can create, edit, and delete property so that I can manage my listings.

Acceptance criteria

Owner can add property.
Owner can open edit page.
Owner can update property.
Owner can delete property.

Priority

High

US 5

As a renter, I can search properties by city, type, and price so that I can find suitable rentals.

Acceptance criteria

Search by city works.
Filter by property type works.
Price dropdown filter works.

Priority

High

US 6

As a renter, I can request booking so that I can reserve a property.

Acceptance criteria

Renter can choose start and end date.
Booking starts as pending.
Owner can see booking request.

Priority

High

US 7

As an owner, I can approve or reject booking requests so that I can control property availability.

Acceptance criteria

Owner can approve pending booking.
Owner can reject pending booking.
Approved booking lets renter upload payment proof.

Priority

High

US 8

As a renter, I can upload payment proof after approval so that owner can verify payment.

Acceptance criteria

Payment upload appears after booking approval.
Owner can confirm payment.
Owner can reject payment proof.
Renter can see rejected payment proof status.

Priority

High

US 9

As a user, I can create and reply to support tickets so that problems can be handled.

Acceptance criteria

User can create ticket.
User can view own tickets.
User can reply to own ticket.
Admin can reply and resolve ticket.

Priority

Medium

Project planning

Sprint 1

Functional requirement

Project setup and authentication

User stories

Register login JWT roles admin owner renter
Owner pending status
Admin approval route

Story points

10

Priority

High

Sprint 2

Functional requirement

Property management

User stories

Owner property CRUD
Public property list
Property search and filter

Story points

12

Priority

High

Sprint 3

Functional requirement

Image upload and virtual tour

User stories

Upload property images
Upload virtual tour pictures
Open full image

Story points

8

Priority

Medium

Sprint 4

Functional requirement

Booking and payment

User stories

Booking request
Owner approve reject booking
Payment proof upload
Owner confirm reject payment

Story points

14

Priority

High

Sprint 5

Functional requirement

Support and admin

User stories

Support ticket
Ticket reply
Admin dashboard
Admin owner approval

Story points

10

Priority

Medium

Sprint 6

Functional requirement

Frontend pages and final cleanup

User stories

React frontend
Role based sidebar
Documentation
Testing checklist
Demo script

Story points

16

Priority

High

Project schedule

Milestone 1

Project setup and configuration
May 03 to May 09

Milestone 2

Backend development
May 10 to May 16

Milestone 3

Database development
May 17 to May 23

Milestone 4

Frontend development
May 24 to Jun 01

Milestone 5

Project implementation
Jun 02 to Jun 03

Problem solution fit

Customer problem

Renters need a clearer way to find rental properties and send booking requests.
Owners need a simple way to manage properties and bookings.
Admins need a way to verify owners and handle issues.

Current behavior

Renters often search manually through different platforms.
Owners often manage inquiries manually.
Admins need to keep the platform organized.

Solution

HouseHunt provides one web application for property search, owner property management, booking requests, payment proof, and support tickets.

Fit

The solution fits the problem because it gives each role a clear workflow.
Guests can browse.
Renters can book.
Owners can manage listings.
Admins can approve owners and handle support.

Proposed solution

Problem statement

Rental property search and booking can be difficult when property information, owner communication, and booking status are handled manually.

Idea description

HouseHunt is a MERN based web application that provides property listing, search, owner management, booking, payment proof, and support ticket features.

Novelty

The project combines property listing, owner approval, virtual tour gallery, booking status flow, and support tickets in one simple prototype.

Social impact and customer satisfaction

Renters can find property details more easily.
Owners can manage listings and bookings more efficiently.
Admins can reduce unverified owner activity.

Business model

The future model can include owner listing fees, premium property promotion, or service commission.

Scalability

The project can be expanded with chat, map search, online payment, advanced analytics, and recommendation features.

Solution architecture

Frontend layer

React handles pages, forms, role based navigation, property cards, booking pages, support pages, and admin dashboard.

Backend layer

Express handles API routes, controllers, middleware, authentication, role access, file upload, and business rules.

Database layer

MongoDB stores users, properties, bookings, and support tickets.

File storage layer

Multer stores property images, virtual tour images, and payment proof files in local uploads folder.

Authentication layer

JWT protects routes.
Role middleware controls admin, owner, and renter access.
Approved owner middleware prevents pending owners from adding properties.

UAT summary

Testing environment

Local web application
Frontend localhost 5173
Backend localhost 5000
MongoDB local database

Credentials

Admin email admin@househunt.local
Admin password Admin12345

Test cases

TC 001

Scenario

Register renter

Expected result

Renter account is created and user can login.

Status

Pass

TC 002

Scenario

Register owner

Expected result

Owner account is created with pending status.

Status

Pass

TC 003

Scenario

Admin approves owner

Expected result

Owner status changes and owner can add property.

Status

Pass

TC 004

Scenario

Owner creates property

Expected result

Property is stored and appears in owner property list.

Status

Pass

TC 005

Scenario

Renter searches property

Expected result

Filtered available properties are shown.

Status

Pass

TC 006

Scenario

Renter creates booking request

Expected result

Booking is created with pending status.

Status

Pass

TC 007

Scenario

Owner approves booking

Expected result

Booking changes to approved and renter can upload payment proof.

Status

Pass

TC 008

Scenario

Owner rejects payment proof

Expected result

Payment status changes to rejected and renter can see rejected message.

Status

Pass

TC 009

Scenario

Support ticket reply and resolve

Expected result

Admin can reply, user can reply, and admin can resolve ticket.

Status

Pass
