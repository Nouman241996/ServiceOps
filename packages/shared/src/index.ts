// ─── User / Auth ────────────────────────────────────────
export enum UserRole {
  ADMIN = 'admin',
  WORKER = 'worker',
}

// ─── Job ────────────────────────────────────────────────
export enum JobStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  INVOICED = 'invoiced',
}

export enum JobPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

// ─── Invoice ────────────────────────────────────────────
export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

// ─── API DTOs ───────────────────────────────────────────
export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserDto;
}

export interface UserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerDto {
  id: string;
  companyName: string | null;
  contactName: string;
  phone: string;
  email: string | null;
  street: string;
  postalCode: string;
  city: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerDto {
  companyName?: string;
  contactName: string;
  phone: string;
  email?: string;
  street: string;
  postalCode: string;
  city: string;
  notes?: string;
}

export interface UpdateCustomerDto extends Partial<CreateCustomerDto> {}

export interface ServiceTypeDto {
  id: string;
  name: string;
  description: string | null;
  defaultPrice: number;
  estimatedDurationMinutes: number;
  isActive: boolean;
}

export interface CreateServiceTypeDto {
  name: string;
  description?: string;
  defaultPrice: number;
  estimatedDurationMinutes: number;
}

export interface UpdateServiceTypeDto extends Partial<CreateServiceTypeDto> {
  isActive?: boolean;
}

export interface JobDto {
  id: string;
  jobNumber: string;
  customerId: string;
  customer?: CustomerDto;
  assignedWorkerId: string | null;
  assignedWorker?: UserDto | null;
  serviceTypeId: string;
  serviceType?: ServiceTypeDto;
  title: string;
  description: string | null;
  scheduledDate: string;
  scheduledStartTime: string | null;
  scheduledEndTime: string | null;
  status: JobStatus;
  priority: JobPriority;
  locationStreet: string;
  locationPostalCode: string;
  locationCity: string;
  internalNotes: string | null;
  customerNotes: string | null;
  price: number;
  isInvoiced: boolean;
  createdAt: string;
  updatedAt: string;
  activityLogs?: JobActivityLogDto[];
}

export interface CreateJobDto {
  customerId: string;
  assignedWorkerId?: string;
  serviceTypeId: string;
  title: string;
  description?: string;
  scheduledDate: string;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  status?: JobStatus;
  priority?: JobPriority;
  locationStreet: string;
  locationPostalCode: string;
  locationCity: string;
  internalNotes?: string;
  customerNotes?: string;
  price: number;
}

export interface UpdateJobDto extends Partial<CreateJobDto> {}

export interface JobActivityLogDto {
  id: string;
  jobId: string;
  userId: string;
  user?: UserDto;
  action: string;
  message: string;
  createdAt: string;
}

export interface InvoiceDto {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customer?: CustomerDto;
  jobId: string;
  job?: JobDto;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  pdfFilename: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Pagination & Filters ───────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface JobFilterQuery extends PaginationQuery {
  status?: JobStatus;
  priority?: JobPriority;
  assignedWorkerId?: string;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface InvoiceFilterQuery extends PaginationQuery {
  status?: InvoiceStatus;
  customerId?: string;
}

// ─── Dashboard ──────────────────────────────────────────
export interface DashboardStats {
  totalCustomers: number;
  totalJobs: number;
  jobsByStatus: Record<string, number>;
  jobsToday: number;
  overdueInvoices: number;
  revenueThisMonth: number;
  revenueLastMonth: number;
  recentActivity: JobActivityLogDto[];
}

export interface WorkerDashboard {
  todayJobs: JobDto[];
  upcomingJobs: JobDto[];
  recentActivity: JobActivityLogDto[];
}

// ─── CSV Import ─────────────────────────────────────────
export interface CsvImportResult {
  totalRows: number;
  successCount: number;
  errorCount: number;
  errors: Array<{ row: number; message: string }>;
}
