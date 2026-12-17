export type User = {
  id: number;
  fullName: string;
  email: string;
  role: "customer" | "admin";
};

export type AuthResponse = {
  user: User;
  token: string;
};
