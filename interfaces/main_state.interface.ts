import { User } from "./user.interface";
export interface MainState {
  count: number;
  user: User | null;
}
