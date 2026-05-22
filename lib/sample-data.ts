export const sampleTickets = [
  {
    id: 1012,
    client: "MCA",
    subject: "User cannot access shared mailbox",
    status: "Open",
    priority: "High",
    requester: "Finance Team",
    assignedAgent: "Tier 2 Support",
    createdAt: "2026-05-20T14:10:00Z",
    updatedAt: "2026-05-21T11:05:00Z",
    dueBy: "2026-05-22T17:00:00Z",
    age: "1 day",
    source: "Portal",
  },
  {
    id: 1013,
    client: "Granada",
    subject: "New laptop onboarding",
    status: "Pending",
    priority: "Medium",
    requester: "HR",
    assignedAgent: "Service Desk",
    createdAt: "2026-05-18T09:15:00Z",
    updatedAt: "2026-05-20T13:30:00Z",
    dueBy: "2026-05-24T17:00:00Z",
    age: "3 days",
    source: "Email",
  },
];

export const sampleDattoDevices = [
  {
    clientName: "MCA",
    deviceName: "MCA-LAP-018",
    online: true,
    missingPatches: 2,
    criticalMissingPatches: 0,
    rebootRequired: true,
    lastSeen: "2026-05-21T15:42:00Z",
    stale: false,
  },
  {
    clientName: "Sequoia Networks",
    deviceName: "SEQ-SRV-004",
    online: false,
    missingPatches: 7,
    criticalMissingPatches: 2,
    rebootRequired: false,
    lastSeen: "2026-05-12T09:00:00Z",
    stale: true,
  },
];

export const sampleMerakiDevices = [
  {
    clientName: "MCA",
    deviceName: "MCA-MX-01",
    network: "MCA HQ",
    model: "MX85",
    serial: "Q2XX-AAAA-BBBB",
    mac: "00:11:22:33:44:55",
    firmware: "18.211",
    status: "online",
    lastReportedAt: "2026-05-21T16:40:00Z",
  },
  {
    clientName: "Granada",
    deviceName: "GRA-AP-07",
    network: "Granada Office",
    model: "MR46",
    serial: "Q3XX-CCCC-DDDD",
    mac: "00:11:22:AA:BB:CC",
    firmware: "30.7",
    status: "offline",
    lastReportedAt: "2026-05-20T08:11:00Z",
  },
];

export const sampleGoogleUsers = [
  {
    clientName: "Empowering Legal",
    primaryEmail: "admin@empoweringlegal.example",
    name: "Workspace Admin",
    active: true,
    suspended: false,
    isAdmin: true,
    isEnrolledIn2Sv: true,
  },
  {
    clientName: "GIS",
    primaryEmail: "user@gis.example",
    name: "Field User",
    active: true,
    suspended: false,
    isAdmin: false,
    isEnrolledIn2Sv: false,
  },
];
