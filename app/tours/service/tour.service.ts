import { Tour, TourResults } from "../model/tour.model";
export class TourService {
  private apiUrl: string;

  constructor() {
    this.apiUrl = "http://localhost:5105/api/tours";
  }

  create(tour: Tour): Promise<Tour> {
    return fetch(this.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tour),
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((createdTour: Tour) => {
        return createdTour;
      })
      .catch((error) => {
        console.log("Error creating tour:", error.status, error.message);
        throw error;
      });
  }

  getAllForGuide(guideId: number): Promise<TourResults> {
    const url = `${this.apiUrl}?guideId=${guideId}`;
    return fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((rawData) => {
        const extractedData = rawData.data;

        if (extractedData !== undefined) {
          return {
            data: extractedData,
            totalCount: rawData.totalCount,
          } as TourResults;
        } else {
          return {
            data: rawData,
            totalCount: rawData.length,
          } as TourResults;
        }
      })
      .catch((error) => {
        console.log("Error fetching tours:", error.status, error.message);
        throw error;
      });
  }

  getAllPaged(
    orderBy: string = "Name",
    orderDirection: string = "ASC",
    page: number = 1,
    pageSize: number = 10,
  ): Promise<TourResults> {
    const queryParams = new URLSearchParams({
      orderBy: orderBy,
      orderDirection: orderDirection,
      page: page.toString(),
      pageSize: pageSize.toString(),
    });
    const url = `${this.apiUrl}?${queryParams.toString()}`;
    return fetch(url)
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((rawData) => {
        const extractedData = rawData.data;
        if (extractedData !== undefined) {
          return {
            data: extractedData,
            totalCount: rawData.totalCount,
          } as TourResults;
        } else {
          return {
            data: rawData,
            totalCount: rawData.length,
          } as TourResults;
        }
      })
      .catch((error) => {
        console.error(
          "Error fetching paged tours:",
          error.status,
          error.message,
        );
        throw error;
      });
  }

  getById(id: number): Promise<Tour> {
    return fetch(this.apiUrl + "/" + id)
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((tour: Tour) => {
        return tour;
      })
      .catch((error) => {
        console.log("Error fetching tour: ", error.status, error.message);
        throw error;
      });
  }

  update(tour: Tour): Promise<Tour> {
    return fetch(this.apiUrl + "/" + tour.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tour),
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((errorMessage) => {
            throw { status: response.status, message: errorMessage };
          });
        }
        return response.json();
      })
      .then((updatedTour: Tour) => {
        return updatedTour;
      })
      .catch((error) => {
        console.log("Error updating tour: ", error.status, error.message);
        throw error;
      });
  }

  delete(id: number): Promise<void> {
    return fetch(this.apiUrl + "/" + id, {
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
        console.log("Error deleting tour: ", error.status, error.message);
        throw error;
      });
  }
}
