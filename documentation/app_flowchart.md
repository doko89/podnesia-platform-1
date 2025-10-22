flowchart TD
  Start[Start] --> AuthenticationCheck
  AuthenticationCheck{User Authenticated} -- No --> SignInPage[SignIn Page]
  SignInPage --> AuthProcess[Authenticate User]
  AuthProcess --> AuthenticationCheck
  AuthenticationCheck -- Yes --> RoleCheck{User Role}
  RoleCheck -- Admin --> AdminDashboard[Admin Dashboard]
  RoleCheck -- User --> UserDashboard[User Dashboard]
  AdminDashboard --> ManageServers[Manage Servers]
  AdminDashboard --> ManageContainers[Manage Containers]
  AdminDashboard --> ManageBilling[Billing]
  AdminDashboard --> AdminSettings[Settings]
  ManageServers --> End[End]
  ManageContainers --> End
  ManageBilling --> End
  AdminSettings --> End
  UserDashboard --> UserContainers[Containers]
  UserDashboard --> UserTemplates[Templates]
  UserDashboard --> UserSettings[Settings]
  UserContainers --> End
  UserTemplates --> End
  UserSettings --> End