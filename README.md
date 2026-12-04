# ECE1724 Final Project Report: Office Hour Scheduler
###  Team Information
Andrew Tong - 1004914033 - andrews.tong@mail.utoronto.ca

## Motivation
Currently, office hours for professors are specified with fixed timeframes. These are workable but pose two logistical issues: the number of students may exceed the available time, and the office hour time itself may not align with student availability. These issues interfere with students who require further assistance in understanding course material, and are difficult for professors to accommodate due to scheduling concerns and unpredictable volume.

Students are the primary users as they need to find and secure help at a time that works for them, and to be told quickly when a time they wanted opens up. Professors are the second group, their scheduled time is limited, and they want it used by students who need it without managing bookings and cancellations by hand. 

This problem is worth addressing because access to timely academic support can influence a student's understanding of material. When office hours are overcrowded or inaccessible, students may be left without clarification on important concepts, which can negatively affect their learning experience. Professors are also placed under pressure when they must assist unpredictable numbers of students within a limited timeframe. A more flexible and organized approach will help ensure that students receive the assistance they need while making academic support more manageable for professors to provide. 

Piazza is a currently used asynchronous Q&A platform that solves these logistical issues, while sacrificing the real-time in-person communication benefit of office hours. Drop-in sessions and email coordination do not guarantee that students will be seen and do not recover cancelled time. General-purpose scheduling tools handle reserving a time, but, to our knowledge, they do not let a student ask for any of several acceptable slots and then offer a free slot to waiting students in a fair, time-limited order. This project aims to provide a solution that avoids the aforementioned limitation.

## Objectives 
The primary objective of the Office Hour Scheduler was to develop an office hours scheduling platform that simplifies coordination between students and professors. Traditional office hours involve fixed scheduling and no visibility into student volume until the office hour is held. Our goal was to address these limitations by providing a unified and accessible platform that streamlines the scheduling process for both users.

Through this project, our team aimed to achieve two primary objectives:

1. **Enhance Office Hour Coordination:** Increase the versatility and robustness of office hour timeslots by providing a platform to schedule them with a specified student capacity. In doing so, the student volume will be predictable, and timeslots for office hours will be more flexible for both the student and professor. In addition, students may attach relevant academic files to their booking, allowing the professor to prepare for the student's concerns ahead of time.

3. **Develop an Intuitive Full-Stack Application:** While completing the above objective, design an application using UI elements learned in lecture to provide an intuitive and sensible user experience for both students and professors.

Ultimately, our project aimed to improve the accessibility of office hours while maintaining its core benefit: Real-time in-person communication with the professor.

## Technical Stack
### Architecture: Next.js Full Stack
Our application was developed using a full-stack architecture based on Next.js, utilizing its App Router to implement both the frontend and backend within a single application. Rather than separating the frontend and backend into independent React and Express services, using Next.js allowed us to simplify communication between the frontend and the backend logic of the app.

The frontend uses React and TypeScript to provide an interactive user interface, with Next.js Server Components handling initial data retrieval and rendering. Client Components are used where interactivity is required, such as booking appointments, managing courses, and handling real-time updates. Tailwind CSS and shadcn/ui components are used to provide aesthetically pleasing user interfaces, as well as interactive client actions that are easy for the user to understand. In particular, shadcn/ui Card, Button, and Dialog components were used throughout the frontend to provide an intuitive user experience.

On the backend, PostgreSQL with Prisma is used to store relational data, while a Cloudflare R2 bucket is used to store files attached by student bookings. Next.js Server Actions handle operations to access and modify the database such as creating and deleting office hours, managing course enrollments, and processing bookings. These server actions invoke Prisma queries, which execute the relevant data mutations for each action. Route Handlers provide API endpoints for functionality requiring direct HTTP communication, including authentication via Better Auth and Server-Sent Events (SSE) via an event emitter.

### Database: PostgreSQL with Prisma
PostgreSQL was selected as the database container for the application. Due to the relational nature of all the data relevant to the project, the database schema was designed around the relationships between these entities. The entities involved are:

- Users
- Courses
- Course Enrollments
- Office Hours
- Bookings
- Booking Attachments

For example, a professor can create multiple courses, students can enroll in multiple courses, and each course can contain multiple office hour sessions. Office hour sessions can then have multiple student bookings, with each booking potentially containing multiple file attachments. These relationships are represented using primary and foreign keys, allowing PostgreSQL to maintain referential integrity between related records.

Prisma ORM was used as the primary interface between the Next.js backend and PostgreSQL. Rather than writing raw SQL queries for routine database operations, Prisma provides type-safe, convenient functions for interacting with database records through the Prisma client. This allows the application to data mutations directly through TypeScript.

Prisma's relational query capabilities also allow related records to be retrieved together, which is a key feature for this project. For example, when retrieving an office hour, the application can also retrieve its associated course name/code, and booking count. This allows the display of all relevant office hour information with the use of one query.

Here is the relation structure:

![](https://i.ibb.co/xS48kW4g/ece1724database.png)

### File Storage: Cloudflare R2
A Cloudflare R2 bucket is used to store all student booking file attachments. Upon creating a booking, a fileUpload function is called, which generates a URL executing a PutObjectCommand into the bucket. If the functions return successfully, the URL is executed via fetch and the attachment is uploaded into the bucket. The file name and file key are stored in the SQL database in a BookingAttachments table. The support file formats are .pdf, .png, and .jpg to restrict malicious file uploads.

On the professor's homepage, they can access all attachments of a student's booking. Through user interaction, a professor can generate fetch the file keys of a booking's attachment and generate a download URL for said attachment.

Upon deletion/unenrollment of a course or unbooking/deletion of an office hour, all booking attachments are deleted accordingly to avoid orphaned files. Should a student upload multiple attachments and one fails to upload, the booking will not be entered despite the files being uploaded. Thus, the uploaded files are deleted upon error to also prevent orphaned files in the bucket.

### Authentication
Better Auth was used to implement user authentication and session management. It handles user registration, login, and session persistence, allowing users to securely access the application. We also incorporated role-based authorization to distinguish between student and professor accounts, restricting access to functionality based on each user's assigned role. Session verification is performed on the server side via auth.api.getSession() before any role-specific server actions are executed, as well as when accessing the user's homepage.  

### Server-Sent Events (SSE)
SSE was implemented to provide real-time updates between the server and connected clients. Unlike traditional request-response communication, SSE allows the server to push updates to clients through a persistent HTTP connection. To do this, the server hosts an API endpoint at /api/events/" that starts a server-to-client connection with users connected to the web app at any given time. To manage these connections, we implemented a custom event emitter that maintains the list of connected users, along with a broadcast function utilizing client.enqueue to broadcast data to all connected clients.

Upon loading the office hour section in the homepage, an EventSource is initialized which subscribes the client to the event emitter. When a relevant operation, such as booking or cancelling an office hour, occurs, the backend broadcasts an event through the emitter to connected clients. These clients listen for incoming events using the browser's EventSource API and updates their local application state accordingly.

This approach allows changes in office hour availability and booking capacity to be reflected across connected users without requiring manual page refreshes.

# Core Features
Outline the main features of your application and explain how they fulfill the course project requirements and achieve your objectives.

## Viewing of Courses and Office Hours via User Homepage
The application provides separate homepages for students and professors, presenting information and functionality relevant to each user role.

Students can view their enrolled courses, browse the available course catalogue, and view upcoming office hours for courses in which they are enrolled. They can also see their existing bookings and the remaining availability of office hour sessions.

Professors, on the other hand, can view the courses they manage and their upcoming office hour sessions. Each session displays relevant information, including its associated course, scheduled time, booking capacity, and current number of bookings.

To avoid redundant information, only office hours with a start time later than or equal to the current time are displayed.

## Creation and Deletion of Office Hours and Courses
Professors can create courses by providing a course name and course code, making it available for students to discover and enroll in. They can also delete courses that are no longer offered. When a course is removed, its associated office hour sessions and bookings are deleted via cascade.

In addition to course management, professors can create office hour sessions for their courses by specifying the scheduled start and end times, as well as the maximum number of students permitted to book each session. Existing sessions can also be deleted when they are no longer required. Deleting an office hour session also results its bookings being deleted via cascade. 

As the deletion operations are destructive, a confirmation dialog is used to confirm the professor's intention before proceeding.

## Enrolling and Unenrolling in Courses
Students can browse the available courses and enroll in courses they are currently attending. Once enrolled, these courses are added to their personal course list, allowing them to access the associated office hour sessions and make bookings. Courses in which students are already enrolled are excluded from the available course catalogue to prevent duplicate enrollments.

Students can also unenroll from courses should be drop or withdraw from said course. This removes the course from their enrolled course list and updates the available course catalogue accordingly.

## Booking and Unbooking of Office Hours
Students can book available office-hour sessions directly from their homepage. Each office-hour listing displays its scheduled time, course, and current booking availability, allowing students to identify sessions that fit their schedules. When a student selects a session, the system creates a booking associated with their account and the corresponding office hour. The application also checks the session's capacity on the server to prevent bookings when the maximum number of students has already been reached.

When creating a booking, students also have the option to attach files to the booking, in the following formats: .pdf, .png, .jpg. This allows students to post course material that they intend to review, allowing professors to access the material and prepare for the office hour ahead of time if necessary.

Students can also cancel an existing booking through the unbooking functionality. When a booking is cancelled, the associated record is removed, and the session's available capacity is updated accordingly. These operations allow students to manage their office-hour attendance without requiring manual coordination with professors.

To keep booking information current, the application uses Server-Sent Events (SSE) to broadcast booking-count changes to connected users. When a student books or cancels a session, the updated count is reflected on the dashboards of other connected users without requiring them to refresh the page.

# Advanced Features 
## User Authentication and Authorization
Better Auth is incorporated into the app for user authentication and role-based authorization. Students and professors will have access to their own homepages, where they can execute actions relevant to their role. Students will have access to viewing office hours for their enrolled courses, as well as enrolling in courses and joining office hour timeslots. Professors will be able to view courses they are teaching, office hours that are planning to host, as well as creation/deletion of both courses and office hours. 

Through user ID fetching and role authorization, non-authorized actions are forbidden. (e.g. if the current user role is a student, accessing the professor homepage and all actions requiring professor authorization are prohibited.)

## Real-Time Functionality
A server-side event emitter is used to broadcast changes in bookings to all users currently accessing the web app. The office hour section for both the student and professor homepages initializes an EventSource that connects to the SSE endpoint hosted by the server, allowing it to retrieve any broadcast that the server sends. This EventSource listens for broadcasts while the page is open. Upon a student making or canceling a booking, a broadcast with the updated data for the relevant office hour is sent (officeHourId, capacity, remaining). All clients then receive the broadcast's data and updates their client state with the broadcasted data.

# User Guide

## 1. User Registration

When accessing the application without having logged in, users are first presented with the login page. Existing users can enter their registered email address and password to authenticate and access the application.


1. Navigate to the application's URL in your web browser. If unchanges, this is "localhost:3000".
2. Enter your registered email address in the email field.
3. Enter your password in the password field.
4. Select the Sign In button to log in.
5. Upon successful authentication, you will be redirected to the homepage.

If you do not have an account, you may also sign up for an account on the same page.


**Note:** A method to create professor accounts was not implemented, as the sign-up implementation would be redundant and its circumstances and authorizations being out of scope for the project to consider. To test the professor homepage, edit a user's role in the Users table to "PROFESSOR" in [Prisma Studio](#2create-a-database). Then, log in using the modified user. 

## 2. Student Homepage

### 2.1. Course Enrollment / Unenrollment
**Enrolling in a Course**

1. Navigate to the **Course Catalogue** section on the Student Homepage.
2. Browse the list of available courses that you are not currently enrolled in.
3. Locate the course you wish to join and select its **Enroll** button.
4. Once successfully enrolled, the course will appear in your **My Courses** section.

**Unenrolling from a Course**

1. Navigate to the **My Courses** section on the Student Homepage.
2. Locate the course you wish to leave.
3. Select its **Unenroll** button.
4. Once successfully unenrolled, the course will be removed from your enrolled courses and will become available in the Course Catalogue again.

**Note:** Students can only view and access office hours associated with courses in which they are enrolled.

### 2.2 Office Hour Booking / Unbooking

**Booking an Office Hour**

1. Navigate to the **Available Office Hours** section on the Student Homepage.
2. Browse the available office hours for your enrolled courses. The start/end time and its capacity will be displayed to you.
3. Locate the session you wish to attend and select its **Book** button. If there is no remaining space, the Book button will not be available.
4. If desired, attach files relevant to the material you wish to review. Accepted file formats are PDF, PNG, and JPG.
5. Once successfully booked, the session will appear in your upcoming bookings.

**Unbooking an Office Hour**

1. Navigate to the **My Bookings** or upcoming bookings section on the Student Homepage.
2. Locate the office-hour session you wish to cancel.
3. Select its **Unbook** button.
4. Once successfully cancelled, the booking will be removed from your list of upcoming bookings, and the session's available capacity will be updated.


## 3. Professor Homepage
### 3.1 Course Creation / Deletion
**Creating a Course**

1. Navigate to the **My Courses** section on the Professor Homepage.
2. Select the **Create Course** button to open the course creation form.
3. Enter the required course information.
4. Select **Create** to submit the form.
5. Once successfully created, the course will appear in your list of managed courses.

**Deleting a Course**

1. Navigate to the **My Courses** section on the Professor Homepage.
2. Locate the course you wish to remove.
3. Select its **Delete** button.
4. Confirm the deletion if prompted.

**Note:** Deleting a course also deletes all associated office hours, bookings, and uploaded attachments. This operation is permanent, so ensure that the course is no longer needed before proceeding.

### 3.2 Office Hour Creation / Deletion
**Creating an Office Hour**

1. Navigate to the **Office Hours** section on the Professor Homepage.
2. Select the **Create Office Hour** button to open the creation form.
3. Select the course for which you want to schedule the session. You can only select courses which you are teaching.
4. Enter the office hour's start time, end time, and maximum booking capacity.
5. Select **Create** to submit the form.
6. Once successfully created, the office hour will appear in the list of scheduled sessions for the selected course.

**Deleting an Office Hour**

1. Navigate to the **Office Hours** section on the Professor Homepage.
2. Locate the session you wish to remove.
3. Select its **Delete** button.
4. Confirm the deletion if prompted.

**Note:** Deleting an office-hour session also deletes all associated bookings and uploaded attachments.

### 3.3 Viewing Student Bookings and Attachments

1. Navigate to the **Office Hours** section on the Professor Homepage.
2. Locate the office hour you wish to review.
3. Click on the office hour card to view its booking details.
4. A list of all the booked students and their attachments is provided. Click on any attachment to download it.

# Development Guide
Here is the setup guide required to execute this project locally.

## Database Setup
In order to use the application for yourself, first ensure that PostgreSQL is installed and running locally Create a database for the project, and specify the DB name in the DATABASE_URL in the .env configuration below alongside with the username and password of the PSQL account that owns the DB.

### Step 1: Start the PostgreSQL Server

Ensure that the PostgreSQL server is running before attempting to connect.

**macOS (Homebrew):**
```bash
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo systemctl start postgresql
```

**Windows:**

Start the PostgreSQL service through Windows Services or PowerShell:
```powershell
Start-Service postgresql-x64-18
```
Replace the service name with the version installed on your machine.

### 2. Create a Database

Execute the following SQL command to create your database. The name can be anything, but make sure you specify the same DB name in the DATABASE_URL env argument.

```sql
CREATE DATABASE if NOT EXISTS office_hours;
```


Once the database is created, install the project dependencies:
`npm install`

Then, generate the Prisma client and apply database migrations:
`npx prisma generate`
`npx prisma migrate dev`

Use the following command to inspect the database and modify any entries as desired:
`npx prisma studio`

## Cloudflare R2 Setup
To set up Cloudflare R2 for this project, navigate to Cloudflare and sign in or create an account. Access the Cloudflare Dashboard and select **R2 Object Storage**.

Select Create bucket, and enter "office-hour-attachments" as the bucket name. You may use any name, but make sure you specify the same name in the .env file below.

Select the appropriate location and storage settings, and create the bucket. If prompted, enable R2 for your account.

### API Tokens
This project uses the AWS S3 SDK to communicate with Cloudflare R2. Therefore, S3-compatible API credentials must be generated.
Navigate to the R2 API Tokens section, and select Create API Token.

Assign the token the necessary object read and write permissions for the office-hour-attachments bucket. Create the token and save the generated credentials.

Record the following values and insert them into the .env file:
Account ID, Access Key ID, Secret Access Key.

### Bucket CORS
Since files are uploaded directly from the browser using presigned URLs, the bucket must allow cross-origin requests from the local development environment.

Open the office-hour-attachments bucket and navigate to its Settings section.
Locate the CORS policy configuration.

Add the following policy:
``` 
[
  {
    "AllowedOrigins": ["http://localhost:3000"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```
This configuration permits the local application to upload files directly to the bucket using HTTP PUT requests with the appropriate content-type header.

If the application is accessed through a different development origin, update AllowedOrigins accordingly.

## BetterAuth Setup
Generate a secure secret using a cryptographically secure random generator. For example: 
`openssl rand -base64 32`

Copy the generated value into BETTER_AUTH_SECRET in the .env file and insert the URL of the development into BETTER_AUTH_URL, also in the .env file. If unchanged, it is http://localhost:3000.

## Environment Setup
Set up the following in a .env file:
PostgreSQL username, password and database URL
BetterAuth Secret and URL
Cloudflare R2 account ID, access key ID, secret access key ID, bucket name

```
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/DATABASE_NAME"
BETTER_AUTH_SECRET="YOUR_SECRET_KEY"
BETTER_AUTH_URL="http://localhost:3000"
R2_ACCOUNT_ID="YOUR_ACCOUNT_ID"c
R2_ACCESS_KEY_ID="YOUR_ACCESS_KEY_ID"
R2_SECRET_ACCESS_KEY="YOUR_SECRET_ACCESS_KEY"
R2_BUCKET_NAME="office-hour-attachments"
```

## Testing
Once setup is complete, run the following command to execute the project:
`npm run dev`

The project can then be accessed at "localhost:3000" and tested accordingly.


# AI Assistance & Verification (Summary):

AI was used to provide insight on implementation of real-time features, and all confirmation/form dialog components. Through prompts outlined in ai-session.md, AI meaningfully contributed to:

- SSE implementation via EventSource connections to an event-emitted server endpoint
- Implementation of form input and confirmation dialog via Dialog boxes from shadcn/ui

The provided SSE implementation was tested manually via initializing the server endpoint and creating an EventSource connection in the web console. The team verified that server actions can broadcast data to clients via client.enqueue and specifying the desired data format. Clients can then retrieve said broadcast data in real-time via EventSource.on_message. The team then verified not only that data can be broadcasted in server actions upon execution, but also that setState can be called within the on_message function. This meant that broadcast data can include updated state info upon a successful server action, which can be extracted and used by the client to update client state whenever a broadcast is sent.

AI also suggested using Dialog and AlertDialog shadcn components for form and confirmation inputs. Through the use of sample implementations, the team verified that Dialog components fit the use case of the project for both confirmation and form input. The team evaluated the differences in AlertDialog and Dialog, and considered the recommended use cases for each type. We concluded that the primary difference is that AlertDialog cannot be exited via clicking outside the dialog box, while other differences were generally unremarkable. The team rejected the use of AlertDialog, and opted to use Dialog for all confirmations as we deemed the UX to be more intuitive due to the aforementioned reason.

# Individual Contributions
**Andrew Tong**: Responsible for all components of the project.

# Lessons Learned and Concluding Remarks
The primary takeaway the team had from this project was to carefully consider all possible dependencies and interactions when implementing a feature. Prior to implementing the real-time updates, we initially loaded the pages with a server action, in conjunction with revalidatePath to update pages immediately following user input. However, upon implementing real-time updates, we had to introduce useStates to every relevant data structure in the homepage, and had to adjust the format of the homepages to accommodate these state objects. This also involved examining the dataflow of the app entirely, accommodating for every interaction that office hour states can be affected by. This invalidated our original implementation and introduced a large unexpected amount development time for the project. While we were fortunate enough to not have much work wasted (as revalidatePath is only one line of code), this lack of foresight can easily cost us a lot more work in future settings.

# Video Demo

**Note:** Location has been implemented in the office hour data since the creation of this video. All user features and data flows are unchanged otherwise.

https://github.com/user-attachments/assets/b0c2f854-4065-4a5b-9e96-7a6442af77a6
