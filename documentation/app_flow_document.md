# App Flow Document for Podnesia Platform

## Onboarding and Sign-In/Sign-Up

A new user first arrives at the public landing page, where they can learn about Podnesia before creating an account. When they click the "Get Started" button, they are taken to the sign-up page. On this page, they can register with their email address and a password, or choose to sign up using Google OAuth if it has been enabled. After entering their details and agreeing to the terms of service, they submit the form and receive a confirmation email to verify their address. Once the user clicks the verification link, they are brought back to the application and automatically logged in.

If an existing user needs to log in, they go to the sign-in page from the header or the landing page. Here they enter their email and password, or click the Google button to use the social login method. If they enter incorrect credentials, an error message appears above the form fields explaining that the email or password is invalid. For users who have forgotten their password, there is a "Forgot Password" link below the sign-in form. Clicking this link takes them to a password recovery page where they provide their email address. The system sends a reset link to that address, and following the link leads them to a secure page where they choose a new password. After setting a new password, they can sign in normally.

Once signed in, the user may access a profile menu in the site header to sign out. Selecting "Sign Out" immediately ends the session and returns the user to the public landing page.

## Main Dashboard or Home Page

After logging in, the user is taken to their default dashboard. For regular users, the URL is `/dashboard`, and for administrators it is `/admin`. Both pages share a common layout. A site header at the top displays the Podnesia logo on the left, the user’s name and avatar on the right, and a toggle for light or dark mode. The left side of the screen features a vertical sidebar with navigation links to different sections such as Servers, Containers, Templates, Billing, and Support.

In the central content area of the user dashboard, a set of overview widgets provide quick insight. Typical widgets show the total number of active servers, running containers, remaining balance, and recent billing activities. Clicking any widget takes the user directly to the corresponding detail page. Administrators see a similar overview but with additional widgets like total users, pending support tickets, and system health indicators.

At any time, users can switch between sections by clicking the sidebar links. The layout stays consistent as they move from one part of the application to another, ensuring a clear sense of location within the platform.

## Detailed Feature Flows and Page Transitions

### Server Management

Users access the Servers section by clicking "Servers" in the sidebar. They arrive at a page that lists all servers they have registered, each displayed in a table with columns for name, status, and last check-in time. To add a new server, the user clicks the "Add Server" button at the top right. This opens a form page where they enter the server name, API endpoint URL, and the API token. Upon submission, the form encrypts the token and stores the new server in the database. The user is then redirected back to the server list, which now includes their newly added server. From that list, clicking any server row takes the user to a server detail page. On that page, they can view live status, edit server settings, or remove the server entirely.

### Container Management

When the user clicks "Containers" in the sidebar, they see a listing of all containers associated with their registered servers. Each container shows its name, server, current state (running, stopped, suspended), and uptime. To create a container, the user selects "New Container," which opens a wizard-like page. They choose a server from a dropdown, select an image template or enter a custom image, set resource limits, and define environment variables. Submitting this form triggers a background job to contact the Docker agent and start the container. The user is redirected back to the container list, where the new container appears with a "pending" status until it transitions to "running." From the container list, clicking on any container name opens the container details page, which shows logs, metrics charts, and action buttons for stopping, restarting, or deleting the container.

### Template Management

The Templates section allows users to create reusable container definitions. In this area, users see a table of saved templates with columns for template name, base image, and last update time. By clicking "Create Template," they open a form that closely resembles the container creation wizard but without immediate deployment. They fill in default values for image, environment variables, and resource limits. After saving, the new template is added to the list. Users can edit or delete templates by selecting the corresponding action in the templates table.

### Billing and Packages

Users navigate to the Billing page via the sidebar. They arrive at a dashboard showing their current account balance, active subscriptions, and recent transaction history. To add funds, they click "Top Up Balance," which opens a secure payment form. They enter their payment details, confirm the amount, and submit. The new balance appears almost instantly after a successful transaction. If there are predefined packages available for purchase, these are displayed below the balance section with a "Purchase" button for each. Selecting a package prompts the user to confirm, and after confirmation, the package cost is deducted from their balance and the package details appear in their subscription list.

### Admin Panel Features

Administrators access the admin dashboard by visiting `/admin`. Here they see additional navigation links in the sidebar, such as Users, Coupons, and System Settings. In the Users section, administrators can view all registered users, change user roles, or deactivate accounts. The Coupons section lets them create promotional codes by filling in code details, discount values, and expiration dates. System Settings includes API configurations and health check schedules for all servers. Each admin page follows the same pattern of listing items in a table, opening forms for creation or editing, and confirming destructive actions.

## Settings and Account Management

Users access their personal settings by clicking their avatar in the site header and choosing "Account Settings." This opens a page with tabs for Profile, Security, and Notifications. In Profile, users update their name, email, and time zone. Changing the email triggers another verification email. In Security, they can change their password or enable two-factor authentication if available. Notification preferences allow the user to opt in or out of email alerts for container status changes, billing events, and support replies.

Within the Account Settings area, a Billing Settings subsection shows saved payment methods and subscription plans. Users add or remove payment cards through a secure payment form. Any changes made in Account Settings require clicking a "Save Changes" button, after which a confirmation message appears and the user remains on the settings page. A "Back to Dashboard" link in the header brings them back to the main dashboard.

## Error States and Alternate Paths

If a user enters an incorrect password on the sign-in page, an error banner appears explaining that the credentials do not match. During server creation, if required fields are left blank, inline validation messages appear below each missing field. When the application fails to reach the Docker agent because of network issues or invalid tokens, an error toast notification informs the user of the failure, and the server detail page displays a warning banner. If a non-admin user attempts to access an admin route, they are automatically redirected to a 403 Forbidden page with a message and a link back to their dashboard. In the event of a lost internet connection, a global offline banner appears at the top of the screen, and retry buttons are shown on pages that could not load. After connectivity is restored, users can click "Retry" to resume normal operation.

## Conclusion and Overall App Journey

A typical user journey begins with discovering the landing page, signing up with an email or Google account, verifying their email, and signing in. They then land on a personalized dashboard where they register servers, create containers, and monitor resource usage in real time. They save time by defining templates for repeated container setups and manage their account balance through in-app billing. Administrators enjoy additional controls over users, coupons, and system settings. Throughout the experience, contextual error messages guide the user, and profile settings let them tailor notifications and security. Every action flows seamlessly from one page to the next, creating a cohesive environment for container orchestration and account management in Podnesia.