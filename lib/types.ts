export type Role = "Member" | "BranchPresident" | "BranchAdmin" | "DistrictAdmin" | "DistrictPresident" | "SuperAdmin";
export type MemberStatus = "PendingBranchApproval" | "PendingDistrictApproval" | "Active" | "Rejected" | "Suspended";

export type Photo = { id: string; url: string; sortOrder: number };

export type Profile = {
  gender: "Unspecified" | "Male" | "Female";
  dateOfBirth: string | null;
  address: string | null;
  occupation: string | null;
  bio: string | null;
  departmentId: string | null;
  department: string | null;
  postId: string | null;
  post: string | null;
  titleId: string | null;
  title: string | null;
  maritalStatusId: string | null;
  maritalStatus: string | null;
};

export type Me = {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  branchId: string;
  branchName: string;
  status: MemberStatus;
  roles: Role[];
  isAdmin: boolean;
  profileCompleted: boolean;
  photoUrl: string | null;
  profile: Profile;
  gallery: Photo[];
  rejectionReason: string | null;
};

export type AuthResponse = { token: string; expiresAt: string; user: Me };

export type BranchNode = { id: string; name: string; code: string; location: string | null; subBranches: BranchNode[] };
export type Lookup = { id: string; type: string; name: string; isActive: boolean; sortOrder: number };
export type Lookups = Record<"Department" | "Post" | "Title" | "MaritalStatus", Lookup[]>;

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number };

export type MemberSummary = {
  id: string; fullName: string; title: string | null; branchId: string; branchName: string;
  department: string | null; post: string | null; photoUrl: string | null; status: MemberStatus;
};

export type MemberDetail = MemberSummary & {
  maritalStatus: string | null; occupation: string | null; bio: string | null; gallery: Photo[];
  sensitiveVisible: boolean; phoneNumber: string; email: string | null; dateOfBirth: string | null;
  birthday: string | null; address: string | null; myRevealRequestStatus: string | null; canManage: boolean;
};

export type RevealRequest = {
  id: string; requesterId: string; requesterName: string; requesterBranch: string;
  targetUserId: string; targetName: string; targetBranch: string;
  reason: string; status: "Pending" | "Approved" | "Rejected" | "Revoked"; decisionNote: string | null;
  createdAt: string; decidedAt: string | null; expiresAt: string | null;
};

export type Interest = { id: string; userId: string; userName: string; branchName: string; message: string | null; createdAt: string };
export type MarketplaceItem = {
  id: string; title: string; description: string; category: string | null; condition: string | null;
  status: "Available" | "Reserved" | "Given" | "Withdrawn";
  ownerId: string; ownerName: string; ownerBranch: string; ownerPhotoUrl: string | null;
  images: Photo[]; interestCount: number; iAmInterested: boolean; isMine: boolean; createdAt: string;
  interests: Interest[] | null;
};

export type Pledge = { id: string; userId: string; userName: string; branchName: string; message: string | null; createdAt: string };
export type Wish = {
  id: string; title: string; description: string; category: string | null;
  status: "PendingApproval" | "Listed" | "Rejected" | "Fulfilled" | "Withdrawn";
  requesterId: string; requesterName: string; requesterBranch: string; requesterPhotoUrl: string | null;
  reviewNote: string | null; pledgeCount: number; iPledged: boolean; isMine: boolean; createdAt: string;
  pledges: Pledge[] | null;
};
