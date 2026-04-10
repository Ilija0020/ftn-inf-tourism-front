import { Tour } from "./tour.model";

export interface TourReservation {
  id?: number;
  tourId: number;
  touristId: number;
  numberOfPeople: number;
  reservationDate?: string;
  status?: string;
  tour?: Tour;
}
