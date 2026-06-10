HouseHunt FSD Documentation

Introduction

Project title

HouseHunt

Team member

Michael

Role

Full stack developer

Project overview

Purpose

HouseHunt is a MERN house rent web application created as a capstone prototype.
The purpose of the project is to help renters search properties, request bookings, upload payment proof, and communicate issues through support tickets.
The project also helps owners manage properties and bookings.
Admins can approve owners and manage support tickets.

Features

User register and login
JWT authentication
Admin owner renter roles
Owner approval flow
Property CRUD
Property images
Virtual tour gallery using pictures
Property search and filter
Booking request
Payment proof upload
Payment proof confirmation and rejection
Support ticket with replies
Admin dashboard

Architecture

Frontend

React is used for the frontend.
The frontend contains pages for properties, login, register, owner actions, bookings, support tickets, admin dashboard, property detail, and edit property.
The frontend communicates with the backend using fetch.

Backend

Node and Express are used for the backend.
The backend contains routes, controllers, middleware, models, and upload handling.
JWT middleware protects private routes.
Role middleware controls admin, owner, and renter access.

Database

MongoDB stores application data.
Mongoose is used to define schemas and interact with the database.

Database collections

Users
Properties
Bookings
SupportTickets

Setup instructions

Prerequisites

Node
npm
MongoDB

Installation

Open terminal in the project folder.
Install dependencies.

npm run setup

Create admin account.

npm run seed:admin

Start backend.

npm run dev

Start frontend in another terminal.

npm run frontend

Environment variables

Backend uses environment variables for MongoDB connection, JWT secret, and port.
The real env file should not be uploaded publicly.
The env example file can be used as a guide.

Folder structure

Root

package json files
README
docs folder
backend folder
frontend folder

Backend

config
controllers
middleware
models
routes
scripts
uploads
utils
server.js

Frontend

index.html
src
App.jsx
styles.css
main.jsx

Running the application

MongoDB

Start MongoDB local server.

Backend

npm run dev

Frontend

npm run frontend

Local URLs

Backend localhost 5000
Frontend localhost 5173

API documentation

Auth

POST api auth register

Registers a new renter or owner.

POST api auth login

Logs in user and returns JWT token.

Protected

GET api protected me

Returns current logged in user profile.

Admin

GET api admin owners pending

Returns pending owner accounts.

PATCH api admin owners ownerId approve

Approves owner account.

PATCH api admin owners ownerId reject

Rejects owner account.

GET api admin dashboard

Returns admin dashboard summary.

Properties

GET api properties

Returns available properties with optional filters.

GET api properties propertyId

Returns property detail.

GET api properties my

Returns owner properties.

POST api properties

Creates property for approved owner.

PUT api properties propertyId

Updates owner property.

DELETE api properties propertyId

Deletes owner property.

POST api properties propertyId images

Uploads property images.

POST api properties propertyId virtual tour

Uploads virtual tour images.

Bookings

POST api bookings

Creates booking request for renter.

GET api bookings my

Returns renter booking history.

GET api bookings owner

Returns owner booking requests.

PATCH api bookings bookingId approve

Owner approves booking.

PATCH api bookings bookingId reject

Owner rejects booking.

POST api bookings bookingId payment proof

Renter uploads payment proof.

PATCH api bookings bookingId confirm payment

Owner confirms payment.

PATCH api bookings bookingId reject payment

Owner rejects payment proof.

Support tickets

POST api support tickets

Creates support ticket.

GET api support tickets my

Returns user's own tickets.

PATCH api support tickets ticketId user reply

User replies to own ticket.

GET api support tickets admin

Admin views all support tickets.

PATCH api support tickets ticketId reply

Admin replies to ticket.

PATCH api support tickets ticketId status

Admin updates ticket status.

Authentication

Authentication is handled using JWT.
When user logs in, backend returns token.
Frontend stores token in local storage.
Token is sent using Authorization Bearer header.
Protected routes check the token.
Role middleware checks whether user is admin, owner, or renter.
Approved owner middleware checks that owner is approved before adding property.

User interface

The user interface uses a sidebar layout.
Guests can see property list and property detail.
Login, register, and logout controls are placed at the top right.
Owner can access Add Properties.
Admin can access Admin page.
Renter and owner can access Support and Bookings.

Testing

Testing was done by running backend routes and frontend build.
Main flows were checked manually.

Tested flows

Register and login
Owner approval
Property CRUD
Image upload
Virtual tour upload
Search and filter
Booking request
Booking approval
Payment upload
Payment confirmation
Payment rejection
Support ticket reply
Admin dashboard

Screenshots or demo

Screenshots should include property list, login page, owner add property page, edit property page, booking page, support page, admin dashboard, and terminal build success.
Demo video should follow the demo video script in docs.

Known issues

The project uses local file upload storage.
The app does not include real online payment.
The app does not include map search.
The app does not include real time chat.

Future enhancements

Online payment gateway
Map based property search
Real time chat
Image preview modal
Notification system
Advanced admin reports
Property recommendation feature
