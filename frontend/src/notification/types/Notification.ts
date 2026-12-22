export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null; // ADD COMMENTS
}
