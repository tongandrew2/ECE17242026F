# ECE1724 Project Proposal: Office Hour Scheduler
###  Members
Andrew Tong - 1004914033 - andrews.tong@mail.utoronto.ca

# Motivation
Currently, office hours for professors are specified with fixed timeframes. These are workable but pose two logistical issues: the number of students may exceed the available time, and the office hour time itself may not align with student availability. These issues interfere with students who require further assistance in understanding course material, and are difficult for professors to accommodate due to scheduling concerns and unpredictable volume.

Students are the primary users as they need to find and secure help at a time that works for them, and to be told quickly when a time they wanted opens up. Professors are the second group, their scheduled time is limited, and they want it used by students who need it without managing bookings and cancellations by hand. 

This problem is worth addressing because access to timely academic support can influence a student's understanding of material. When office hours are overcrowded or inaccessible, students may be left without clarification on important concepts, which can negatively affect their learning experience. Professors are also placed under pressure when they must assist unpredictable numbers of students within a limited timeframe. A more flexible and organized approach will help ensure that students receive the assistance they need while making academic support more manageable for professors to provide. 

Piazza is a currently used asynchronous Q&A platform that solves these logistical issues, while sacrificing the real-time in-person communication benefit of office hours. Drop-in sessions and email coordination do not guarantee that students will be seen and do not recover cancelled time. General-purpose scheduling tools handle reserving a time, but, to our knowledge, they do not let a student ask for any of several acceptable slots and then offer a free slot to waiting students in a fair, time-limited order.

# Objectives and Functionality
The team is building an office hours scheduler. Professors post office hour timeslots for their courses, with a specified student capacity. If a student is enrolled in a course, they will see the available office hour timeslots for their courses. If the office hour is full, a waitlist will be used for students willing to attend. When a slot frees up, the student at the front of the waitlist will be inserted into the free slot. 
The required application implements functions beyond basic CRUD. The UI will be user-specific: Students should be able to see all available office hour timeslots for their courses, and can join/leave a timeslot as desired provided the timeslot is not full. Professors should be able to create office hour timeslots for courses they are instructing. The office hour interface will update in real time via state management, so an outdated state of a booking does not provide misinformation to the users. All relevant information and relationships will be stored using PostgreSQL. The figure below demonstrates the database design.
![](https://i.ibb.co/HTGgQrFD/ece1724-2.png)

## Application Architecture and Core Features
The application architecture consists of the frontend, the routing and application logic and the database. Typescript will be used to implement all components of the project.
The frontend is implemented using Next.js and React, providing separate interfaces for students and professors. This interface will be decided after role authorization of the user. The student will be provided an interface where they may enroll in courses, see all available office hour timeslots for each course they are enrolled in, as well as view their currently joined office hours. The professor will be provided an interface where they are able to create courses and office hour timeslots with specified capacities. User interaction via the frontend will execute commands and routes handled by the application layer. Tailwind CSS and shadcn/ui will be used to design the frontend layer in an aesthetically convenient manner for user experience. While having unique interfaces will take more time to develop, it will enhance user experience by only displaying interactions relevant to the user (e.g. a student will not see any option to create office hours, a professor will not see any option to join an office hour).

Routing and application logic handles user/role authentication, course enrollment, office hour scheduling/management, and waitlist processing. Through CRUD, the application layer will modify the SQL database according to provided user input, using queries via Prisma ORM. PostgreSQL serves as the persistent data layer: storing user information, course enrollments, office hour timeslots, bookings, and waitlist entries. DigitalOcean Spaces will be used to persist database records, preserving all user and office hour information between boots of the project. As Spaces has not been used by the team before, we will assume that it can seamlessly store SQL data. An alternative cloud storage may be used in case this is not possible.

The project uses server-side functionality provided by Next.js to process user interactions and enforce capacity constraints. In particular, the waitlist will follow FIFO, assigning newly freed spots to the student at the front of the queue. Real-time updates will also be incorporated to ensure that users see current timeslot availability and booking statuses. An assumption made here is that the change can be detected by some measurement of effect or state, allowing for execution of waitlist shifting strictly when a spot frees up. 

## Advanced Features
**User Authentication and Authorization**: If time permits, the team plans to incorporate Better Auth for user authentication and role-based authorization. Students and professors will have access to different user interfaces based on their relevant actions. Students will have access to viewing office hours for their enrolled courses, as well as joining office hour timeslots. Professors will be able to create office hours and specify timeframes/capacities for the students.

**Real-Time Functionality**: Real-time updates of office hour capacity and status are also a planned feature for the project, via state or effect management. This is primarily to avoid the case where two students observe the same office hour capacity upon loading the page and attempt to join simultaneously, leading to a discrepancy in displayed capacity and actual capacity. If the timeslot only permits one more student, one student would be rejected from joining despite the timeslot appearing available to them.
It has been discussed with the team that we design course creation and enrollment as its own module, with specified capacity and instructor. However, in the final project proposal this is deemed out of scope. The team will focus on scheduling office hours, providing a responsive UI and intuitive UX to do so.

# Project Plan and Team Responsibilities
The team will plan towards six milestones, each with a benchmark for completion. Project work will begin on Oct 30, with the following deadlines for each milestone:

**Foundation (Deadline: Nov 4)**. The schema and relevant databases are established. Complete when all tables and relations are established and functional: Office hour timeslots, students, professors, bookings, and waitlists.

**Initial deployment (Deadline: Nov 8)**. A barebones UI is accessible and can be used to create office hour timeslots in the database, as well as add students to timeslots. Complete when office hour timeslots are creatable via the frontend and persist across instantiations via cloud storage.

**Core functionality and frontend (Deadline: Nov 15)**. Use Tailwind and/or shadcn/ui to design the UI as intended, including styling and responsive design implementations. Complete when the user interface is fully designed and fully functional, as specified in the proposal

**Advanced features (Deadline: Nov 22)**. Implement user authentication (student, professor) and real-time updates of office hour timeslots and students attending. Complete when both features are debugged and presentable.

**Submission of Presentation (Deadline: Nov 26)**. Finalize presentation slides and submit, along with the introduction. Use additional time as required to implement advanced features. Complete when presentation slides are submitted.

**Rehearsal and Deliverable Finalization (Deadline: Dec 4)**. No further modifications can be made to the presentation. Rehearse the presentation, create the video demo of the project and reasoning.md if applicable by the due date. 

Distribution of responsibilities and integration of separately developed components is not applicable for this proposal. Andrew will be responsible for all components of the project, and therefore will develop all components together.

The main risk in this project timeline lies in the advanced features and the use of Next.js. Next.js is not fully covered in lecture until Nov 6, and so the initial deployment of the project may take longer than expected due to its learning curve. As for the advanced features, the team lacks experience in implementing such features in the context of this project. Therefore, it is not feasible to accurately estimate their completion time. Milestone 5 and 6 will serve as buffers for the advanced feature development should it take longer than originally estimated. If time does not permit, cut the waitlist feature from the project development to lessen the workload for the live updates component.

# Initial Team Reasoning and AI-Assisted Exploration
## Initial Team Reasoning
Our initial understanding of the problem is that there are two primary limitations of traditional office hours: The rigidness of office hour timeslots, as well as the unpredictable volume of students seeking assistance. To mitigate these two problems, the solution would have to provide flexibility in timeslots and set limits on office hour capacity to ensure every student receives their requested assistance. While these solutions introduce their own limitations, we deem them sufficient for the scope of the project.

Our solution idea was an office hour scheduler, where the professor can specify given timeslots for office hours per week, with a set student capacity for each timeslot. We have considered a Q/A content platform for professors/students to be a viable alternative solution. However, not only does such a platform exist (Piazza), but we have also deemed the lack of in-person real-time communication to be too great of a drawback from traditional office hours.

One question that concerns us is the limitations of our initial solution. While providing timeslots mitigates the rigidness of office hour scheduling, the effectiveness is dependent on the professor’s availability. There is also no guarantee that all students will receive at least one timeslot that fits their schedule. There is also the assumption that real-time updates and waitlist management can be fully implemented via state or effect management, which requires further examination to confirm this is possible.
## Exploration and Evaluation

**Course Material**: The team noted that there are many relationships within the relevant data for this project, naturally leading to the use of SQL. A table can be made for professors, students, and office hour timeslots, which can be related to each other in the database where relevant. SQLite was considered to be used over PostgreSQL initially due to its ease of setup, but the concurrency concern raised by multiple students signing up for the same timeslot made PostgreSQL the more optimal choice.

As for the architecture, the team decided to use Next.js over React + Express.js. Compared to independently configuring React and Express.js, Next.js reduces architectural complexity via integrating the frontend and backend together and providing built-in routing. While prior knowledge with React + Express would allow the team to start more readily and would provide independence with frontend and backend, we deemed it worthwhile to learn Next.js in the long term.

**Technical Documentation**: The project proposal was initially inspired by Piazza, an asynchronous Q/A platform that we believe is the state of the art for mitigating office hour limitations. In regards to traditional office hours, Piazza solves both issues noted in the motivation while introducing another major limitation: All feedback given is asynchronous and generally not in real-time. Thus, our idea of the proposal arose from mitigating this limitation while maintaining the benefits of Piazza.
