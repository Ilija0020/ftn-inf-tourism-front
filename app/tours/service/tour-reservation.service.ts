import { TourReservation } from "../model/tour-reservation.model";

export class TourReservationService {
  private apiUrl: string;

  constructor() {
    this.apiUrl = "http://localhost:5105/api";
  }

  create(
    tourId: number,
    reservation: TourReservation,
  ): Promise<TourReservation> {
    const url = `${this.apiUrl}/tours/${tourId}/reservations`;
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reservation),
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((createdReservation: TourReservation) => {
        return createdReservation;
      })
      .catch((error) => {
        console.log("Error creating reservation:", error.status, error.message);
        throw error;
      });
  }

  getByTourist(touristId: number): Promise<TourReservation[]> {
    const url = `${this.apiUrl}/reservations?touristId=${touristId}`;
    return fetch(url)
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((reservations: TourReservation[]) => {
        return reservations;
      })
      .catch((error) => {
        console.log(
          "Error fetching reservations:",
          error.status,
          error.message,
        );
        throw error;
      });
  }

  cancel(reservationId: number): Promise<void> {
    const url = `${this.apiUrl}/reservations/${reservationId}`;
    return fetch(url, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
      })
      .catch((error) => {
        console.log(
          "Error canceling reservation:",
          error.status,
          error.message,
        );
        throw error;
      });
  }
}
