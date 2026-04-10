import { KeyPoint } from "./key-point.model";

export interface Tour {
  id?: number;
  name: string;
  description: string;
  dateTime: string;
  maxGuests: number;
  status?: string;
  guideId: number;
  keyPoints?: KeyPoint[];
}

export interface TourResults {
  data: Tour[];
  totalCount: number;
}
