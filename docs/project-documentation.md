HouseHunt Project Documentation

Project overview

HouseHunt is a MERN house rent web application.
The project is built for a capstone prototype.
The app helps renters find rental properties and send booking requests.
Owners can manage their own properties and handle bookings.
Admins can approve owner accounts and manage support tickets.

Technology used

MongoDB
Express
React
Node
Plain JavaScript
JWT authentication
Multer file upload

Project architecture

Frontend

The frontend is built with React and Vite.
It handles the user interface for guests, renters, owners, and admins.
The frontend sends requests to the backend API using fetch.

Backend

The backend is built with Express.
It handles authentication, protected routes, role permissions, property data, booking data, uploads, support tickets, and admin actions.

Database

MongoDB is used to store users, properties, bookings, and support tickets.
Mongoose is used to create models and communicate with MongoDB.

Main roles

Admin

Admin can approve or reject owner accounts.
Admin can view dashboard summary.
Admin can reply support tickets without resolving.
Admin can resolve support tickets.

Owner

Owner starts with pending status.
Owner must be approved by admin before adding properties.
Owner can create, edit, delete, and view properties.
Owner can edit property from a separate edit page.
Owner can upload property images and virtual tour images.
Owner can view booking requests for owned properties.
Owner can approve, reject, and confirm payment.
Owner can reject payment proof.

Renter

Renter can view available properties.
Renter can search properties using filters.
Renter can request a booking.
Renter can upload payment proof.
Renter can view booking history.
Renter can create support tickets.
User can reply to own support ticket.

Guest

Guest can view available properties.
Guest can open property detail.
Guest must login before booking.

Completed features

Register and login
JWT authentication
Role based access
Owner approval flow
Property CRUD
Property image upload
Virtual tour image upload
Property search and filter
Booking request
Payment proof upload
Property status flow
Support ticket flow
Admin dashboard
Frontend pages for main flows

Price rule

Property price uses Rupiah.
Property price must be at least 100000.
Property price must be in multiples of 100000.
Search filter price uses dropdown values in multiples of 500000.

How to run

Start MongoDB first.

Run backend setup from the project folder.

npm run setup

Create admin user.

npm run seed:admin

Run backend.

npm run dev

Run frontend in another terminal.

npm run frontend

Admin account

Email admin@househunt.local
Password Admin12345

Testing summary

The backend routes were tested with local requests.
The frontend build was tested with Vite build.
The main user flows were checked through the app structure.

Future improvement

Better image preview modal
More complete chat feature
More detailed payment flow
More advanced admin reports
