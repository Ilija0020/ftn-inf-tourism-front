import { KeyPoint } from "../model/key-point.model";

export class KeyPointService {
  private apiUrl: string;

  constructor() {
    this.apiUrl = "http://localhost:5105/api/tours";
  }

  create(tourId: number, keyPoint: KeyPoint): Promise<KeyPoint> {
    const url = `${this.apiUrl}/${tourId}/key-points`;
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(keyPoint),
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((createdKeyPoint: KeyPoint) => {
        return createdKeyPoint;
      })
      .catch((error) => {
        console.log("Error creating key point:", error.status, error.message);
        throw error;
      });
  }

  delete(tourId: number, id: number): Promise<void> {
    const url = `${this.apiUrl}/${tourId}/key-points/${id}`;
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
        console.log("Error deleting key point:", error.status, error.message);
        throw error;
      });
  }
}
